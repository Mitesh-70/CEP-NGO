import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProblemStatementService {
  constructor(private prisma: PrismaService) {}

  // ── 1. Create a new problem statement (NGO only) ─────────────────────────
  async create(userId: string, dto: {
    title: string;
    category: string;
    description: string;
    duration: string;
    studentsRequired: string;
    facultyRequired?: string;
    location: string;
    extraFields?: any;
  }) {
    const ngo = await this.prisma.ngo.findUnique({ where: { repUserId: userId } });
    if (!ngo) throw new NotFoundException('NGO profile not found');

    let displayId = Math.floor(100 + Math.random() * 900).toString();
    while (await this.prisma.problemStatement.findUnique({ where: { displayId } })) {
      displayId = Math.floor(100 + Math.random() * 900).toString();
    }

    const ps = await this.prisma.problemStatement.create({
      data: {
        ngoId: ngo.id,
        displayId,
        title: dto.title,
        category: dto.category,
        description: dto.description,
        duration: dto.duration,
        studentsRequired: dto.studentsRequired,
        facultyRequired: dto.facultyRequired ?? '1',
        location: dto.location,
        status: 'OPEN',
        extraFields: dto.extraFields || {},
      },
    });

    // Audit log entry
    await this.prisma.auditLog.create({
      data: {
        actorId: userId,
        action: dto.title,
        entityType: 'ProblemStatement',
        entityId: ps.id,
        metadata: {
          title: 'Problem Statement Created',
          description: `New problem statement "${dto.title}" posted for review`,
        },
      },
    });

    await this.prisma.adminNotification.create({
      data: {
        type: 'PS_SUBMITTED',
        title: 'New Problem Statement Submitted',
        message: `A new problem statement "${ps.title}" is awaiting approval.`,
        entityType: 'ProblemStatement',
        entityId: ps.id,
      },
    });

    return this.formatPs(ps, ngo.name);
  }

  // ── 2. List NGO's own problem statements ─────────────────────────────────
  async getMyProblemStatements(userId: string) {
    const ngo = await this.prisma.ngo.findUnique({ where: { repUserId: userId } });
    if (!ngo) throw new NotFoundException('NGO profile not found');

    const list = await this.prisma.problemStatement.findMany({
      where: { ngoId: ngo.id, deletedAt: null },
      include: { applications: true, pendingUpdate: true },
      orderBy: { createdAt: 'desc' },
    });

    return list.map((ps) => this.formatPs(ps, ngo.name));
  }

  // ── 3. List all problem statements visible to colleges (OPEN + UNDER_REVIEW) ──
  async getAllForCollege(isAuthenticated = true) {
    const list = await this.prisma.problemStatement.findMany({
      where: {
        status: { in: ['OPEN', 'UNDER_REVIEW', 'ASSIGNED'] },
        approvalStatus: 'APPROVED',
        deletedAt: null,
      },
      include: {
        ngo: true,
        applications: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return list.map((ps) => this.formatPs(ps, isAuthenticated ? ps.ngo.name : 'Log in to view NGO details'));
  }

  // ── 4. Reopen an ASSIGNED problem statement ──────────────────────────────
  async reopen(psId: string, userId: string) {
    const ngo = await this.prisma.ngo.findUnique({ where: { repUserId: userId } });
    if (!ngo) throw new NotFoundException('NGO profile not found');

    const ps = await this.prisma.problemStatement.findUnique({ where: { id: psId } });
    if (!ps) throw new NotFoundException('Problem statement not found');
    if (ps.ngoId !== ngo.id) throw new ForbiddenException('Not your problem statement');

    const updated = await this.prisma.problemStatement.update({
      where: { id: psId },
      data: { status: 'OPEN' },
      include: { applications: true },
    });

    await this.prisma.auditLog.create({
      data: {
        actorId: userId,
        action: `Reopened: ${ps.title}`,
        entityType: 'ProblemStatement',
        entityId: ps.id,
        metadata: {
          title: 'Problem Statement Reopened',
          description: `"${ps.title}" was reopened`,
        },
      },
    });

    return this.formatPs(updated, ngo.name);
  }

  // ── 4b. Update problem statement details ─────────────────────────────────
  async update(psId: string, userId: string, dto: {
    title?: string;
    category?: string;
    description?: string;
    duration?: string;
    studentsRequired?: string;
    facultyRequired?: string;
    location?: string;
    status?: string;
    extraFields?: any;
  }) {
    const ngo = await this.prisma.ngo.findUnique({ where: { repUserId: userId } });
    if (!ngo) throw new NotFoundException('NGO profile not found');

    const ps = await this.prisma.problemStatement.findUnique({ where: { id: psId } });
    if (!ps) throw new NotFoundException('Problem statement not found');
    if (ps.ngoId !== ngo.id) throw new ForbiddenException('Not your problem statement');

    const proposedData = {
        title: dto.title,
        category: dto.category,
        description: dto.description,
        duration: dto.duration,
        studentsRequired: dto.studentsRequired,
        facultyRequired: dto.facultyRequired,
        location: dto.location,
        status: dto.status,
        extraFields: dto.extraFields,
    };

    const pendingUpdate = await this.prisma.pendingProblemStatementUpdate.upsert({
      where: { problemStatementId: ps.id },
      create: {
        problemStatementId: ps.id,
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
        type: 'PS_UPDATE',
        title: 'Problem Statement Update Request',
        message: `An update for "${ps.title}" is awaiting approval.`,
        entityType: 'PendingProblemStatementUpdate',
        entityId: pendingUpdate.id,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        actorId: userId,
        action: `Update submitted: ${dto.title ?? ps.title}`,
        entityType: 'ProblemStatement',
        entityId: ps.id,
        metadata: {
          title: 'Problem Statement Update Pending',
          description: `An update for "${dto.title ?? ps.title}" was submitted for review`,
        },
      },
    });

    return {
      success: true,
      message: 'Your changes are pending admin approval.',
      data: pendingUpdate,
    };
  }

  // ── 5. Delete a problem statement ────────────────────────────────────────
  async delete(psId: string, userId: string) {
    const ngo = await this.prisma.ngo.findUnique({ where: { repUserId: userId } });
    if (!ngo) throw new NotFoundException('NGO profile not found');

    const ps = await this.prisma.problemStatement.findUnique({ where: { id: psId } });
    if (!ps) throw new NotFoundException('Problem statement not found');
    if (ps.ngoId !== ngo.id) throw new ForbiddenException('Not your problem statement');

    await this.prisma.problemStatement.update({ 
      where: { id: psId },
      data: { deletedAt: new Date(), deletedBy: userId }
    });

    return { success: true, message: 'Problem statement deleted' };
  }

  // ── Helper: format a PS row into a consistent API shape ──────────────────
  private formatPs(ps: any, ngoName: string) {
    return {
      id: ps.id,
      displayId: ps.displayId,
      title: ps.title,
      category: ps.category,
      description: ps.description,
      duration: ps.duration,
      studentsRequired: ps.studentsRequired,
      facultyRequired: ps.facultyRequired,
      location: ps.location,
      status: ps.status,                                // OPEN | UNDER_REVIEW | ASSIGNED | COMPLETED
      approvalStatus: ps.approvalStatus,
      pendingUpdate: ps.pendingUpdate || null,
      datePosted: ps.createdAt?.toISOString?.() ?? ps.createdAt,
      applicationsCount: ps.applications?.length ?? 0,
      ngo: ngoName,
      ngoRepUserId: ps.ngo?.repUserId,
      extraFields: ps.extraFields || {},
    };
  }
}
