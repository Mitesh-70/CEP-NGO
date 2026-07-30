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
      description: dto.description,
      location: dto.location,
      estYear: dto.estYear,
      collegeType: dto.collegeType,
      registrationNumber: dto.registrationNumber,
      about1: dto.about1,
      about2: dto.about2,
      phone: dto.phone,
      email: dto.email,
      website: dto.website,
      address: dto.address,
      pan: dto.pan,
      reg12A: dto.reg12A,
      reg80G: dto.reg80G,
      fcra: dto.fcra,
      focusAreas: dto.focusAreas,
      beneficiaries: dto.beneficiaries,
      logoUrl: dto.logoUrl,
      coverUrl: dto.coverUrl,
      facebook: dto.facebook,
      instagram: dto.instagram,
      linkedin: dto.linkedin,
      twitter: dto.twitter,
      youtube: dto.youtube,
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
