import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class NgoService {
  constructor(private prisma: PrismaService) {}

  /** Public listing — no auth required */
  async getPublicList() {
    const ngos = await this.prisma.ngo.findMany({
      where: { approvalStatus: 'APPROVED', deletedAt: null },
      orderBy: { createdAt: 'desc' },
    });

    return ngos.map((ngo) => {
      const extra = (ngo.extraFields as Record<string, any>) || {};
      return {
        id: ngo.id,
        name: ngo.name,
        registrationNumber: ngo.registrationNumber,
        category: ngo.domainCategory,
        location: extra.location || extra.address || 'India',
        about: extra.about1 || extra.about || extra.description || '',
        website: extra.website || '',
        phone: extra.phone || '',
        email: extra.email || '',
        logoUrl: extra.logoUrl || '',
        estYear: extra.estYear || '',
        ngoType: extra.ngoType || '',
        focusAreas: extra.focusAreas || [],
        beneficiaries: extra.beneficiaries || '',
        approvalStatus: ngo.approvalStatus,
        createdAt: ngo.createdAt,
      };
    });
  }

  /** Public gallery posts for a specific NGO */
  async getGalleryPosts(ngoId: string) {
    const posts = await this.prisma.galleryPost.findMany({
      where: { ngoId },
      orderBy: { createdAt: 'desc' },
    });
    return posts.map((p) => ({
      id: p.id,
      caption: p.caption,
      images: p.images || [],
      createdAt: p.createdAt,
    }));
  }

  async getDashboard(userId: string) {
    const ngo = await this.prisma.ngo.findUnique({
      where: { repUserId: userId },
    });

    if (!ngo) {
      throw new NotFoundException('NGO profile not found for this user');
    }

    // 1. Calculate profile completion percentage
    const profileCompletion = this.calculateProfileCompletion(ngo);

    // 2. Fetch stats counts
    const problemStatementsCount = await this.prisma.problemStatement.count({
      where: { ngoId: ngo.id },
    });

    const galleryPostsCount = await this.prisma.galleryPost.count({
      where: { ngoId: ngo.id },
    });

    const documentsCount = await this.prisma.document.count({
      where: { ngoId: ngo.id },
    });

    const unreadMessagesCount = await this.prisma.message.count({
      where: {
        recipientId: userId,
        read: false,
      },
    });

    // 3. Fetch recent activities from AuditLog
    const auditLogs = await this.prisma.auditLog.findMany({
      where: { actorId: userId },
      orderBy: { createdAt: 'desc' },
      take: 5,
    });

    // Map audit logs to recent activity format
    const recentActivity = auditLogs.map((log) => {
      let type: 'problem' | 'gallery' | 'document' | 'message' = 'problem';
      if (log.entityType.toLowerCase().includes('problem')) type = 'problem';
      else if (log.entityType.toLowerCase().includes('gallery')) type = 'gallery';
      else if (log.entityType.toLowerCase().includes('document')) type = 'document';
      else if (log.entityType.toLowerCase().includes('message')) type = 'message';

      const metadata = (log.metadata as Record<string, any>) || {};

      return {
        id: log.id,
        type,
        title: metadata.title || log.action,
        description: metadata.description || `${log.entityType} updated`,
        createdAt: log.createdAt.toISOString(),
      };
    });

    // 4. Fetch pending/unread messages in latest order
    const unreadMessages = await this.prisma.message.findMany({
      where: {
        recipientId: userId,
        read: false,
      },
      orderBy: { createdAt: 'desc' },
    });

    const pendingMessages = await Promise.all(
      unreadMessages.map(async (msg) => {
        const senderUser = await this.prisma.user.findUnique({
          where: { id: msg.senderId },
          include: { college: true, ngo: true },
        });
        return {
          id: msg.id,
          senderName: senderUser?.college?.name ?? senderUser?.ngo?.name ?? 'Representative',
          content: msg.content,
          createdAt: msg.createdAt.toISOString(),
        };
      }),
    );

    return {
      success: true,
      data: {
        ngo: {
          id: ngo.id,
          name: ngo.name,
          profileCompletion,
        },
        stats: {
          problemStatements: problemStatementsCount,
          galleryPosts: galleryPostsCount,
          documents: documentsCount,
          unreadMessages: unreadMessagesCount,
        },
        recentActivity,
        pendingMessages,
      },
    };
  }

  private calculateProfileCompletion(ngo: any): number {
    let score = 0;
    let total = 0;

    // Fields directly on the Ngo model
    const directFields = ['name', 'registrationNumber', 'domainCategory'];
    directFields.forEach((field) => {
      total++;
      if (ngo[field] && String(ngo[field]).trim() !== '') {
        score++;
      }
    });

    // Subfields stored inside the extraFields JSON
    const extra = (ngo.extraFields as Record<string, any>) || {};
    const extraFields = ['about', 'vision', 'mission', 'phone', 'website', 'address'];
    extraFields.forEach((field) => {
      total++;
      if (extra[field] && String(extra[field]).trim() !== '') {
        score++;
      }
    });

    return total > 0 ? Math.round((score / total) * 100) : 0;
  }

  async getProfile(userId: string) {
    const ngo = await this.prisma.ngo.findUnique({
      where: { repUserId: userId },
      include: { pendingUpdate: true },
    });

    if (!ngo) {
      throw new NotFoundException('NGO profile not found');
    }

    return {
      success: true,
      data: ngo,
    };
  }

  async updateProfile(userId: string, dto: any) {
    const ngo = await this.prisma.ngo.findUnique({
      where: { repUserId: userId },
    });

    if (!ngo) {
      throw new NotFoundException('NGO profile not found');
    }

    // Merge new extraFields into existing extraFields JSON
    const existingExtra = (ngo.extraFields as Record<string, any>) || {};
    const updatedExtra = {
      ...existingExtra,
      description: dto.description,
      location: dto.location,
      estYear: dto.estYear,
      ngoType: dto.ngoType,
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
    };

    const proposedData = {
      name: dto.name,
      registrationNumber: dto.registrationNumber,
      domainCategory: dto.domainCategory,
      extraFields: updatedExtra,
    };

    const pendingUpdate = await this.prisma.pendingNgoUpdate.upsert({
      where: { ngoId: ngo.id },
      create: {
        ngoId: ngo.id,
        proposedData,
        status: 'PENDING',
      },
      update: {
        proposedData,
        status: 'PENDING',
        reviewNote: null,
      },
    });

    await this.prisma.adminNotification.create({
      data: {
        type: 'NGO_UPDATE',
        title: 'NGO Profile Update Request',
        message: `${ngo.name} has submitted profile updates for review.`,
        entityType: 'PendingNgoUpdate',
        entityId: pendingUpdate.id,
      },
    });

    // Write to AuditLog
    await this.prisma.auditLog.create({
      data: {
        actorId: userId,
        action: 'Submitted profile details for review',
        entityType: 'Ngo',
        entityId: ngo.id,
        metadata: {
          name: dto.name,
          registrationNumber: dto.registrationNumber,
        },
      },
    });

    return {
      success: true,
      message: 'Your changes are pending admin approval.',
      data: pendingUpdate,
    };
  }

  async createGalleryPost(userId: string, caption: string, images: string[]) {
    const ngo = await this.prisma.ngo.findUnique({
      where: { repUserId: userId },
    });

    if (!ngo) {
      throw new NotFoundException('NGO profile not found');
    }

    const post = await this.prisma.galleryPost.create({
      data: {
        ngoId: ngo.id,
        caption,
        images,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        actorId: userId,
        action: 'Created new gallery post',
        entityType: 'GalleryPost',
        entityId: post.id,
        metadata: {
          title: caption.substring(0, 35),
        },
      },
    });

    return {
      success: true,
      data: post,
    };
  }
}
