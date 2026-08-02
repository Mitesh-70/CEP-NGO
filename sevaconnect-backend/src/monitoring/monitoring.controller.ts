import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards } from '@nestjs/common';
import { MonitoringService } from './monitoring.service';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth-guards';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('admin/monitoring')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class MonitoringController {
  constructor(
    private readonly monitoringService: MonitoringService,
    private readonly prisma: PrismaService,
  ) {}

  @Get('status')
  async getSystemStatus() {
    // Generate 90 days of uptime stats
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const ninetyDaysAgo = new Date(today);
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 89);

    const heartbeats = await this.prisma.systemEvent.findMany({
      where: {
        type: 'HEARTBEAT',
        createdAt: { gte: ninetyDaysAgo }
      },
      select: { createdAt: true }
    });

    const dailyCounts: Record<string, number> = {};
    heartbeats.forEach(hb => {
      const dateStr = hb.createdAt.toISOString().split('T')[0];
      dailyCounts[dateStr] = (dailyCounts[dateStr] || 0) + 1;
    });

    const days: any[] = [];
    const expectedPerDay = (24 * 60 * 60) / 30; // 2880 pings
    let overallUptime = 0;
    
    // Recent pings to determine current status
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    const recentPings = await this.prisma.systemEvent.count({
      where: {
        type: 'HEARTBEAT',
        createdAt: { gte: fiveMinutesAgo }
      }
    });

    // 10 pings expected in 5 mins
    let currentStatus = 'Operational';
    if (recentPings < 4) currentStatus = 'Service Disruption';
    else if (recentPings < 8) currentStatus = 'Degraded Performance';

    for (let i = 0; i < 90; i++) {
      const d = new Date(ninetyDaysAgo);
      d.setDate(d.getDate() + i);
      const dateStr = d.toISOString().split('T')[0];
      const pings = dailyCounts[dateStr] || 0;
      
      // Since server might not be running 24/7 during dev, let's artificially bound the uptime for realism,
      // or just calculate raw %
      let uptimePercent = Math.min(100, (pings / expectedPerDay) * 100);
      
      let status = 'Operational';
      if (uptimePercent < 90 && uptimePercent > 0) status = 'Degraded';
      if (uptimePercent === 0) status = 'Down';

      overallUptime += uptimePercent;
      days.push({
        date: dateStr,
        uptime: uptimePercent,
        status
      });
    }

    const averageUptime = (overallUptime / 90).toFixed(2);

    return {
      currentStatus,
      averageUptime,
      days
    };
  }

  @Get('incidents')
  async getIncidents() {
    return this.prisma.incident.findMany({
      orderBy: { date: 'desc' },
      include: { updates: { orderBy: { createdAt: 'desc' } } }
    });
  }

  @Post('incidents')
  async createIncident(@Body() data: { title: string, status: string, updates?: {status: string, message: string}[] }) {
    const incident = await this.prisma.incident.create({
      data: {
        title: data.title,
        status: data.status,
      }
    });

    if (data.updates && data.updates.length > 0) {
      for (const upd of data.updates) {
        await this.prisma.incidentUpdate.create({
          data: {
            incidentId: incident.id,
            status: upd.status,
            message: upd.message,
          }
        });
      }
    } else {
      await this.prisma.incidentUpdate.create({
        data: {
          incidentId: incident.id,
          status: data.status,
          message: `Incident created: ${data.title}`,
        }
      });
    }
    
    return incident;
  }

  @Patch('incidents/:id')
  async updateIncident(@Param('id') id: string, @Body() data: { status: string, message?: string, updates?: {status: string, message: string}[] }) {
    const incident = await this.prisma.incident.update({
      where: { id },
      data: { status: data.status }
    });

    if (data.updates && data.updates.length > 0) {
      for (const upd of data.updates) {
        await this.prisma.incidentUpdate.create({
          data: {
            incidentId: incident.id,
            status: upd.status,
            message: upd.message,
          }
        });
      }
    } else if (data.message) {
      await this.prisma.incidentUpdate.create({
        data: {
          incidentId: incident.id,
          status: data.status,
          message: data.message,
        }
      });
    }

    return incident;
  }

  @Get('events')
  async getEvents(@Query('page') page: string = '1', @Query('limit') limit: string = '50') {
    const skip = (Number(page) - 1) * Number(limit);
    const take = Number(limit);

    const [events, total] = await Promise.all([
      this.prisma.systemEvent.findMany({
        where: { type: { not: 'HEARTBEAT' } }, // Exclude heartbeats from stream
        orderBy: { createdAt: 'desc' },
        skip,
        take,
      }),
      this.prisma.systemEvent.count({ where: { type: { not: 'HEARTBEAT' } } })
    ]);

    return { events, total, page: Number(page), limit: Number(limit) };
  }

  @Get('errors')
  async getErrors(@Query('page') page: string = '1', @Query('limit') limit: string = '50') {
    const skip = (Number(page) - 1) * Number(limit);
    const take = Number(limit);

    const [errors, total] = await Promise.all([
      this.prisma.errorLog.findMany({
        orderBy: { createdAt: 'desc' },
        skip,
        take,
      }),
      this.prisma.errorLog.count()
    ]);

    return { errors, total, page: Number(page), limit: Number(limit) };
  }

  @Get('email-quota')
  async getEmailQuota() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const quotas = await this.prisma.emailQuota.findMany({
      where: { date: { gte: today } }
    });

    const result = {
      brevo: { used: 0, limit: 300 },
      resend: { used: 0, limit: 100 }
    };

    quotas.forEach(q => {
      if (q.provider === 'BREVO') result.brevo.used = q.count;
      if (q.provider === 'RESEND') result.resend.used = q.count;
    });

    return result;
  }
}
