import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as ExcelJS from 'exceljs';
import { ApprovalStatus } from '@prisma/client';
import { EmailService } from '../email/email.service';
import { EncryptionService } from '../auth/encryption.service';
import { StorageService } from '../storage/storage.service';
import archiver from 'archiver';
import { MonitoringService } from '../monitoring/monitoring.service';

@Injectable()
export class AdminService {
  private readonly logger = new Logger(AdminService.name);

  constructor(
    private prisma: PrismaService,
    private emailService: EmailService,
    private encryptionService: EncryptionService,
    private storageService: StorageService,
    private monitoringService: MonitoringService,
  ) {}

  // ── Stats & Dashboard ────────────────────────────────────────────────
  async getStats() {
    const totalNgos = await this.prisma.ngo.count({ where: { deletedAt: null } });
    const pendingNgos = await this.prisma.ngo.count({ where: { approvalStatus: 'PENDING', deletedAt: null } });
    const approvedNgos = await this.prisma.ngo.count({ where: { approvalStatus: 'APPROVED', deletedAt: null } });

    const totalColleges = await this.prisma.college.count({ where: { deletedAt: null } });
    const pendingColleges = await this.prisma.college.count({ where: { approvalStatus: 'PENDING', deletedAt: null } });
    const approvedColleges = await this.prisma.college.count({ where: { approvalStatus: 'APPROVED', deletedAt: null } });

    const totalPs = await this.prisma.problemStatement.count({ where: { deletedAt: null } });
    const pendingPs = await this.prisma.problemStatement.count({ where: { approvalStatus: 'PENDING', deletedAt: null } });
    const approvedPs = await this.prisma.problemStatement.count({ where: { approvalStatus: 'APPROVED', deletedAt: null } });

    const totalUsers = await this.prisma.user.count();

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todaysRegistrations = await this.prisma.user.count({ where: { createdAt: { gte: today } } });

    // Pending registration applications (staging tables)
    const pendingNgoRegistrations = await this.prisma.pendingNgoRegistration.count({ where: { status: 'PENDING' } });
    const pendingCollegeRegistrations = await this.prisma.pendingCollegeRegistration.count({ where: { status: 'PENDING' } });

    return {
      ngos: { total: totalNgos, pending: pendingNgos, approved: approvedNgos },
      colleges: { total: totalColleges, pending: pendingColleges, approved: approvedColleges },
      problemStatements: { total: totalPs, pending: pendingPs, approved: approvedPs },
      users: { total: totalUsers },
      todaysRegistrations,
      pendingRegistrations: {
        ngo: pendingNgoRegistrations,
        college: pendingCollegeRegistrations,
        total: pendingNgoRegistrations + pendingCollegeRegistrations,
      },
    };
  }

