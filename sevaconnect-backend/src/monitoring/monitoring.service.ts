import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Prisma } from '@prisma/client';

@Injectable()
export class MonitoringService {
  private readonly logger = new Logger(MonitoringService.name);

  constructor(private prisma: PrismaService) {}

  // ── Heartbeat ────────────────────────────────────────────────────────
  @Cron(CronExpression.EVERY_30_SECONDS)
  async handleHeartbeat() {
    try {
      await this.prisma.systemEvent.create({
        data: {
          type: 'HEARTBEAT',
        }
      });
    } catch (e) {
      this.logger.error('Failed to log heartbeat', e);
    }
  }

  // ── Event Logging ──────────────────────────────────────────────────────
  async logEvent(type: string, entityType?: string, entityId?: string, metadata?: any) {
    try {
      await this.prisma.systemEvent.create({
        data: {
          type,
          entityType,
          entityId,
          metadata: metadata ? (metadata as Prisma.InputJsonValue) : undefined,
        }
      });
    } catch (e) {
      this.logger.error(`Failed to log event ${type}`, e);
    }
  }

  // ── Email Quota Tracking ─────────────────────────────────────────────
  async trackEmail(provider: 'BREVO' | 'RESEND') {
    try {
      // Find today's quota
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const quota = await this.prisma.emailQuota.findUnique({
        where: { provider }
      });

      if (quota) {
        if (quota.date >= today) {
          await this.prisma.emailQuota.update({
            where: { provider },
            data: { count: { increment: 1 } }
          });
        } else {
          await this.prisma.emailQuota.update({
            where: { provider },
            data: { count: 1, date: today }
          });
        }
      } else {
        await this.prisma.emailQuota.create({
          data: {
            provider,
            date: today,
            count: 1,
            limit: provider === 'BREVO' ? 300 : 100,
          }
        });
      }
    } catch (e) {
      this.logger.error(`Failed to track email for ${provider}`, e);
    }
  }

  // ── Error Logging ──────────────────────────────────────────────────────
  async logError(context: string, message: string, recipient?: string, sender?: string, providerUsed?: string, metadata?: any) {
    try {
      await this.prisma.errorLog.create({
        data: {
          context,
          message,
          recipient,
          sender,
          providerUsed,
          metadata: metadata ? (metadata as Prisma.InputJsonValue) : undefined,
        }
      });
    } catch (e) {
      this.logger.error(`Failed to log error for ${context}`, e);
    }
  }
}
