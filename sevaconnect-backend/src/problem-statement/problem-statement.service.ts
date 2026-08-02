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
  async getAllForCollege(isAuthenticated = true, userId?: string) {
    const whereClause: any = {
      approvalStatus: 'APPROVED',
      deletedAt: null,
    };

    if (isAuthenticated && userId) {
      whereClause.OR = [
        { status: { in: ['OPEN', 'UNDER_REVIEW', 'ASSIGNED'] } },
        { 
          status: 'COMPLETED', 
          applications: { some: { college: { repUserId: userId } } } 
        }
      ];
    } else {
      whereClause.status = { in: ['OPEN', 'UNDER_REVIEW', 'ASSIGNED'] };
    }

    const list = await this.prisma.problemStatement.findMany({
      where: whereClause,
      include: {
        ngo: true,
        applications: {
          include: { college: true }
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return list.map((ps) => this.formatPs(ps, isAuthenticated ? ps.ngo.name : 'Log in to view NGO details', userId));
  }

  // ── 4. Assign a problem statement directly ───────────────────────────────
  async assign(psId: string, userId: string) {
    const ngo = await this.prisma.ngo.findUnique({ where: { repUserId: userId } });
    if (!ngo) throw new NotFoundException('NGO profile not found');

    const ps = await this.prisma.problemStatement.findUnique({ where: { id: psId } });
    if (!ps) throw new NotFoundException('Problem statement not found');
    if (ps.ngoId !== ngo.id) throw new ForbiddenException('Not your problem statement');

    const updated = await this.prisma.problemStatement.update({
      where: { id: psId },
      data: { status: 'ASSIGNED' },
      include: { applications: true },
    });

    await this.prisma.auditLog.create({
      data: {
        actorId: userId,
        action: `Assigned: ${ps.title}`,
        entityType: 'ProblemStatement',
        entityId: ps.id,
        metadata: {
          title: 'Problem Statement Assigned',
          description: `"${ps.title}" was marked as assigned manually`,
        },
      },
    });

    return this.formatPs(updated, ngo.name);
  }

  // ── 4a. Reopen an ASSIGNED problem statement ──────────────────────────────
  async reopen(psId: string, userId: string) {
    const ngo = await this.prisma.ngo.findUnique({ where: { repUserId: userId } });
    if (!ngo) throw new NotFoundException('NGO profile not found');

    const ps = await this.prisma.problemStatement.findUnique({ where: { id: psId } });
    if (!ps) throw new NotFoundException('Problem statement not found');
    if (ps.ngoId !== ngo.id) throw new ForbiddenException('Not your problem statement');

    const [_, updated] = await this.prisma.$transaction([
      this.prisma.application.deleteMany({
        where: { 
          problemStatementId: psId,
          status: { not: 'COMPLETED' }
        },
      }),
      this.prisma.problemStatement.update({
        where: { id: psId },
        data: { status: 'OPEN' },
        include: { applications: true },
      })
    ]);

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

  // ── 4a. Get applications for a problem statement ─────────────────────────
  async getApplications(psId: string, userId: string) {
    const ngo = await this.prisma.ngo.findUnique({ where: { repUserId: userId } });
    if (!ngo) throw new NotFoundException('NGO profile not found');

    const ps = await this.prisma.problemStatement.findUnique({ where: { id: psId } });
    if (!ps) throw new NotFoundException('Problem statement not found');
    if (ps.ngoId !== ngo.id) throw new ForbiddenException('Not your problem statement');

    const applications = await this.prisma.application.findMany({
      where: { problemStatementId: psId },
      include: {
        college: {
          include: { rep: true },
        },
      },
      orderBy: { createdAt: 'desc' }
    });

    // For each application, find the initial message
    const result = await Promise.all(
      applications.map(async (app) => {
        const initialMessage = await this.prisma.message.findFirst({
          where: {
            senderId: app.college.repUserId,
            recipientId: userId,
            content: { contains: `Problem Statement: ${ps.title}` },
          },
          orderBy: { createdAt: 'desc' },
        });

        return {
          id: app.id,
          status: app.status,
          createdAt: app.createdAt,
          college: {
            id: app.college.id,
            name: app.college.name,
            logoUrl: app.college.extraFields && (app.college.extraFields as any).logoUrl ? (app.college.extraFields as any).logoUrl : null,
            email: app.college.rep.email,
            phone: (app.college.extraFields as any)?.phone || 'N/A',
          },
          initialMessage: initialMessage?.content || null,
        };
      })
    );

    return result;
  }

  // ── 4b. Approve an application ───────────────────────────────────────────
  async approveApplication(psId: string, appId: string, userId: string) {
    const ngo = await this.prisma.ngo.findUnique({ 
      where: { repUserId: userId },
      include: { rep: true }
    });
    if (!ngo) throw new NotFoundException('NGO profile not found');

    const ps = await this.prisma.problemStatement.findUnique({ where: { id: psId } });
    if (!ps) throw new NotFoundException('Problem statement not found');
    if (ps.ngoId !== ngo.id) throw new ForbiddenException('Not your problem statement');

    const app = await this.prisma.application.findUnique({
      where: { id: appId },
      include: { college: { include: { rep: true } } },
    });
    if (!app) throw new NotFoundException('Application not found');
    if (app.problemStatementId !== ps.id) throw new ForbiddenException('Application does not match this problem statement');

    // Update application and problem statement status
    await this.prisma.$transaction([
      this.prisma.application.update({
        where: { id: app.id },
        data: { status: 'ASSIGNED' },
      }),
      this.prisma.problemStatement.update({
        where: { id: ps.id },
        data: { status: 'ASSIGNED' },
      }),
    ]);

    // Send the approval message
    const ngoName = ngo.name;
    const ngoEmail = ngo.rep.email;
    const contactNumber = (ngo.extraFields as any)?.phone || 'Not provided';
    const content = `Dear ${app.college.name}\n\nGreetings from ${ngoName}!\n\nWe are pleased to inform you that your application for the problem statement "${ps.title}" has been approved. This chat is now available for all project-related communication.\n\nThank you.\n\nBest regards,\n\n${ngoName}\nEmail: ${ngoEmail}\nPhone: ${contactNumber}`;

    await this.prisma.message.create({
      data: {
        senderId: userId,
        recipientId: app.college.repUserId,
        content,
      },
    });

    await this.prisma.notification.create({
      data: {
        userId: app.college.repUserId,
        type: 'MESSAGE',
        title: 'Application Approved',
        message: `Your application for "${ps.title}" has been approved by ${ngo.name}.`,
        read: false,
      },
    });

    return { success: true, message: 'Application approved successfully' };
  }

  // ── 4c. Update problem statement details ─────────────────────────────────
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
        status: dto.status as any,
        extraFields: dto.extraFields,
    };

    if (ps.approvalStatus === 'APPROVED') {
      const updated = await this.prisma.problemStatement.update({
        where: { id: ps.id },
        data: proposedData,
      });

      await this.prisma.adminNotification.create({
        data: {
          type: 'PS_UPDATE',
          title: 'Problem Statement Updated',
          message: `The problem statement "${ps.title}" was updated by ${ngo.name}.`,
          entityType: 'ProblemStatement',
          entityId: ps.id,
        },
      });

      await this.prisma.auditLog.create({
        data: {
          actorId: userId,
          action: `Update submitted and applied directly: ${dto.title ?? ps.title}`,
          entityType: 'ProblemStatement',
          entityId: ps.id,
        },
      });

      // Clear any pending update since changes were applied
      await this.prisma.pendingProblemStatementUpdate.deleteMany({
        where: { problemStatementId: ps.id },
      });

      return {
        success: true,
        message: 'Problem statement updated successfully.',
        data: updated,
      };
    }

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

  // ── 4.5. Mark an ASSIGNED problem statement as COMPLETED ─────────────────
  async complete(psId: string, userId: string) {
    const ngo = await this.prisma.ngo.findUnique({ where: { repUserId: userId } });
    if (!ngo) throw new NotFoundException('NGO profile not found');

    const ps = await this.prisma.problemStatement.findUnique({ where: { id: psId } });
    if (!ps) throw new NotFoundException('Problem statement not found');
    if (ps.ngoId !== ngo.id) throw new ForbiddenException('Not your problem statement');
    if (ps.status !== 'ASSIGNED') throw new ForbiddenException('Only assigned problem statements can be marked as completed');

    const [_, __, updated] = await this.prisma.$transaction([
      this.prisma.application.deleteMany({
        where: { 
          problemStatementId: psId,
          status: { not: 'ASSIGNED' }
        },
      }),
      this.prisma.application.updateMany({
        where: {
          problemStatementId: psId,
          status: 'ASSIGNED'
        },
        data: { status: 'COMPLETED' }
      }),
      this.prisma.problemStatement.update({
        where: { id: psId },
        data: { status: 'COMPLETED' },
        include: { applications: true },
      })
    ]);

    await this.prisma.auditLog.create({
      data: {
        actorId: userId,
        action: `Completed: ${ps.title}`,
        entityType: 'ProblemStatement',
        entityId: ps.id,
        metadata: {
          previousStatus: ps.status,
          newStatus: 'COMPLETED',
        },
      },
    });

    return this.formatPs(updated, ngo.name);
  }

  // ── Helper: format a PS row into a consistent API shape ──────────────────
  private formatPs(ps: any, ngoName: string, requestUserId?: string) {
    let myApplications: any[] = [];
    if (requestUserId && ps.applications) {
      myApplications = ps.applications
        .filter((app: any) => app.college?.repUserId === requestUserId)
        .map((app: any) => ({
           id: app.id,
           status: app.status,
           createdAt: app.createdAt
        }))
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    let myApplicationStatus = null;
    if (myApplications.length > 0) {
      const activeApp = myApplications.find((a: any) => a.status !== 'COMPLETED' && a.status !== 'WITHDRAWN');
      myApplicationStatus = activeApp ? activeApp.status : myApplications[0].status;
    }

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
      myApplicationStatus,
      myApplications,
      extraFields: ps.extraFields || {},
    };
  }
}