  // ── Analytics Dashboard ─────────────────────────────────────────────
  async getAnalytics(range: '7d' | '30d' | '6m' | '1y' = '1y') {
    const now = new Date();

    // ── 1. KPI counts ─────────────────────────────────────────────────
    const [totalNgos, approvedNgos, totalColleges, approvedColleges, totalPs, openPs, assignedPs, underReviewPs, completedPs, pendingNgoReg, pendingCollegeReg, pendingPsReview] = await Promise.all([
      this.prisma.ngo.count({ where: { deletedAt: null } }),
      this.prisma.ngo.count({ where: { approvalStatus: 'APPROVED', deletedAt: null } }),
      this.prisma.college.count({ where: { deletedAt: null } }),
      this.prisma.college.count({ where: { approvalStatus: 'APPROVED', deletedAt: null } }),
      this.prisma.problemStatement.count({ where: { deletedAt: null } }),
      this.prisma.problemStatement.count({ where: { status: 'OPEN', deletedAt: null } }),
      this.prisma.problemStatement.count({ where: { status: 'ASSIGNED', deletedAt: null } }),
      this.prisma.problemStatement.count({ where: { status: 'UNDER_REVIEW', deletedAt: null } }),
      this.prisma.problemStatement.count({ where: { status: 'COMPLETED', deletedAt: null } }),
      this.prisma.pendingNgoRegistration.count({ where: { status: 'PENDING' } }),
      this.prisma.pendingCollegeRegistration.count({ where: { status: 'PENDING' } }),
      this.prisma.problemStatement.count({ where: { approvalStatus: 'PENDING', deletedAt: null } }),
    ]);

    // ── 2. Month-over-month trends ────────────────────────────────────
    const monthAgo = new Date(now); monthAgo.setMonth(monthAgo.getMonth() - 1);
    const [ngosThisMonth, collegesThisMonth, psThisMonth] = await Promise.all([
      this.prisma.ngo.count({ where: { createdAt: { gte: monthAgo }, deletedAt: null } }),
      this.prisma.college.count({ where: { createdAt: { gte: monthAgo }, deletedAt: null } }),
      this.prisma.problemStatement.count({ where: { createdAt: { gte: monthAgo }, deletedAt: null } }),
    ]);

    // ── 3. Growth chart data ──────────────────────────────────────────
    let periods: { label: string; start: Date; end: Date }[] = [];

    if (range === '7d') {
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(d.getDate() - i);
        d.setHours(0, 0, 0, 0);
        const end = new Date(d); end.setHours(23, 59, 59, 999);
        periods.push({ label: d.toLocaleDateString('en-IN', { weekday: 'short' }), start: d, end });
      }
    } else if (range === '30d') {
      for (let i = 29; i >= 0; i -= 3) {
        const d = new Date(now);
        d.setDate(d.getDate() - i);
        d.setHours(0, 0, 0, 0);
        const end = new Date(d); end.setDate(end.getDate() + 2); end.setHours(23, 59, 59, 999);
        periods.push({ label: d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }), start: d, end });
      }
    } else if (range === '6m') {
      for (let i = 5; i >= 0; i--) {
        const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59);
        periods.push({ label: start.toLocaleDateString('en-IN', { month: 'short' }), start, end });
      }
    } else {
      for (let i = 11; i >= 0; i--) {
        const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59);
        periods.push({ label: start.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' }), start, end });
      }
    }

    // Get all records created within range, then bin them
    const rangeStart = periods[0].start;
    const [allNgos, allColleges, allPs] = await Promise.all([
      this.prisma.ngo.findMany({ where: { createdAt: { gte: rangeStart }, deletedAt: null }, select: { createdAt: true } }),
      this.prisma.college.findMany({ where: { createdAt: { gte: rangeStart }, deletedAt: null }, select: { createdAt: true } }),
      this.prisma.problemStatement.findMany({ where: { createdAt: { gte: rangeStart }, deletedAt: null }, select: { createdAt: true } }),
    ]);

    // For cumulative growth: get baseline counts before range
    const [baseNgos, baseColleges, basePs] = await Promise.all([
      this.prisma.ngo.count({ where: { createdAt: { lt: rangeStart }, deletedAt: null } }),
      this.prisma.college.count({ where: { createdAt: { lt: rangeStart }, deletedAt: null } }),
      this.prisma.problemStatement.count({ where: { createdAt: { lt: rangeStart }, deletedAt: null } }),
    ]);

    const chartData = periods.map(p => {
      const ngosInPeriod = allNgos.filter(x => x.createdAt >= p.start && x.createdAt <= p.end).length;
      const collegesInPeriod = allColleges.filter(x => x.createdAt >= p.start && x.createdAt <= p.end).length;
      const psInPeriod = allPs.filter(x => x.createdAt >= p.start && x.createdAt <= p.end).length;
      return { label: p.label, ngos: ngosInPeriod, colleges: collegesInPeriod, problemStatements: psInPeriod };
    });

    // Accumulate for cumulative display
    let runNgo = baseNgos, runCollege = baseColleges, runPs = basePs;
    const cumulativeChartData = chartData.map(d => {
      runNgo += d.ngos; runCollege += d.colleges; runPs += d.problemStatements;
      return { label: d.label, NGOs: runNgo, Colleges: runCollege, 'Problem Statements': runPs };
    });

    // ── 4. Category distribution ──────────────────────────────────────
    const categoryCounts: Record<string, number> = {};
    const allPsCategories = await this.prisma.problemStatement.findMany({ where: { deletedAt: null }, select: { category: true } });
    allPsCategories.forEach(ps => {
      const cat = ps.category || 'Other';
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    });
    const categoryData = Object.entries(categoryCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count]) => ({ name, count, pct: Math.round(count / totalPs * 100) || 0 }));

    // ── 5. Portal Insights ────────────────────────────────────────────
    // New NGOs this week
    const weekAgo = new Date(now); weekAgo.setDate(weekAgo.getDate() - 7);
    const twoWeeksAgo = new Date(now); twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);
    const [newNgosThisWeek, newNgosPrevWeek, newPsThisMonth, approvedThisMonth, rejectedThisMonth] = await Promise.all([
      this.prisma.ngo.count({ where: { createdAt: { gte: weekAgo }, deletedAt: null } }),
      this.prisma.ngo.count({ where: { createdAt: { gte: twoWeeksAgo, lt: weekAgo }, deletedAt: null } }),
      this.prisma.problemStatement.count({ where: { createdAt: { gte: monthAgo }, deletedAt: null } }),
      this.prisma.ngo.count({ where: { approvalStatus: 'APPROVED', createdAt: { gte: monthAgo } } }),
      this.prisma.ngo.count({ where: { approvalStatus: 'REJECTED', createdAt: { gte: monthAgo } } }),
    ]);

    const weeklyNgoGrowthPct = newNgosPrevWeek > 0 ? Math.round(((newNgosThisWeek - newNgosPrevWeek) / newNgosPrevWeek) * 100) : 0;

    // Approval rate
    const totalDecisions = approvedThisMonth + rejectedThisMonth;
    const approvalRate = totalDecisions > 0 ? Math.round((approvedThisMonth / totalDecisions) * 100) : 100;

    // Completion rate
    const completionRate = totalPs > 0 ? Math.round((completedPs / totalPs) * 100) : 0;

    // Verified organisations
    const totalOrgs = totalNgos + totalColleges;
    const verifiedOrgs = approvedNgos + approvedColleges;
    const verifiedPct = totalOrgs > 0 ? Math.round((verifiedOrgs / totalOrgs) * 100) : 0;

    // Most active NGO category
    const mostActiveCategory = categoryData.length > 0 ? categoryData[0].name : 'N/A';

    return {
      kpi: {
        totalNgos,
        approvedNgos,
        ngosThisMonth,
        totalColleges,
        approvedColleges,
        collegesThisMonth,
        totalPs,
        psThisMonth,
        pendingActions: {
          ngoRegistrations: pendingNgoReg,
          collegeRegistrations: pendingCollegeReg,
          problemStatements: pendingPsReview,
        },
      },
      psStatus: {
        total: totalPs,
        open: openPs,
        assigned: assignedPs,
        underReview: underReviewPs,
        completed: completedPs,
      },
      chartData: cumulativeChartData,
      categoryData,
      insights: {
        newNgosThisWeek,
        weeklyNgoGrowthPct,
        approvalRate,
        completionRate,
        verifiedPct,
        mostActiveCategory,
        newPsThisMonth,
        approvedThisMonth,
        rejectedThisMonth,
      },
    };
  }

  // ── NGO Operations ────────────────────────────────────────────────────
  async listNgos(status?: ApprovalStatus, search?: string, location?: string, page = 1, limit = 10) {
    const where: any = { deletedAt: null };
    if (status) where.approvalStatus = status;
    if (search) where.name = { contains: search, mode: 'insensitive' };
    
    // Simplistic location search based on extraFields not strictly possible cleanly in jsonb without raw query, doing basic for now
    
    const [data, total] = await Promise.all([
      this.prisma.ngo.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.ngo.count({ where })
    ]);

    return { data, total, page, limit };
  }

  async getNgoDetail(id: string) {
    const ngo = await this.prisma.ngo.findUnique({
      where: { id },
      include: { pendingUpdate: true, documents: true, galleryPosts: true, rep: true },
    });
    if (!ngo || ngo.deletedAt) throw new NotFoundException('NGO not found');
    return ngo;
  }

  async approveNgo(id: string, adminId: string) {
    const ngo = await this.getNgoDetail(id);
    
    const updated = await this.prisma.ngo.update({
      where: { id },
      data: { approvalStatus: 'APPROVED' },
    });

    await this.prisma.user.update({
      where: { id: ngo.repUserId },
      data: { status: 'ACTIVE' },
    });

    await this.logAndNotify(adminId, 'APPROVE_NGO', 'Ngo', id, null, null, undefined, 'NGO_APPROVED', 'Registration Approved', 'Your NGO registration has been approved.', ngo.repUserId);
    
    return updated;
  }

  async rejectNgo(id: string, adminId: string, reason: string) {
    const ngo = await this.getNgoDetail(id);
    const updated = await this.prisma.ngo.update({
      where: { id },
      data: { approvalStatus: 'REJECTED', rejectionReason: reason },
    });

    await this.logAndNotify(adminId, 'REJECT_NGO', 'Ngo', id, null, null, reason, 'NGO_REJECTED', 'Registration Rejected', `Your NGO registration was rejected. Reason: ${reason}`, ngo.repUserId);

    return updated;
  }

  async editNgo(id: string, adminId: string, dto: any) {
    const ngo = await this.getNgoDetail(id);
    const updated = await this.prisma.ngo.update({
      where: { id },
      data: { ...dto },
    });

    await this.prisma.adminAuditLog.create({
      data: { adminId, action: 'EDIT_NGO', entityType: 'Ngo', entityId: id, previousVal: ngo as any, newVal: updated as any }
    });

    return updated;
  }

  async softDeleteNgo(id: string, adminId: string) {
    const ngo = await this.prisma.ngo.update({
      where: { id },
      data: { deletedAt: new Date(), deletedBy: adminId },
    });
    await this.prisma.adminAuditLog.create({
      data: { adminId, action: 'SOFT_DELETE_NGO', entityType: 'Ngo', entityId: id }
    });
    return { success: true };
  }

  // ── College Operations ────────────────────────────────────────────────
  async listColleges(status?: ApprovalStatus, search?: string, page = 1, limit = 10) {
    const where: any = { deletedAt: null };
    if (status) where.approvalStatus = status;
    if (search) where.name = { contains: search, mode: 'insensitive' };

    const [data, total] = await Promise.all([
      this.prisma.college.findMany({ where, skip: (page - 1) * limit, take: limit, orderBy: { createdAt: 'desc' } }),
      this.prisma.college.count({ where })
    ]);
    return { data, total, page, limit };
  }

  async getCollegeDetail(id: string) {
    const college = await this.prisma.college.findUnique({
      where: { id },
      include: { pendingUpdate: true, documents: true, rep: true },
    });
    if (!college || college.deletedAt) throw new NotFoundException('College not found');
    return college;
  }

  async approveCollege(id: string, adminId: string) {
    const college = await this.getCollegeDetail(id);
    const updated = await this.prisma.college.update({
      where: { id },
      data: { approvalStatus: 'APPROVED' },
    });
    await this.prisma.user.update({
      where: { id: college.repUserId },
      data: { status: 'ACTIVE' },
    });
    await this.logAndNotify(adminId, 'APPROVE_COLLEGE', 'College', id, null, null, undefined, 'COLLEGE_APPROVED', 'Registration Approved', 'Your College registration has been approved.', college.repUserId);
    return updated;
  }

  async rejectCollege(id: string, adminId: string, reason: string) {
    const college = await this.getCollegeDetail(id);
    const updated = await this.prisma.college.update({
      where: { id },
      data: { approvalStatus: 'REJECTED', rejectionReason: reason },
    });
    await this.logAndNotify(adminId, 'REJECT_COLLEGE', 'College', id, null, null, reason, 'COLLEGE_REJECTED', 'Registration Rejected', `Your College registration was rejected. Reason: ${reason}`, college.repUserId);
    return updated;
  }

  async editCollege(id: string, adminId: string, dto: any) {
    const college = await this.getCollegeDetail(id);
    const updated = await this.prisma.college.update({
      where: { id },
      data: { ...dto },
    });
    await this.prisma.adminAuditLog.create({
      data: { adminId, action: 'EDIT_COLLEGE', entityType: 'College', entityId: id, previousVal: college as any, newVal: updated as any }
    });
    return updated;
  }

  async softDeleteCollege(id: string, adminId: string) {
    await this.prisma.college.update({
      where: { id },
      data: { deletedAt: new Date(), deletedBy: adminId },
    });
    await this.prisma.adminAuditLog.create({
      data: { adminId, action: 'SOFT_DELETE_COLLEGE', entityType: 'College', entityId: id }
    });
    return { success: true };
  }

  // ── Problem Statement Operations ──────────────────────────────────────
  async listProblemStatements(status?: ApprovalStatus, search?: string, page = 1, limit = 10) {
    const where: any = { deletedAt: null };
    if (status) where.approvalStatus = status;
    if (search) where.title = { contains: search, mode: 'insensitive' };

    const [data, total] = await Promise.all([
      this.prisma.problemStatement.findMany({ where, skip: (page - 1) * limit, take: limit, orderBy: { createdAt: 'desc' }, include: { ngo: true } }),
      this.prisma.problemStatement.count({ where })
    ]);
    return { data, total, page, limit };
  }

  async getProblemStatementDetail(id: string) {
    const ps = await this.prisma.problemStatement.findUnique({
      where: { id },
      include: { pendingUpdate: true, ngo: true },
    });
    if (!ps || ps.deletedAt) throw new NotFoundException('Problem Statement not found');
    return ps;
  }

  async approveProblemStatement(id: string, adminId: string) {
    const ps = await this.getProblemStatementDetail(id);
    const updated = await this.prisma.problemStatement.update({
      where: { id },
      data: { approvalStatus: 'APPROVED', approvedAt: new Date() },
    });
    await this.logAndNotify(adminId, 'APPROVE_PS', 'ProblemStatement', id, null, null, undefined, 'PS_APPROVED', 'Problem Statement Approved', `Your problem statement "${ps.title}" has been approved.`, ps.ngo.repUserId);
    return updated;
  }

  async rejectProblemStatement(id: string, adminId: string, reason: string) {
    const ps = await this.getProblemStatementDetail(id);
    const updated = await this.prisma.problemStatement.update({
      where: { id },
      data: { approvalStatus: 'REJECTED', rejectionReason: reason },
    });
    await this.logAndNotify(adminId, 'REJECT_PS', 'ProblemStatement', id, null, null, reason, 'PS_REJECTED', 'Problem Statement Rejected', `Your problem statement "${ps.title}" was rejected. Reason: ${reason}`, ps.ngo.repUserId);
    return updated;
  }

  async editProblemStatement(id: string, adminId: string, dto: any) {
    const ps = await this.getProblemStatementDetail(id);
    const updated = await this.prisma.problemStatement.update({
      where: { id },
      data: { ...dto },
    });
    await this.prisma.adminAuditLog.create({
      data: { adminId, action: 'EDIT_PS', entityType: 'ProblemStatement', entityId: id, previousVal: ps as any, newVal: updated as any }
    });
    return updated;
  }

  async softDeleteProblemStatement(id: string, adminId: string) {
    await this.prisma.problemStatement.update({
      where: { id },
      data: { deletedAt: new Date(), deletedBy: adminId },
    });
    await this.prisma.adminAuditLog.create({
      data: { adminId, action: 'SOFT_DELETE_PS', entityType: 'ProblemStatement', entityId: id }
    });
    return { success: true };
  }

  // ── Pending Update Operations ─────────────────────────────────────────
  async listPendingUpdates(type?: 'NGO' | 'COLLEGE' | 'PS', page = 1, limit = 10) {
    const updates: any[] = [];
    if (!type || type === 'NGO') {
      const ngos = await this.prisma.pendingNgoUpdate.findMany({ where: { status: 'PENDING' }, include: { ngo: true } });
      updates.push(...ngos.map(u => ({ ...u, updateType: 'NGO', entityName: u.ngo.name })));
    }
    if (!type || type === 'COLLEGE') {
      const colleges = await this.prisma.pendingCollegeUpdate.findMany({ where: { status: 'PENDING' }, include: { college: true } });
      updates.push(...colleges.map(u => ({ ...u, updateType: 'COLLEGE', entityName: u.college.name })));
    }
    if (!type || type === 'PS') {
      const pss = await this.prisma.pendingProblemStatementUpdate.findMany({ where: { status: 'PENDING' }, include: { problemStatement: true } });
      updates.push(...pss.map(u => ({ ...u, updateType: 'PS', entityName: u.problemStatement.title })));
    }

    updates.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    const paginated = updates.slice((page - 1) * limit, page * limit);
    return { data: paginated, total: updates.length, page, limit };
  }

  async approvePendingUpdate(type: 'NGO' | 'COLLEGE' | 'PS', id: string, adminId: string) {
    if (type === 'NGO') {
      const update = await this.prisma.pendingNgoUpdate.findUnique({ where: { id }, include: { ngo: true } });
      if (!update) throw new NotFoundException('Update not found');

      const proposed = update.proposedData as any;
      const ngoId = update.ngoId;
      
      const prevNgo = await this.prisma.ngo.findUnique({ where: { id: ngoId } });
      if (!prevNgo) throw new NotFoundException('NGO not found');
      const updatedNgo = await this.prisma.ngo.update({
        where: { id: ngoId },
        data: {
          name: proposed.name ?? prevNgo.name,
          registrationNumber: proposed.registrationNumber ?? prevNgo.registrationNumber,
          domainCategory: proposed.domainCategory ?? prevNgo.domainCategory,
          extraFields: proposed.extraFields,
        }
      });

      await this.prisma.pendingNgoUpdate.update({ where: { id }, data: { status: 'APPROVED', reviewedAt: new Date() } });
      await this.logAndNotify(adminId, 'APPROVE_NGO_UPDATE', 'PendingNgoUpdate', id, prevNgo as any, updatedNgo as any, undefined, 'NGO_UPDATE_APPROVED', 'Profile Update Approved', 'Your NGO profile update has been approved.', update.ngo.repUserId);
      return updatedNgo;
    } 
    else if (type === 'COLLEGE') {
      const update = await this.prisma.pendingCollegeUpdate.findUnique({ where: { id }, include: { college: true } });
      if (!update) throw new NotFoundException('Update not found');
      
      const proposed = update.proposedData as any;
      const prev = await this.prisma.college.findUnique({ where: { id: update.collegeId } });
      if (!prev) throw new NotFoundException('College not found');
      const updatedCollege = await this.prisma.college.update({
        where: { id: update.collegeId },
        data: {
          name: proposed.name ?? prev.name,
          affiliatedUniversity: proposed.affiliatedUniversity ?? prev.affiliatedUniversity,
          extraFields: proposed.extraFields,
        }
      });
      await this.prisma.pendingCollegeUpdate.update({ where: { id }, data: { status: 'APPROVED', reviewedAt: new Date() } });
      await this.logAndNotify(adminId, 'APPROVE_COLLEGE_UPDATE', 'PendingCollegeUpdate', id, prev as any, updatedCollege as any, undefined, 'COLLEGE_UPDATE_APPROVED', 'Profile Update Approved', 'Your College profile update has been approved.', update.college.repUserId);
      return updatedCollege;
    }
    else if (type === 'PS') {
      const update = await this.prisma.pendingProblemStatementUpdate.findUnique({ where: { id }, include: { problemStatement: { include: { ngo: true } } } });
      if (!update) throw new NotFoundException('Update not found');
      
      const proposed = update.proposedData as any;
      const prev = update.problemStatement;
      const updatedPs = await this.prisma.problemStatement.update({
        where: { id: prev.id },
        data: {
          title: proposed.title ?? prev.title,
          category: proposed.category ?? prev.category,
          description: proposed.description ?? prev.description,
          duration: proposed.duration ?? prev.duration,
          studentsRequired: proposed.studentsRequired ?? prev.studentsRequired,
          facultyRequired: proposed.facultyRequired ?? prev.facultyRequired,
          location: proposed.location ?? prev.location,
          status: proposed.status ?? prev.status,
          extraFields: proposed.extraFields ?? prev.extraFields,
        }
      });
      await this.prisma.pendingProblemStatementUpdate.update({ where: { id }, data: { status: 'APPROVED', reviewedAt: new Date() } });
      await this.logAndNotify(adminId, 'APPROVE_PS_UPDATE', 'PendingProblemStatementUpdate', id, prev as any, updatedPs as any, undefined, 'PS_UPDATE_APPROVED', 'Problem Statement Update Approved', 'Your problem statement update has been approved.', update.problemStatement.ngo.repUserId);
      return updatedPs;
    }
  }

  async rejectPendingUpdate(type: 'NGO' | 'COLLEGE' | 'PS', id: string, adminId: string, reason: string) {
    if (type === 'NGO') {
      const update = await this.prisma.pendingNgoUpdate.update({ where: { id }, data: { status: 'REJECTED', reviewNote: reason, reviewedAt: new Date() }, include: { ngo: true } });
      await this.logAndNotify(adminId, 'REJECT_NGO_UPDATE', 'PendingNgoUpdate', id, null, null, reason, 'NGO_UPDATE_REJECTED', 'Profile Update Rejected', `Your profile update was rejected. Reason: ${reason}`, update.ngo.repUserId);
      return update;
    }
    else if (type === 'COLLEGE') {
      const update = await this.prisma.pendingCollegeUpdate.update({ where: { id }, data: { status: 'REJECTED', reviewNote: reason, reviewedAt: new Date() }, include: { college: true } });
      await this.logAndNotify(adminId, 'REJECT_COLLEGE_UPDATE', 'PendingCollegeUpdate', id, null, null, reason, 'COLLEGE_UPDATE_REJECTED', 'Profile Update Rejected', `Your profile update was rejected. Reason: ${reason}`, update.college.repUserId);
      return update;
    }
    else if (type === 'PS') {
      const update = await this.prisma.pendingProblemStatementUpdate.update({ where: { id }, data: { status: 'REJECTED', reviewNote: reason, reviewedAt: new Date() }, include: { problemStatement: { include: { ngo: true } } } });
      await this.logAndNotify(adminId, 'REJECT_PS_UPDATE', 'PendingProblemStatementUpdate', id, null, null, reason, 'PS_UPDATE_REJECTED', 'Problem Statement Update Rejected', `Your problem statement update was rejected. Reason: ${reason}`, update.problemStatement.ngo.repUserId);
      return update;
    }
  }

  // ── Helper ──────────────────────────────────────────────────────────
  private async logAndNotify(adminId: string, action: string, entityType: string, entityId: string, prev: any, newVal: any, note: string | undefined, notifType: string, title: string, message: string, userIdToNotify: string) {
    await this.prisma.adminAuditLog.create({
      data: { adminId, action, entityType, entityId, previousVal: prev, newVal: newVal, note }
    });
    await this.prisma.notification.create({
      data: { userId: userIdToNotify, type: notifType, title, message }
    });
    await this.prisma.systemEvent.create({
      data: {
        type: action,
        entityType,
        entityId,
        metadata: { title, message }
      }
    });
  }

  // ── Exports ─────────────────────────────────────────────────────────
  async exportNgos(format: 'csv' | 'xlsx') {
    const ngos = await this.prisma.ngo.findMany({ where: { deletedAt: null }, include: { rep: true } });
    
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('NGOs');
    
    worksheet.columns = [
      { header: 'ID', key: 'id', width: 25 },
      { header: 'Name', key: 'name', width: 30 },
      { header: 'Email', key: 'email', width: 30 },
      { header: 'Status', key: 'status', width: 15 },
      { header: 'Registered On', key: 'createdAt', width: 25 }
    ];

    ngos.forEach(n => {
      worksheet.addRow({ id: n.id, name: n.name, email: n.rep.email, status: n.approvalStatus, createdAt: n.createdAt.toISOString() });
    });

    if (format === 'csv') {
      const buffer = await workbook.csv.writeBuffer();
      return buffer as unknown as Buffer;
    } else {
      const buffer = await workbook.xlsx.writeBuffer();
      return buffer as unknown as Buffer;
    }
  }

  async exportColleges(format: 'csv' | 'xlsx') {
    const colleges = await this.prisma.college.findMany({ where: { deletedAt: null }, include: { rep: true } });
    
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Colleges');
    
    worksheet.columns = [
      { header: 'ID', key: 'id', width: 25 },
      { header: 'Name', key: 'name', width: 30 },
      { header: 'Email', key: 'email', width: 30 },
      { header: 'University', key: 'affiliatedUniversity', width: 30 },
      { header: 'Status', key: 'status', width: 15 },
      { header: 'Registered On', key: 'createdAt', width: 25 }
    ];

    colleges.forEach(c => {
      worksheet.addRow({ id: c.id, name: c.name, email: c.rep.email, affiliatedUniversity: c.affiliatedUniversity, status: c.approvalStatus, createdAt: c.createdAt.toISOString() });
    });

    if (format === 'csv') {
      const buffer = await workbook.csv.writeBuffer();
      return buffer as unknown as Buffer;
    } else {
      const buffer = await workbook.xlsx.writeBuffer();
      return buffer as unknown as Buffer;
    }
  }

  async exportProblemStatements(format: 'csv' | 'xlsx', status?: ApprovalStatus) {
    const where: any = { deletedAt: null };
    if (status) where.approvalStatus = status;

    const pss = await this.prisma.problemStatement.findMany({ where, include: { ngo: true } });
    
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('ProblemStatements');
    
    worksheet.columns = [
      { header: 'ID', key: 'id', width: 25 },
      { header: 'Title', key: 'title', width: 30 },
      { header: 'Category', key: 'category', width: 25 },
      { header: 'NGO', key: 'ngoName', width: 30 },
      { header: 'Status', key: 'status', width: 15 },
      { header: 'Duration', key: 'duration', width: 15 },
      { header: 'Location', key: 'location', width: 20 },
      { header: 'Posted On', key: 'createdAt', width: 25 }
    ];

    pss.forEach(ps => {
      worksheet.addRow({ 
        id: ps.id, 
        title: ps.title, 
        category: ps.category, 
        ngoName: ps.ngo.name, 
        status: ps.approvalStatus, 
        duration: ps.duration,
        location: ps.location,
        createdAt: ps.createdAt.toISOString() 
      });
    });

    if (format === 'csv') {
      const buffer = await workbook.csv.writeBuffer();
      return buffer as unknown as Buffer;
    } else {
      const buffer = await workbook.xlsx.writeBuffer();
      return buffer as unknown as Buffer;
    }
  }

  async exportActiveDocuments() {
    const documents = await this.prisma.document.findMany({ 
      where: { verificationStatus: 'ACTIVE' },
      include: { ngo: true, college: true }
    });

    // @ts-ignore: archiver is callable in JS but types are missing it
    const archive = archiver('zip', {
      zlib: { level: 9 } // Sets the compression level.
    });

    // Create a background task to append files
    const appendFiles = async () => {
      for (const doc of documents) {
        try {
          const stream = await this.storageService.getDocumentStream(doc.fileUrl);
          
          let prefix = 'other';
          let orgName = 'unknown';
          if (doc.ngoId && doc.ngo) {
            prefix = 'ngo';
            orgName = doc.ngo.name.replace(/[^a-zA-Z0-9]/g, '_');
          } else if (doc.collegeId && doc.college) {
            prefix = 'college';
            orgName = doc.college.name.replace(/[^a-zA-Z0-9]/g, '_');
          }
          const safeFileName = doc.name.replace(/[^a-zA-Z0-9.\-]/g, '_');
          
          archive.append(stream, { name: `${prefix}/${orgName}/${doc.id}_${safeFileName}` });
        } catch (err: any) {
          if (err.Code === 'NoSuchKey' || err.name === 'NoSuchKey') {
            this.logger.warn(`Document ${doc.id} (${doc.name}) is missing from storage. Skipping.`);
          } else {
            this.logger.error(`Failed to append document ${doc.id} to archive:`, err);
          }
        }
      }
      archive.finalize();
    };

    // Start appending files asynchronously
    appendFiles();

    return archive;
  }

  // ── Pending NGO Registrations ─────────────────────────────────────────
  async listPendingNgoRegistrations(status?: ApprovalStatus, search?: string, page = 1, limit = 20) {
    const where: any = {};
    if (status) where.status = status;
    if (search) where.ngoName = { contains: search, mode: 'insensitive' };

    const [data, total] = await Promise.all([
      this.prisma.pendingNgoRegistration.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.pendingNgoRegistration.count({ where }),
    ]);
    return { data, total, page, limit };
  }

  async getPendingNgoRegistration(id: string) {
    const record = await this.prisma.pendingNgoRegistration.findUnique({ where: { id } });
    if (!record) throw new NotFoundException('Pending NGO registration not found');
    return record;
  }

  async approvePendingNgoRegistration(id: string, adminId: string) {
    // ── Step 1: Fetch pending record & verify status BEFORE transaction ──────
    const pending = await this.getPendingNgoRegistration(id);
    if (pending.status !== 'PENDING') {
      throw new BadRequestException('This registration has already been reviewed');
    }

    // ── Step 2: Capture all data needed for email BEFORE deletion ────────────
    const emailAddress = pending.submittedEmail;
    const orgName = pending.ngoName;
    const encryptedPwd = pending.encryptedTempPassword;

    // ── Step 3: Prisma transaction — create User + Ngo + audit + notify + DELETE pending ──
    const result = await this.prisma.$transaction(async (tx) => {
      // Re-verify status inside transaction to prevent concurrent approvals
      const fresh = await tx.pendingNgoRegistration.findUnique({ where: { id } });
      if (!fresh || fresh.status !== 'PENDING') {
        throw new BadRequestException('This registration has already been reviewed by another admin');
      }

      // 1. Create live User record
      const user = await tx.user.create({
        data: {
          email: fresh.submittedEmail,
          passwordHash: fresh.passwordHash,
          role: 'NGO_REP',
          status: 'ACTIVE',
          mustChangePassword: true,
        },
      });

      // 2. Create live Ngo record with all submitted fields
      const ngo = await tx.ngo.create({
        data: {
          repUserId: user.id,
          name: fresh.ngoName,
          registrationNumber: fresh.registrationNumber,
          domainCategory: fresh.orgType || 'General',
          approvalStatus: 'APPROVED',
          extraFields: {
            logoUrl: fresh.logoUrl,
            estYear: fresh.estYear,
            orgType: fresh.orgType,
            areasOfWork: fresh.areasOfWork,
            otherAreaOfWork: fresh.otherAreaOfWork,
            officialEmail: fresh.officialEmail,
            panNumber: fresh.panNumber,
            website: fresh.website,
            socialLinks: fresh.socialLinks,
            repName: fresh.repName,
            designation: fresh.designation,
            repEmail: fresh.repEmail,
            mobileNumber: fresh.mobileNumber,
            officeAddress: fresh.officeAddress,
            city: fresh.city,
            state: fresh.state,
            pinCode: fresh.pinCode,
            communicationPreferences: fresh.communicationPreferences,
            simultaneousCollab: fresh.simultaneousCollab,
          } as any,
        },
      });

      // 3. Audit log
      await tx.adminAuditLog.create({
        data: {
          adminId,
          action: 'APPROVE_PENDING_NGO_REGISTRATION',
          entityType: 'PendingNgoRegistration',
          entityId: id,
          newVal: { ngoId: ngo.id, userId: user.id, ngoName: fresh.ngoName, email: fresh.submittedEmail } as any,
        },
      });

      // 4. In-app notification for the new user
      await tx.notification.create({
        data: {
          userId: user.id,
          type: 'NGO_REGISTRATION_APPROVED',
          title: 'Registration Approved!',
          message: `Your NGO "${fresh.ngoName}" has been approved. You can now log in to SevaSaarthi.`,
        },
      });

      // 5. DELETE the pending record — staging table is now clean
      await tx.pendingNgoRegistration.delete({ where: { id } });

      return { success: true, ngoId: ngo.id, userId: user.id };
    });

    this.logger.log(`NGO registration approved — pendingId=${id}, ngoId=${result.ngoId}, email=${emailAddress}`);

    // ── Step 4: Send approval email using pre-captured data ─────────────────
    let emailSent = false;
    let emailError: string | undefined;

    try {
      const tempPassword = encryptedPwd
        ? this.encryptionService.decryptPassword(encryptedPwd)
        : '';

      const emailResult = await this.emailService.sendApprovalEmail({
        to: emailAddress,
        orgName,
        tempPassword,
        role: 'NGO',
      });

      emailSent = emailResult.success;
      emailError = emailResult.error;

      if (emailResult.success) {
        this.logger.log(`Approval email successfully sent to ${emailAddress}`);
      } else {
        this.logger.warn(`Approval email failed for ${emailAddress}: ${emailResult.error}`);
      }
    } catch (err: any) {
      emailError = err.message;
      this.logger.error(`Unexpected error sending approval email to ${emailAddress}: ${err.message}`, err.stack);
    }

    return {
      ...result,
      emailSent,
      ...(emailError && { warning: `Registration approved successfully, but approval email could not be delivered: ${emailError}` }),
    };
  }

  async rejectPendingNgoRegistration(id: string, adminId: string, reason: string) {
    const pending = await this.getPendingNgoRegistration(id);
    if (pending.status !== 'PENDING') {
      throw new BadRequestException('This registration has already been reviewed');
    }

    // Keep rejected records for audit — only update status, do NOT delete
    await this.prisma.pendingNgoRegistration.update({
      where: { id },
      data: {
        status: 'REJECTED',
        rejectionReason: reason,
        reviewedAt: new Date(),
        reviewedByAdminId: adminId,
        // Clear sensitive encrypted password on rejection too
        encryptedTempPassword: null,
      },
    });

    await this.prisma.adminAuditLog.create({
      data: {
        adminId,
        action: 'REJECT_PENDING_NGO_REGISTRATION',
        entityType: 'PendingNgoRegistration',
        entityId: id,
        note: reason,
      },
    });

    this.logger.log(`NGO registration rejected — pendingId=${id}, reason=${reason}`);
    return { success: true, message: 'Registration rejected', reason };
  }

  // ── Pending College Registrations ─────────────────────────────────────
  async listPendingCollegeRegistrations(status?: ApprovalStatus, search?: string, page = 1, limit = 20) {
    const where: any = {};
    if (status) where.status = status;
    if (search) where.collegeName = { contains: search, mode: 'insensitive' };

    const [data, total] = await Promise.all([
      this.prisma.pendingCollegeRegistration.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.pendingCollegeRegistration.count({ where }),
    ]);
    return { data, total, page, limit };
  }

  async getPendingCollegeRegistration(id: string) {
    const record = await this.prisma.pendingCollegeRegistration.findUnique({ where: { id } });
    if (!record) throw new NotFoundException('Pending College registration not found');
    return record;
  }

  async approvePendingCollegeRegistration(id: string, adminId: string) {
    // ── Step 1: Fetch pending record & verify status BEFORE transaction ──────
    const pending = await this.getPendingCollegeRegistration(id);
    if (pending.status !== 'PENDING') {
      throw new BadRequestException('This registration has already been reviewed');
    }

    // ── Step 2: Capture all data needed for email BEFORE deletion ────────────
    const emailAddress = pending.submittedEmail;
    const orgName = pending.collegeName;
    const encryptedPwd = pending.encryptedTempPassword;

    // ── Step 3: Prisma transaction — create User + College + audit + notify + DELETE pending ──
    const result = await this.prisma.$transaction(async (tx) => {
      // Re-verify status inside transaction to prevent concurrent approvals
      const fresh = await tx.pendingCollegeRegistration.findUnique({ where: { id } });
      if (!fresh || fresh.status !== 'PENDING') {
        throw new BadRequestException('This registration has already been reviewed by another admin');
      }

      // 1. Create live User record
      const user = await tx.user.create({
        data: {
          email: fresh.submittedEmail,
          passwordHash: fresh.passwordHash,
          role: 'COLLEGE_REP',
          status: 'ACTIVE',
          mustChangePassword: true,
        },
      });

      // 2. Create live College record with all submitted fields
      const college = await tx.college.create({
        data: {
          repUserId: user.id,
          name: fresh.collegeName,
          affiliatedUniversity: fresh.affiliatedUniversity,
          approvalStatus: 'APPROVED',
          extraFields: {
            logoUrl: fresh.logoUrl,
            institutionType: fresh.institutionType,
            estYear: fresh.estYear,
            departments: fresh.departments,
            otherDepartment: fresh.otherDepartment,
            naacGrade: fresh.naacGrade,
            nirfRanking: fresh.nirfRanking,
            website: fresh.website,
            repName: fresh.repName,
            designation: fresh.designation,
            repEmail: fresh.repEmail,
            mobileNumber: fresh.mobileNumber,
            officeAddress: fresh.officeAddress,
            city: fresh.city,
            state: fresh.state,
            pinCode: fresh.pinCode,
            communicationPreferences: fresh.communicationPreferences,
            simultaneousCollab: fresh.simultaneousCollab,
            interdisciplinaryCollab: fresh.interdisciplinaryCollab,
          } as any,
        },
      });

      // 3. Audit log
      await tx.adminAuditLog.create({
        data: {
          adminId,
          action: 'APPROVE_PENDING_COLLEGE_REGISTRATION',
          entityType: 'PendingCollegeRegistration',
          entityId: id,
          newVal: { collegeId: college.id, userId: user.id, collegeName: fresh.collegeName, email: fresh.submittedEmail } as any,
        },
      });

      // 4. In-app notification for the new user
      await tx.notification.create({
        data: {
          userId: user.id,
          type: 'COLLEGE_REGISTRATION_APPROVED',
          title: 'Registration Approved!',
          message: `Your institution "${fresh.collegeName}" has been approved. You can now log in to SevaSaarthi.`,
        },
      });

      // 5. DELETE the pending record — staging table is now clean
      await tx.pendingCollegeRegistration.delete({ where: { id } });

      return { success: true, collegeId: college.id, userId: user.id };
    });

    this.logger.log(`College registration approved — pendingId=${id}, collegeId=${result.collegeId}, email=${emailAddress}`);

    // ── Step 4: Send approval email using pre-captured data ─────────────────
    let emailSent = false;
    let emailError: string | undefined;

    try {
      const tempPassword = encryptedPwd
        ? this.encryptionService.decryptPassword(encryptedPwd)
        : '';

      const emailResult = await this.emailService.sendApprovalEmail({
        to: emailAddress,
        orgName,
        tempPassword,
        role: 'COLLEGE',
      });

      emailSent = emailResult.success;
      emailError = emailResult.error;

      if (emailResult.success) {
        this.logger.log(`Approval email successfully sent to ${emailAddress}`);
      } else {
        this.logger.warn(`Approval email failed for ${emailAddress}: ${emailResult.error}`);
      }
    } catch (err: any) {
      emailError = err.message;
      this.logger.error(`Unexpected error sending approval email to ${emailAddress}: ${err.message}`, err.stack);
    }

    return {
      ...result,
      emailSent,
      ...(emailError && { warning: `Registration approved successfully, but approval email could not be delivered: ${emailError}` }),
    };
  }

  async rejectPendingCollegeRegistration(id: string, adminId: string, reason: string) {
    const pending = await this.getPendingCollegeRegistration(id);
    if (pending.status !== 'PENDING') {
      throw new BadRequestException('This registration has already been reviewed');
    }

    // Keep rejected records for audit — only update status, do NOT delete
    await this.prisma.pendingCollegeRegistration.update({
      where: { id },
      data: {
        status: 'REJECTED',
        rejectionReason: reason,
        reviewedAt: new Date(),
        reviewedByAdminId: adminId,
        // Clear sensitive encrypted password on rejection too
        encryptedTempPassword: null,
      },
    });

    await this.prisma.adminAuditLog.create({
      data: {
        adminId,
        action: 'REJECT_PENDING_COLLEGE_REGISTRATION',
        entityType: 'PendingCollegeRegistration',
        entityId: id,
        note: reason,
      },
    });

    this.logger.log(`College registration rejected — pendingId=${id}, reason=${reason}`);
    return { success: true, message: 'Registration rejected', reason };
  }
  // ── Document Management ─────────────────────────────────────────────
  async listDocuments(status?: 'PENDING_VERIFICATION' | 'ACTIVE' | 'SUSPENDED', page = 1, limit = 10) {
    const where: any = {};
    if (status) where.verificationStatus = status;

    const [data, total] = await Promise.all([
      this.prisma.document.findMany({
        where,
        include: { ngo: true, college: true },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.document.count({ where }),
    ]);

    return { data, total, page, limit };
  }

  async approveDocument(id: string, adminId: string) {
    const doc = await this.prisma.document.findUnique({ where: { id }, include: { ngo: true, college: true } });
    if (!doc) throw new NotFoundException('Document not found');

    const updated = await this.prisma.document.update({
      where: { id },
      data: { verificationStatus: 'ACTIVE' },
    });

    const targetUserId = doc.ngo?.repUserId || doc.college?.repUserId;
    await this.logAndNotify(adminId, 'APPROVE_DOCUMENT', 'Document', id, null, null, undefined, 'DOCUMENT_APPROVED', 'Document Approved', `Your document "${doc.name}" has been approved.`, targetUserId || '');

    return updated;
  }

  async rejectDocument(id: string, adminId: string, reason: string) {
    const doc = await this.prisma.document.findUnique({ where: { id }, include: { ngo: true, college: true } });
    if (!doc) throw new NotFoundException('Document not found');

    const updated = await this.prisma.document.update({
      where: { id },
      data: { verificationStatus: 'SUSPENDED' },
    });

    const targetUserId = doc.ngo?.repUserId || doc.college?.repUserId;
    await this.logAndNotify(adminId, 'REJECT_DOCUMENT', 'Document', id, null, null, undefined, 'DOCUMENT_REJECTED', 'Document Rejected', `Your document "${doc.name}" was rejected. Reason: ${reason}`, targetUserId || '');

    return updated;
  }
}
