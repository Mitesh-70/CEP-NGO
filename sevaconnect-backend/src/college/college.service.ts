import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CollegeService {
  constructor(private prisma: PrismaService) {}

  /** Public listing — no auth required */
  async getPublicList() {
    const colleges = await this.prisma.college.findMany({
      where: { approvalStatus: 'APPROVED', deletedAt: null },
      orderBy: { createdAt: 'desc' },
      include: { departments: true, rep: true },
    });

    return colleges.map((college) => {
      const extra = (college.extraFields as Record<string, any>) || {};
      const logoUrl = extra.logoUrl || college.rep?.profileImage || '';
      return {
        id: college.id,
        name: college.name,
        affiliatedUniversity: college.affiliatedUniversity,
        approvalStatus: college.approvalStatus,
        departments: college.departments.map((d) => d.name),
        location: extra.location || extra.address || 'India',
        about: extra.about1 || extra.about || extra.description || '',
        website: extra.website || '',
        phone: extra.phone || '',
        email: extra.email || '',
        logoUrl: logoUrl,
        estYear: extra.estYear || '',
        collegeType: extra.collegeType || '',
        focusAreas: extra.focusAreas || [],
        beneficiaries: extra.beneficiaries || '',
        facebook: extra.facebook || '',
        instagram: extra.instagram || '',
        linkedin: extra.linkedin || '',
        twitter: extra.twitter || '',
        youtube: extra.youtube || '',
        createdAt: college.createdAt,
      };
    });
  }

  /** Public single college by ID — no auth required */
  async getPublicById(id: string) {
    const college = await this.prisma.college.findUnique({
      where: { id, deletedAt: null },
      include: { departments: true, rep: true },
    });

    if (!college) {
      throw new NotFoundException('College not found');
    }

    const extra = (college.extraFields as Record<string, any>) || {};
    const logoUrl = extra.logoUrl || college.rep?.profileImage || '';
    return {
      id: college.id,
      name: college.name,
      affiliatedUniversity: college.affiliatedUniversity,
      approvalStatus: college.approvalStatus,
      departments: college.departments.map((d) => d.name),
      location: extra.location || extra.address || (extra.city ? `${extra.city}, ${extra.state || ''}` : 'India'),
      about: extra.about1 || extra.about || extra.description || '',
      about2: extra.about2 || '',
      website: extra.website || '',
      phone: extra.phone || extra.mobileNumber || '',
      email: extra.email || extra.repEmail || '',
      address: extra.address || extra.officeAddress || '',
      logoUrl: logoUrl,
      coverUrl: extra.coverUrl || '',
      estYear: extra.estYear || '',
      collegeType: extra.collegeType || extra.institutionType || '',
      naacGrade: extra.naacGrade || '',
      nirfRanking: extra.nirfRanking || '',
      registrationNumber: extra.registrationNumber || '',
      pan: extra.pan || '',
      reg12A: extra.reg12A || '',
      reg80G: extra.reg80G || '',
      fcra: extra.fcra || '',
      focusAreas: extra.focusAreas || [],
      beneficiaries: extra.beneficiaries || '',
      repName: extra.repName || '',
      designation: extra.designation || '',
      repEmail: extra.repEmail || '',
      mobileNumber: extra.mobileNumber || '',
      officeAddress: extra.officeAddress || '',
      city: extra.city || '',
      state: extra.state || '',
      pinCode: extra.pinCode || '',
      communicationPreferences: extra.communicationPreferences || [],
      simultaneousCollab: extra.simultaneousCollab || '',
      interdisciplinaryCollab: extra.interdisciplinaryCollab || '',
      facebook: extra.facebook || '',
      instagram: extra.instagram || '',
      linkedin: extra.linkedin || '',
      twitter: extra.twitter || '',
      youtube: extra.youtube || '',
      createdAt: college.createdAt,
    };
  }

  async getProfile(userId: string) {
    const college = await this.prisma.college.findUnique({
      where: { repUserId: userId },
      include: { departments: true, pendingUpdate: true, rep: true },
    });

    if (!college) {
      throw new NotFoundException('College profile not found');
    }

    const extra = (college.extraFields as Record<string, any>) || {};
    if (!extra.logoUrl && college.rep?.profileImage) {
      extra.logoUrl = college.rep.profileImage;
    }

    return {
      success: true,
      data: {
        ...college,
        extraFields: extra,
      },
    };
  }

  async getDashboard(userId: string) {
    const college = await this.prisma.college.findUnique({
      where: { repUserId: userId },
    });

    if (!college) {
      throw new NotFoundException('College profile not found');
    }

    // 1. Fetch all applications made by this college to problem statements
    const applications = await this.prisma.application.findMany({
      where: { 
        collegeId: college.id,
        status: { not: 'WITHDRAWN' },
        problemStatement: { deletedAt: null }
      },
      include: {
        problemStatement: {
          include: { ngo: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    const appliedProblems = applications.map(app => {
      let status = 'Applied';
      if (app.status === 'RESERVED') status = 'Under Review';
      if (app.status === 'ASSIGNED') {
         if (app.problemStatement.status === 'COMPLETED') {
             status = 'Completed';
         } else {
             status = 'Assigned';
         }
      } else if (app.status === 'COMPLETED') {
          status = 'Completed';
      }
      
      return {
        id: app.problemStatement.id,
        title: app.problemStatement.title,
        ngo: app.problemStatement.ngo.name,
        status,
        appliedAt: app.createdAt,
      };
    });

    const appliedCount = applications.length;
    const inProgressCount = applications.filter(a => (a.status === 'ASSIGNED' || a.status === 'RESERVED') && a.problemStatement.status !== 'COMPLETED').length;
    const completedCount = applications.filter(a => a.status === 'COMPLETED' || (a.status === 'ASSIGNED' && a.problemStatement.status === 'COMPLETED')).length;

    // 2. Fetch unread messages for the repUserId
    const unreadMessagesCount = await this.prisma.message.count({
      where: {
        recipientId: userId,
        read: false,
      }
    });

    // 3. Generate recent activities based on actual events
    const activities: any[] = [];
    
    applications.slice(0, 3).forEach((app, index) => {
      activities.push({
        id: `act-app-${index}`,
        text: `You applied for a new problem statement`,
        target: app.problemStatement.title,
        time: app.createdAt.toISOString(),
        type: 'apply'
      });
    });

    const recentMessages = await this.prisma.message.findMany({
      where: { recipientId: userId },
      orderBy: { createdAt: 'desc' },
      take: 2
    });

    recentMessages.forEach((msg, index) => {
      activities.push({
        id: `act-msg-${index}`,
        text: `New message received`,
        target: msg.content,
        senderId: msg.senderId,
        time: msg.createdAt.toISOString(),
        type: 'message'
      });
    });

    // Sort combined activities
    activities.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());

    return {
      success: true,
      data: {
        college,
        metrics: {
          appliedCount,
          inProgressCount,
          completedCount,
          unreadMessagesCount,
        },
        appliedProblems: appliedProblems.slice(0, 5),
        activities: activities.slice(0, 5),
      }
    };
  }

  async updateProfile(userId: string, dto: any) {
    const college = await this.prisma.college.findUnique({
      where: { repUserId: userId },
    });

    if (!college) {
      throw new NotFoundException('College profile not found');
    }

    // Merge new extraFields into existing extraFields JSON
    const existingExtra = (college.extraFields as Record<string, any>) || {};
    const updatedExtra = {
      ...existingExtra,
      ...(dto.description !== undefined && { description: dto.description }),
      ...(dto.location !== undefined && { location: dto.location }),
      ...(dto.estYear !== undefined && { estYear: dto.estYear }),
      ...(dto.collegeType !== undefined && { collegeType: dto.collegeType }),
      ...(dto.registrationNumber !== undefined && { registrationNumber: dto.registrationNumber }),
      ...(dto.about1 !== undefined && { about1: dto.about1 }),
      ...(dto.about2 !== undefined && { about2: dto.about2 }),
      ...(dto.phone !== undefined && { phone: dto.phone }),
      ...(dto.email !== undefined && { email: dto.email }),
      ...(dto.website !== undefined && { website: dto.website }),
      ...(dto.address !== undefined && { address: dto.address }),
      ...(dto.pan !== undefined && { pan: dto.pan }),
      ...(dto.reg12A !== undefined && { reg12A: dto.reg12A }),
      ...(dto.reg80G !== undefined && { reg80G: dto.reg80G }),
      ...(dto.fcra !== undefined && { fcra: dto.fcra }),
      ...(dto.focusAreas !== undefined && { focusAreas: dto.focusAreas }),
      ...(dto.beneficiaries !== undefined && { beneficiaries: dto.beneficiaries }),
      ...(dto.logoUrl !== undefined && { logoUrl: dto.logoUrl }),
      ...(dto.coverUrl !== undefined && { coverUrl: dto.coverUrl }),
      ...(dto.facebook !== undefined && { facebook: dto.facebook }),
      ...(dto.instagram !== undefined && { instagram: dto.instagram }),
      ...(dto.linkedin !== undefined && { linkedin: dto.linkedin }),
      ...(dto.twitter !== undefined && { twitter: dto.twitter }),
      ...(dto.youtube !== undefined && { youtube: dto.youtube }),
      ...(dto.naacGrade !== undefined && { naacGrade: dto.naacGrade }),
      ...(dto.nirfRanking !== undefined && { nirfRanking: dto.nirfRanking }),
      ...(dto.repName !== undefined && { repName: dto.repName }),
      ...(dto.designation !== undefined && { designation: dto.designation }),
      ...(dto.mobileNumber !== undefined && { mobileNumber: dto.mobileNumber }),
      ...(dto.repEmail !== undefined && { repEmail: dto.repEmail }),
      ...(dto.officeAddress !== undefined && { officeAddress: dto.officeAddress }),
      ...(dto.city !== undefined && { city: dto.city }),
      ...(dto.state !== undefined && { state: dto.state }),
      ...(dto.pinCode !== undefined && { pinCode: dto.pinCode }),
      ...(dto.simultaneousCollab !== undefined && { simultaneousCollab: dto.simultaneousCollab }),
      ...(dto.interdisciplinaryCollab !== undefined && { interdisciplinaryCollab: dto.interdisciplinaryCollab }),
      ...(dto.departments !== undefined && { departments: dto.departments }),
    };

    const proposedData = {
      ...(dto.name !== undefined && { name: dto.name }),
      ...(dto.affiliatedUniversity !== undefined && {
        affiliatedUniversity: dto.affiliatedUniversity,
      }),
      extraFields: updatedExtra,
    };

    if (dto.logoUrl) {
      await this.prisma.user.update({
        where: { id: userId },
        data: { profileImage: dto.logoUrl },
      });
    }

    if (dto.departments && Array.isArray(dto.departments)) {
      await this.prisma.department.deleteMany({
        where: { collegeId: college.id },
      });
      if (dto.departments.length > 0) {
        await this.prisma.department.createMany({
          data: dto.departments.map((deptName: string) => ({
            name: deptName,
            collegeId: college.id,
          })),
        });
      }
    }

    // Auto-approve profile updates: Update directly
    const updatedCollege = await this.prisma.college.update({
      where: { id: college.id },
      data: proposedData,
    });

    await this.prisma.adminNotification.create({
      data: {
        type: 'COLLEGE_UPDATE',
        title: 'College Profile Updated',
        message: `${college.name} has updated their profile details.`,
        entityType: 'College',
        entityId: college.id,
      },
    });

    // Write to AuditLog
    await this.prisma.auditLog.create({
      data: {
        actorId: userId,
        action: 'Updated college profile details',
        entityType: 'College',
        entityId: college.id,
        metadata: {
          name: dto.name,
          affiliatedUniversity: dto.affiliatedUniversity,
        },
      },
    });

    // Clean up any existing pending updates for this College since it's auto-approved
    await this.prisma.pendingCollegeUpdate.deleteMany({
      where: { collegeId: college.id },
    });

    return {
      success: true,
      message: 'Your profile changes have been applied successfully.',
      data: updatedCollege,
    };
  }
}
