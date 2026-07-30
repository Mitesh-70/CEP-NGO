import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { StorageService } from '../storage/storage.service';

@Injectable()
export class NgoService {
  constructor(
    private prisma: PrismaService,
    private storageService: StorageService,
  ) {}

  /** Public listing — no auth required */
  async getPublicList() {
    const ngos = await this.prisma.ngo.findMany({
      where: { approvalStatus: 'APPROVED', deletedAt: null },
      include: { rep: true },
      orderBy: { createdAt: 'desc' },
    });

    return ngos.map((ngo) => {
      const extra = (ngo.extraFields as Record<string, any>) || {};
      const logoUrl = extra.logoUrl || ngo.rep?.profileImage || '';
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
        logoUrl: logoUrl,
        coverUrl: extra.coverUrl || '',
        estYear: extra.estYear || '',
        ngoType: extra.ngoType || '',
        focusAreas: extra.focusAreas || [],
        vision: extra.vision || '',
        mission: extra.mission || '',
        beneficiaries: extra.beneficiaries || '',
        facebook: extra.facebook || '',
        instagram: extra.instagram || '',
        linkedin: extra.linkedin || '',
        twitter: extra.twitter || '',
        youtube: extra.youtube || '',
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
      where: { 
        ngoId: ngo.id,
        deletedAt: null 
      },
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
          senderId: msg.senderId,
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
      include: { pendingUpdate: true, rep: true },
    });

    if (!ngo) {
      throw new NotFoundException('NGO profile not found');
    }

    const extra = (ngo.extraFields as Record<string, any>) || {};
    if (!extra.logoUrl && ngo.rep?.profileImage) {
      extra.logoUrl = ngo.rep.profileImage;
    }

    return {
      success: true,
      data: {
        ...ngo,
        extraFields: extra,
      },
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
      coverUrl: dto.coverUrl,
      vision: dto.vision,
      mission: dto.mission,
      facebook: dto.facebook,
      instagram: dto.instagram,
      linkedin: dto.linkedin,
      twitter: dto.twitter,
      youtube: dto.youtube,
    };

    if (dto.logoUrl) {
      await this.prisma.user.update({
        where: { id: userId },
        data: { profileImage: dto.logoUrl },
      });
    }

    const proposedData = {
      name: dto.name,
      registrationNumber: dto.registrationNumber,
      domainCategory: dto.domainCategory,
      extraFields: updatedExtra,
    };

    // Auto-approve profile updates: Update directly
    const updatedNgo = await this.prisma.ngo.update({
      where: { id: ngo.id },
      data: proposedData,
    });

    await this.prisma.adminNotification.create({
      data: {
        type: 'NGO_UPDATE',
        title: 'NGO Profile Updated',
        message: `${ngo.name} has updated their profile details.`,
        entityType: 'Ngo',
        entityId: ngo.id,
      },
    });

    // Write to AuditLog
    await this.prisma.auditLog.create({
      data: {
        actorId: userId,
        action: 'Updated profile details',
        entityType: 'Ngo',
        entityId: ngo.id,
        metadata: {
          name: dto.name,
          registrationNumber: dto.registrationNumber,
        },
      },
    });

    // Clean up any existing pending updates for this NGO since it's auto-approved
    await this.prisma.pendingNgoUpdate.deleteMany({
      where: { ngoId: ngo.id },
    });

    return {
      success: true,
      message: 'Your profile changes have been applied successfully.',
      data: updatedNgo,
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

  async updateGalleryPost(userId: string, postId: string, caption: string, images: string[]) {
    const ngo = await this.prisma.ngo.findUnique({
      where: { repUserId: userId },
    });

    if (!ngo) {
      throw new NotFoundException('NGO profile not found');
    }

    const existingPost = await this.prisma.galleryPost.findUnique({
      where: { id: postId },
    });

    if (!existingPost || existingPost.ngoId !== ngo.id) {
      throw new NotFoundException('Gallery post not found or unauthorized');
    }

    if (existingPost.images && existingPost.images.length > 0) {
      const deletedImages = existingPost.images.filter(img => !images.includes(img));
      for (const img of deletedImages) {
        await this.storageService.deleteImage(img).catch(err => {
          console.error('[NgoService] Failed to delete image during post update:', err);
        });
      }
    }

    const post = await this.prisma.galleryPost.update({
      where: { id: postId },
      data: {
        caption,
        images,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        actorId: userId,
        action: 'Updated gallery post',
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

  async deleteGalleryPost(userId: string, postId: string) {
    const ngo = await this.prisma.ngo.findUnique({
      where: { repUserId: userId },
    });

    if (!ngo) {
      throw new NotFoundException('NGO profile not found');
    }

    const post = await this.prisma.galleryPost.findUnique({
      where: { id: postId },
    });

    if (!post || post.ngoId !== ngo.id) {
      throw new NotFoundException('Gallery post not found or unauthorized');
    }

    if (post.images && post.images.length > 0) {
      for (const img of post.images) {
        await this.storageService.deleteImage(img).catch(err => {
          console.error('[NgoService] Failed to delete image during post deletion:', err);
        });
      }
    }

    await this.prisma.galleryPost.delete({
      where: { id: postId },
    });

    await this.prisma.auditLog.create({
      data: {
        actorId: userId,
        action: 'Deleted gallery post',
        entityType: 'GalleryPost',
        entityId: postId,
        metadata: {
          title: post.caption.substring(0, 35),
        },
      },
    });

    return { success: true, message: 'Gallery post deleted' };
  }
}
