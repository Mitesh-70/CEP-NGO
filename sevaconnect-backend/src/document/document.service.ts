import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { StorageService } from '../storage/storage.service';

@Injectable()
export class DocumentService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {}

  async uploadDocument(file: Express.Multer.File, user: any) {
    if (!file) throw new BadRequestException('No file provided');

    let entityType = '';
    let entityId = '';
    let entityName = '';

    if (user.role === 'NGO_REP') {
      const dbUser = await this.prisma.user.findUnique({ where: { id: user.userId }, include: { ngo: true } });
      if (!dbUser || !dbUser.ngo?.id) throw new BadRequestException('NGO not found for user');
      entityType = 'ngo';
      entityId = dbUser.ngo.id;
      entityName = dbUser.ngo.name || 'Unknown NGO';
    } else if (user.role === 'COLLEGE_REP') {
      const dbUser = await this.prisma.user.findUnique({ where: { id: user.userId }, include: { college: true } });
      if (!dbUser || !dbUser.college?.id) throw new BadRequestException('College not found for user');
      entityType = 'college';
      entityId = dbUser.college.id;
      entityName = dbUser.college.name || 'Unknown College';
    } else {
      throw new BadRequestException('User is not authorized to upload documents');
    }

    const safeEntityName = entityName.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
    const safeFileName = file.originalname.replace(/[^a-zA-Z0-9.\-]/g, '_');
    const key = `documents/${safeEntityName}/${Date.now()}_${safeFileName}`;

    await this.storage.uploadDocument(file.buffer, key, file.mimetype);

    const document = await this.prisma.document.create({
      data: {
        name: file.originalname,
        fileUrl: key,
        verificationStatus: 'PENDING_VERIFICATION',
        ngoId: entityType === 'ngo' ? entityId : null,
        collegeId: entityType === 'college' ? entityId : null,
      },
    });

    const admins = await this.prisma.user.findMany({ where: { role: 'ADMIN' } });
    for (const admin of admins) {
      await this.prisma.notification.create({
        data: {
          userId: admin.id,
          type: 'SYSTEM_ALERT',
          title: 'New Document Upload',
          message: `New document "${file.originalname}" uploaded by ${entityName} for verification.`,
        }
      });
    }

    return document;
  }

  async getMyDocuments(user: any) {
    if (user.role === 'NGO_REP') {
      const dbUser = await this.prisma.user.findUnique({ where: { id: user.userId }, include: { ngo: true } });
      if (!dbUser?.ngo?.id) return [];
      return this.prisma.document.findMany({
        where: { ngoId: dbUser.ngo.id },
        orderBy: { createdAt: 'desc' },
      });
    } else if (user.role === 'COLLEGE_REP') {
      const dbUser = await this.prisma.user.findUnique({ where: { id: user.userId }, include: { college: true } });
      if (!dbUser?.college?.id) return [];
      return this.prisma.document.findMany({
        where: { collegeId: dbUser.college.id },
        orderBy: { createdAt: 'desc' },
      });
    }
    return [];
  }

  async getDocumentViewUrl(id: string, user: any, download = false) {
    const document = await this.prisma.document.findUnique({ where: { id } });
    if (!document) throw new BadRequestException('Document not found');
    
    // Only allow admin, or the owner of the document to view it
    if (user.role !== 'ADMIN') {
      const dbUser = await this.prisma.user.findUnique({ where: { id: user.userId }, include: { ngo: true, college: true } });
      if (user.role === 'NGO_REP' && document.ngoId !== dbUser?.ngo?.id) throw new BadRequestException('Unauthorized');
      if (user.role === 'COLLEGE_REP' && document.collegeId !== dbUser?.college?.id) throw new BadRequestException('Unauthorized');
    }

    const url = await this.storage.getSignedDocumentUrl(document.fileUrl, 300, download, document.name);
    return { url };
  }
}
