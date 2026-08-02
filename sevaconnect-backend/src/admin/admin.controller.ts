import { Controller, Get, Patch, Put, Delete, Param, Query, Body, UseGuards, Res, Req } from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth-guards';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { ApprovalStatus } from '@prisma/client';
import type { Response, Request } from 'express';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('dashboard/stats')
  getStats() {
    return this.adminService.getStats();
  }

  @Get('analytics')
  getAnalytics(@Query('range') range?: '7d' | '30d' | '6m' | '1y') {
    return this.adminService.getAnalytics(range || '1y');
  }

  // ── NGO Endpoints ──────────────────────────────────────────────────
  @Get('ngo')
  listNgos(
    @Query('status') status?: ApprovalStatus,
    @Query('search') search?: string,
    @Query('location') location?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.adminService.listNgos(status, search, location, Number(page || 1), Number(limit || 10));
  }

  @Get('ngo/export')
  async exportNgos(@Query('format') format: 'csv' | 'xlsx', @Res() res: Response) {
    const buffer = await this.adminService.exportNgos(format);
    const contentType = format === 'csv' ? 'text/csv' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    const ext = format;
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename=ngos-export.${ext}`);
    res.send(buffer);
  }

  @Get('ngo/:id')
  getNgoDetail(@Param('id') id: string) {
    return this.adminService.getNgoDetail(id);
  }

  @Patch('ngo/:id/approve')
  approveNgo(@Param('id') id: string, @Req() req: any) {
    return this.adminService.approveNgo(id, req.user.userId);
  }

  @Patch('ngo/:id/reject')
  rejectNgo(@Param('id') id: string, @Body('reason') reason: string, @Req() req: any) {
    return this.adminService.rejectNgo(id, req.user.userId, reason);
  }

  @Put('ngo/:id')
  editNgo(@Param('id') id: string, @Body() dto: any, @Req() req: any) {
    return this.adminService.editNgo(id, req.user.userId, dto);
  }

  @Delete('ngo/:id')
  softDeleteNgo(@Param('id') id: string, @Req() req: any) {
    return this.adminService.softDeleteNgo(id, req.user.userId);
  }

  // ── College Endpoints ──────────────────────────────────────────────
  @Get('college')
  listColleges(
    @Query('status') status?: ApprovalStatus,
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.adminService.listColleges(status, search, Number(page || 1), Number(limit || 10));
  }

  @Get('college/export')
  async exportColleges(@Query('format') format: 'csv' | 'xlsx', @Res() res: Response) {
    const buffer = await this.adminService.exportColleges(format);
    const contentType = format === 'csv' ? 'text/csv' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    const ext = format;
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename=colleges-export.${ext}`);
    res.send(buffer);
  }

  @Get('college/:id')
  getCollegeDetail(@Param('id') id: string) {
    return this.adminService.getCollegeDetail(id);
  }

  @Patch('college/:id/approve')
  approveCollege(@Param('id') id: string, @Req() req: any) {
    return this.adminService.approveCollege(id, req.user.userId);
  }

  @Patch('college/:id/reject')
  rejectCollege(@Param('id') id: string, @Body('reason') reason: string, @Req() req: any) {
    return this.adminService.rejectCollege(id, req.user.userId, reason);
  }

  @Put('college/:id')
  editCollege(@Param('id') id: string, @Body() dto: any, @Req() req: any) {
    return this.adminService.editCollege(id, req.user.userId, dto);
  }

  @Delete('college/:id')
  softDeleteCollege(@Param('id') id: string, @Req() req: any) {
    return this.adminService.softDeleteCollege(id, req.user.userId);
  }

  // ── Problem Statement Endpoints ────────────────────────────────────
  @Get('problem-statements')
  listProblemStatements(
    @Query('status') status?: ApprovalStatus,
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.adminService.listProblemStatements(status, search, Number(page || 1), Number(limit || 10));
  }

  @Get('problem-statements/export')
  async exportProblemStatements(@Query('format') format: 'csv' | 'xlsx', @Query('status') status: ApprovalStatus | undefined, @Res() res: Response) {
    const buffer = await this.adminService.exportProblemStatements(format, status);
    const contentType = format === 'csv' ? 'text/csv' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    const ext = format;
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename=problem-statements-export.${ext}`);
    res.send(buffer);
  }

  @Get('problem-statements/:id')
  getProblemStatementDetail(@Param('id') id: string) {
    return this.adminService.getProblemStatementDetail(id);
  }

  @Patch('problem-statements/:id/approve')
  async approveProblemStatement(@Param('id') id: string, @Req() req: any, @Res() res: any) {
    try {
      const result = await this.adminService.approveProblemStatement(id, req.user.userId);
      return res.status(200).json(result);
    } catch (e: any) {
      return res.status(500).json({ error: e.message, stack: e.stack, name: e.name });
    }
  }

  @Patch('problem-statements/:id/reject')
  rejectProblemStatement(@Param('id') id: string, @Body('reason') reason: string, @Req() req: any) {
    return this.adminService.rejectProblemStatement(id, req.user.userId, reason);
  }

  @Put('problem-statements/:id')
  editProblemStatement(@Param('id') id: string, @Body() dto: any, @Req() req: any) {
    return this.adminService.editProblemStatement(id, req.user.userId, dto);
  }

  @Delete('problem-statements/:id')
  softDeleteProblemStatement(@Param('id') id: string, @Req() req: any) {
    return this.adminService.softDeleteProblemStatement(id, req.user.userId);
  }

  // ── Pending Updates Endpoints ──────────────────────────────────────
  @Get('pending-updates')
  listPendingUpdates(@Query('type') type?: 'NGO' | 'COLLEGE' | 'PS', @Query('page') page?: string) {
    return this.adminService.listPendingUpdates(type, Number(page || 1));
  }

  @Patch('pending-updates/:type/:id/approve')
  approvePendingUpdate(@Param('type') type: 'NGO' | 'COLLEGE' | 'PS', @Param('id') id: string, @Req() req: any) {
    return this.adminService.approvePendingUpdate(type, id, req.user.userId);
  }

  @Patch('pending-updates/:type/:id/reject')
  rejectPendingUpdate(@Param('type') type: 'NGO' | 'COLLEGE' | 'PS', @Param('id') id: string, @Body('reason') reason: string, @Req() req: any) {
    return this.adminService.rejectPendingUpdate(type, id, req.user.userId, reason);
  }

  // ── Pending Registration Endpoints ─────────────────────────────────────
  @Get('pending-registrations/ngo')
  listPendingNgoRegistrations(
    @Query('status') status?: ApprovalStatus,
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.adminService.listPendingNgoRegistrations(status, search, Number(page || 1), Number(limit || 20));
  }

  @Get('pending-registrations/ngo/:id')
  getPendingNgoRegistration(@Param('id') id: string) {
    return this.adminService.getPendingNgoRegistration(id);
  }

  @Patch('pending-registrations/ngo/:id/approve')
  approvePendingNgoRegistration(@Param('id') id: string, @Req() req: any) {
    return this.adminService.approvePendingNgoRegistration(id, req.user.userId);
  }

  @Patch('pending-registrations/ngo/:id/reject')
  rejectPendingNgoRegistration(@Param('id') id: string, @Body('reason') reason: string, @Req() req: any) {
    return this.adminService.rejectPendingNgoRegistration(id, req.user.userId, reason);
  }

  @Get('pending-registrations/college')
  listPendingCollegeRegistrations(
    @Query('status') status?: ApprovalStatus,
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.adminService.listPendingCollegeRegistrations(status, search, Number(page || 1), Number(limit || 20));
  }

  @Get('pending-registrations/college/:id')
  getPendingCollegeRegistration(@Param('id') id: string) {
    return this.adminService.getPendingCollegeRegistration(id);
  }

  @Patch('pending-registrations/college/:id/approve')
  approvePendingCollegeRegistration(@Param('id') id: string, @Req() req: any) {
    return this.adminService.approvePendingCollegeRegistration(id, req.user.userId);
  }

  @Patch('pending-registrations/college/:id/reject')
  rejectPendingCollegeRegistration(@Param('id') id: string, @Body('reason') reason: string, @Req() req: any) {
    return this.adminService.rejectPendingCollegeRegistration(id, req.user.userId, reason);
  }

  // ── Document Management ─────────────────────────────────────────────
  @Get('document')
  listDocuments(
    @Query('status') status?: 'PENDING_VERIFICATION' | 'ACTIVE' | 'SUSPENDED',
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.adminService.listDocuments(status, Number(page || 1), Number(limit || 10));
  }

  @Get('document/export-active')
  async exportActiveDocuments(@Res() res: Response) {
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename=active-documents.zip');
    const archive = await this.adminService.exportActiveDocuments();
    archive.pipe(res);
  }

  @Patch('document/:id/approve')
  approveDocument(@Param('id') id: string, @Req() req: any) {
    return this.adminService.approveDocument(id, req.user.userId);
  }

  @Patch('document/:id/reject')
  rejectDocument(@Param('id') id: string, @Body('reason') reason: string, @Req() req: any) {
    return this.adminService.rejectDocument(id, req.user.userId, reason);
  }
}
