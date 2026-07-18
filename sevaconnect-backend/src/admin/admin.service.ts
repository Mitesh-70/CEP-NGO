import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as ExcelJS from 'exceljs';
import { ApprovalStatus } from '@prisma/client';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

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

    return {
      ngos: { total: totalNgos, pending: pendingNgos, approved: approvedNgos },
      colleges: { total: totalColleges, pending: pendingColleges, approved: approvedColleges },
      problemStatements: { total: totalPs, pending: pendingPs, approved: approvedPs },
      users: { total: totalUsers },
      todaysRegistrations,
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

  // Same logic can be applied to exportColleges, exportProblemStatements...
}
