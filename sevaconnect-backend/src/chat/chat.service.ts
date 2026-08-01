import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ChatService {
  constructor(private prisma: PrismaService) {}

  // ── 1. Fetch available chat partners (associations) ────────────────────
  async getPartners(userId: string, role: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    const partners: any[] = [];

    // Fetch all colleges
    const colleges = await this.prisma.college.findMany({
      include: { rep: true },
    });
    
    colleges.forEach((c) => {
      if (c.repUserId !== userId) {
        const extra = c.extraFields as any;
        partners.push({
          id: c.repUserId,
          name: c.name,
          role: 'COLLEGE',
          category: c.affiliatedUniversity,
          about: `Affiliated with ${c.affiliatedUniversity}`,
          email: c.rep.email,
          phone: extra?.phone ?? 'N/A',
          logoUrl: extra?.logoUrl ?? c.rep.profileImage ?? null,
        });
      }
    });

    // Fetch all NGOs
    const ngos = await this.prisma.ngo.findMany({
      include: { rep: true },
    });

    ngos.forEach((n) => {
      if (n.repUserId !== userId) {
        const extra = n.extraFields as any;
        partners.push({
          id: n.repUserId,
          name: n.name,
          role: 'NGO',
          category: n.domainCategory,
          about: extra?.about ?? extra?.description ?? 'No description available.',
          email: extra?.email ?? n.rep.email ?? '',
          phone: extra?.phone ?? 'N/A',
          logoUrl: extra?.logoUrl ?? n.rep.profileImage ?? null,
        });
      }
    });

    return partners;
  }

  // ── 2. Fetch conversations (chat list) ──────────────────────────────────
  async getConversations(userId: string) {
    const messages = await this.prisma.message.findMany({
      where: {
        OR: [{ senderId: userId }, { recipientId: userId }],
      },
      orderBy: { createdAt: 'desc' },
    });

    const partnerIds = new Set<string>();
    const conversationsList: any[] = [];

    for (const msg of messages) {
      const partnerId = msg.senderId === userId ? msg.recipientId : msg.senderId;
      if (partnerIds.has(partnerId)) continue;
      partnerIds.add(partnerId);

      const partnerUser = await this.prisma.user.findUnique({
        where: { id: partnerId },
        include: { college: true, ngo: true },
      });

      const name = partnerUser?.college?.name ?? partnerUser?.ngo?.name ?? 'Representative';
      const role = partnerUser?.role === 'NGO_REP' ? 'NGO' : 'COLLEGE';

      const unreadCount = await this.prisma.message.count({
        where: {
          senderId: partnerId,
          recipientId: userId,
          read: false,
        },
      });

      let about = '';
      let email = partnerUser?.email ?? '';
      let phone = '';
      let logoUrl: string | null = partnerUser?.profileImage ?? null;

      if (partnerUser?.ngo) {
        const extra = partnerUser.ngo.extraFields as any;
        about = extra?.about ?? extra?.description ?? 'No description available.';
        phone = extra?.phone ?? 'N/A';
        if (extra?.email) {
          email = extra.email;
        }
        if (extra?.logoUrl) {
          logoUrl = extra.logoUrl;
        }
      } else if (partnerUser?.college) {
        const extra = partnerUser.college.extraFields as any;
        about = `Affiliated with ${partnerUser.college.affiliatedUniversity}`;
        phone = extra?.phone ?? 'N/A';
        if (extra?.logoUrl) {
          logoUrl = extra.logoUrl;
        }
      }

      conversationsList.push({
        id: partnerId,
        name,
        role,
        lastMessage: msg.content,
        time: msg.createdAt.toISOString(),
        unreadCount,
        about,
        email,
        phone,
        logoUrl,
      });
    }

    return conversationsList;
  }

  // ── 3. Fetch messages with a partner & mark as read ─────────────────────
  async getMessages(userId: string, partnerId: string) {
    // Mark messages from partner to user as read
    await this.prisma.message.updateMany({
      where: {
        senderId: partnerId,
        recipientId: userId,
        read: false,
      },
      data: { read: true },
    });

    return this.prisma.message.findMany({
      where: {
        OR: [
          { senderId: userId, recipientId: partnerId },
          { senderId: partnerId, recipientId: userId },
        ],
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  // ── 4. Send message ─────────────────────────────────────────────────────
  async sendMessage(
    senderId: string, 
    recipientId: string, 
    content: string, 
    attachmentUrl?: string,
    attachmentName?: string,
    attachmentSize?: number,
    attachmentType?: string
  ) {
    const senderUser = await this.prisma.user.findUnique({
      where: { id: senderId },
      include: { college: true, ngo: true },
    });

    const senderName = senderUser?.college?.name ?? senderUser?.ngo?.name ?? 'Representative';

    // Intercept Application logic
    if (senderUser?.role === 'COLLEGE_REP' && senderUser.college) {
      const match = content.match(/Problem Statement:\s*([^\n]+)/);
      if (match && match[1]) {
        const title = match[1].trim();
        const ngo = await this.prisma.ngo.findUnique({ where: { repUserId: recipientId } });
        if (ngo) {
          const ps = await this.prisma.problemStatement.findFirst({
            where: { title, ngoId: ngo.id }
          });
          if (ps) {
            const existing = await this.prisma.application.findFirst({
              where: {
                collegeId: senderUser.college.id,
                problemStatementId: ps.id,
                status: { notIn: ['COMPLETED', 'WITHDRAWN'] }
              }
            });
            if (!existing) {
              await this.prisma.application.create({
                data: {
                  collegeId: senderUser.college.id,
                  problemStatementId: ps.id,
                  status: 'REQUESTED'
                }
              });

              if (ps.status === 'OPEN') {
                await this.prisma.problemStatement.update({
                  where: { id: ps.id },
                  data: { status: 'UNDER_REVIEW' }
                });
              }
            }
          }
        }
      }
    }

    const message = await this.prisma.message.create({
      data: {
        senderId,
        recipientId,
        content,
        attachmentUrl,
        attachmentName,
        attachmentSize,
        attachmentType,
      },
    });

    // Create a notification for the recipient
    await this.prisma.notification.create({
      data: {
        userId: recipientId,
        type: 'MESSAGE',
        title: 'New Message',
        message: `You received a new message from ${senderName}`,
        read: false,
      },
    });

    return message;
  }
}
