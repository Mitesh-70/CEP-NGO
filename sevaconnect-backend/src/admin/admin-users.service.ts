import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { VerificationStatus, Prisma } from '@prisma/client';
import * as ExcelJS from 'exceljs';

@Injectable()
export class AdminUsersService {
  private readonly logger = new Logger(AdminUsersService.name);

  constructor(private prisma: PrismaService) {}

  async getUsers(query: {
    page?: number;
    limit?: number;
    search?: string;
    role?: string;
    status?: string;
    inactiveOnly?: boolean;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) {
    const page = query.page ? Number(query.page) : 1;
    const limit = query.limit ? Number(query.limit) : 10;
    const skip = (page - 1) * limit;

    const where: Prisma.UserWhereInput = {};

    if (query.role && query.role !== 'ALL') {
      where.role = query.role as any;
    }

    if (query.status && query.status !== 'ALL') {
      where.status = query.status as any;
    }

    if (query.inactiveOnly === true) {
      where.status = { not: 'ACTIVE' }; // Simple assumption for inactive users
    }

    if (query.search) {
      const s = query.search;
      where.OR = [
        { email: { contains: s, mode: 'insensitive' } },
        { ngo: { name: { contains: s, mode: 'insensitive' } } },
        { college: { name: { contains: s, mode: 'insensitive' } } },
      ];
    }

    let orderBy: Prisma.UserOrderByWithRelationInput = { createdAt: 'desc' };
    
    if (query.sortBy === 'name') {
      orderBy = { email: query.sortOrder || 'asc' };
    } else if (query.sortBy === 'registrationDate') {
      orderBy = { createdAt: query.sortOrder || 'desc' };
    }

    const [total, users] = await Promise.all([
      this.prisma.user.count({ where }),
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          ngo: true,
          college: true,
        },
      }),
    ]);

    const formattedUsers = users.map(u => {
      let name = 'Admin User';
      let orgName = '-';
      
      if (u.role === 'NGO_REP' && u.ngo) {
        orgName = u.ngo.name;
        const extra = u.ngo.extraFields as any;
        if (extra && extra.repName) name = extra.repName;
      } else if (u.role === 'COLLEGE_REP' && u.college) {
        orgName = u.college.name;
        const extra = u.college.extraFields as any;
        if (extra && extra.repName) name = extra.repName;
      } else if (u.role === 'ADMIN') {
        orgName = 'SevaSaarthi';
      }

      return {
        id: u.id,
        name,
        email: u.email,
        role: u.role,
        status: u.status,
        organizationName: orgName,
        profileImage: u.profileImage,
        createdAt: u.createdAt,
        lastActive: u.createdAt, 
      };
    });

    return {
      users: formattedUsers,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async updateUserStatus(id: string, status: VerificationStatus, adminId: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User not found');

    const updated = await this.prisma.user.update({
      where: { id },
      data: { status },
    });

    await this.prisma.adminAuditLog.create({
      data: {
        adminId,
        action: 'UPDATE_USER_STATUS',
        entityType: 'User',
        entityId: id,
        previousVal: { status: user.status } as any,
        newVal: { status: updated.status } as any,
      },
    });

    return updated;
  }
  async editUserDetails(id: string, payload: { email: string; name: string; organizationName: string }, adminId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: { ngo: true, college: true },
    });

    if (!user) throw new NotFoundException('User not found');

    // Update Email on User model
    if (payload.email && payload.email !== user.email) {
      // Check for email conflicts
      const existing = await this.prisma.user.findUnique({ where: { email: payload.email } });
      if (existing) throw new BadRequestException('Email already in use by another account');
      
      await this.prisma.user.update({
        where: { id },
        data: { email: payload.email },
      });
    }

    // Update specific org details based on role
    if (user.role === 'NGO_REP' && user.ngo) {
      const extraFields: any = user.ngo.extraFields || {};
      extraFields.repName = payload.name || extraFields.repName;
      await this.prisma.ngo.update({
        where: { id: user.ngo.id },
        data: { 
          name: payload.organizationName || user.ngo.name,
          extraFields,
        },
      });
    } else if (user.role === 'COLLEGE_REP' && user.college) {
      const extraFields: any = user.college.extraFields || {};
      extraFields.repName = payload.name || extraFields.repName;
      await this.prisma.college.update({
        where: { id: user.college.id },
        data: {
          name: payload.organizationName || user.college.name,
          extraFields,
        },
      });
    }

    // Audit log
    await this.prisma.adminAuditLog.create({
      data: {
        adminId,
        action: 'EDIT_USER_DETAILS',
        entityType: 'User',
        entityId: id,
        newVal: payload as any,
      },
    });

    return { success: true, message: 'User updated successfully' };
  }


  async deleteUser(id: string, adminId: string) {
    const user = await this.prisma.user.findUnique({ 
      where: { id },
      include: { ngo: true, college: true }
    });
    
    if (!user) throw new NotFoundException('User not found');

    await this.prisma.$transaction(async (tx) => {
      // 1. Delete AdminAuditLog entries related to this user
      await tx.adminAuditLog.deleteMany({ where: { entityId: id, entityType: 'User' } });

      // 2. Delete messages and notifications
      await tx.message.deleteMany({ where: { OR: [{ senderId: id }, { recipientId: id }] } });
      await tx.notification.deleteMany({ where: { userId: id } });

      if (user.ngo) {
        const ps = await tx.problemStatement.findMany({ where: { ngoId: user.ngo.id }, select: { id: true } });
        const psIds = ps.map(p => p.id);
        if (psIds.length > 0) {
          await tx.pendingProblemStatementUpdate.deleteMany({ where: { problemStatementId: { in: psIds } } });
          await tx.application.deleteMany({ where: { problemStatementId: { in: psIds } } });
        }
        
        await tx.problemStatement.deleteMany({ where: { ngoId: user.ngo.id } });
        await tx.galleryPost.deleteMany({ where: { ngoId: user.ngo.id } });
        await tx.document.deleteMany({ where: { ngoId: user.ngo.id } });
        await tx.pendingNgoUpdate.deleteMany({ where: { ngoId: user.ngo.id } });
        await tx.ngo.delete({ where: { id: user.ngo.id } });
      }

      if (user.college) {
        await tx.department.deleteMany({ where: { collegeId: user.college.id } });
        await tx.application.deleteMany({ where: { collegeId: user.college.id } });
        await tx.document.deleteMany({ where: { collegeId: user.college.id } });
        await tx.pendingCollegeUpdate.deleteMany({ where: { collegeId: user.college.id } });
        await tx.college.delete({ where: { id: user.college.id } });
      }

      await tx.user.delete({ where: { id } });
      
      await tx.adminAuditLog.create({
        data: {
          adminId,
          action: 'HARD_DELETE_USER',
          entityType: 'User',
          entityId: id,
          note: `User ${user.email} and all associated data permanently deleted.`,
        },
      });
    });

    return { success: true, message: 'User and all associated data permanently deleted.' };
  }

  async exportUsers(query: any) {
    const data = await this.getUsers({ ...query, limit: 10000, page: 1 });
    
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Users');

    worksheet.columns = [
      { header: 'Serial No', key: 'sno', width: 10 },
      { header: 'Name', key: 'name', width: 25 },
      { header: 'Email', key: 'email', width: 35 },
      { header: 'User Type', key: 'role', width: 15 },
      { header: 'Organization', key: 'org', width: 30 },
      { header: 'Status', key: 'status', width: 15 },
      { header: 'Registration Date', key: 'createdAt', width: 25 },
    ];

    data.users.forEach((u, idx) => {
      worksheet.addRow({
        sno: idx + 1,
        name: u.name,
        email: u.email,
        role: u.role,
        org: u.organizationName,
        status: u.status,
        createdAt: new Date(u.createdAt).toLocaleDateString('en-IN'),
      });
    });

    worksheet.getRow(1).font = { bold: true };
    return workbook;
  }
}
