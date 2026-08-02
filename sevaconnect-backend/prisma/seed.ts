import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import * as argon2 from 'argon2';
import 'dotenv/config';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const ngoPasswordHash = await argon2.hash('ngo123');
  const collegePasswordHash = await argon2.hash('college123');
  const adminPasswordHash = await argon2.hash('admin123');

  // 0. Seed Admin User
  await prisma.user.upsert({
    where: { email: 'admin@sevasaarthi.org' },
    update: {
      passwordHash: adminPasswordHash,
      status: 'ACTIVE',
    },
    create: {
      email: 'admin@sevasaarthi.org',
      passwordHash: adminPasswordHash,
      role: 'ADMIN',
      status: 'ACTIVE',
    },
  });

  // 1. Seed NGO User & Profile
  const ngoUser = await prisma.user.upsert({
    where: { email: 'ngo@sevasaarthi.org' },
    update: {
      passwordHash: ngoPasswordHash,
      status: 'ACTIVE',
    },
    create: {
      email: 'ngo@sevasaarthi.org',
      passwordHash: ngoPasswordHash,
      role: 'NGO_REP',
      status: 'ACTIVE',
    },
  });

  const ngo = await prisma.ngo.upsert({
    where: { repUserId: ngoUser.id },
    update: {
      name: 'Green Earth Foundation',
      registrationNumber: 'NGO-12345',
      domainCategory: 'Environment',
      approvalStatus: 'APPROVED',
      extraFields: {
        about: 'Working towards environmental sustainability and conservation of natural resources.',
        vision: 'A sustainable and greener tomorrow for every community.',
        mission: 'To empower communities through environmental education.',
        phone: '+91 98765 43210',
        website: 'https://greenfuture.org',
        address: '12, Green Street, Kothrud, Pune, Maharashtra',
      },
    },
    create: {
      repUserId: ngoUser.id,
      name: 'Green Earth Foundation',
      registrationNumber: 'NGO-12345',
      domainCategory: 'Environment',
      approvalStatus: 'APPROVED',
      extraFields: {
        about: 'Working towards environmental sustainability and conservation of natural resources.',
        vision: 'A sustainable and greener tomorrow for every community.',
        mission: 'To empower communities through environmental education.',
        phone: '+91 98765 43210',
        website: 'https://greenfuture.org',
        address: '12, Green Street, Kothrud, Pune, Maharashtra',
      },
    },
  });

  // 2. Seed College User & Profile
  const collegeUser = await prisma.user.upsert({
    where: { email: 'college@sevasaarthi.org' },
    update: {
      passwordHash: collegePasswordHash,
      status: 'ACTIVE',
    },
    create: {
      email: 'college@sevasaarthi.org',
      passwordHash: collegePasswordHash,
      role: 'COLLEGE_REP',
      status: 'ACTIVE',
    },
  });

  await prisma.college.upsert({
    where: { repUserId: collegeUser.id },
    update: {
      name: 'Symbiosis International University',
      affiliatedUniversity: 'Symbiosis International University',
      approvalStatus: 'APPROVED',
    },
    create: {
      repUserId: collegeUser.id,
      name: 'Symbiosis International University',
      affiliatedUniversity: 'Symbiosis International University',
      approvalStatus: 'APPROVED',
    },
  });

  // 3. Clear old related items to prevent constraint errors
  await prisma.auditLog.deleteMany({ where: { actorId: ngoUser.id } });
  await prisma.problemStatement.deleteMany({ where: { ngoId: ngo.id } });
  await prisma.galleryPost.deleteMany({ where: { ngoId: ngo.id } });
  await prisma.document.deleteMany({ where: { ngoId: ngo.id } });
  await prisma.message.deleteMany({ where: { recipientId: ngoUser.id } });

  // 4. Seed problem statements
  const ps1 = await prisma.problemStatement.create({
    data: {
      ngoId: ngo.id,
      title: 'Waste Management Awareness in Rural Areas',
      category: 'Environment',
      description: 'Designing and executing community drives to recycle plastic waste in Kothrud villages.',
      duration: '3 Months',
      studentsRequired: '10 - 15',
      facultyRequired: '1',
      location: 'Pune Rural',
      status: 'OPEN',
      approvalStatus: 'APPROVED',
    },
  });

  const ps2 = await prisma.problemStatement.create({
    data: {
      ngoId: ngo.id,
      title: 'Tree Plantation & Urban Afforestation Drive',
      category: 'Environment',
      description: 'Planting and monitoring survival rates of 500 indigenous trees near foothills.',
      duration: '4 Months',
      studentsRequired: '20 - 25',
      facultyRequired: '2',
      location: 'Pune Hills',
      status: 'OPEN',
      approvalStatus: 'APPROVED',
    },
  });

  // 5. Seed Gallery Posts
  await prisma.galleryPost.create({
    data: {
      ngoId: ngo.id,
      caption: 'Celebrating World Environment Day with local school kids!',
      images: ['https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=800&q=80'],
    },
  });

  // 6. Seed Documents
  await prisma.document.create({
    data: {
      ngoId: ngo.id,
      name: 'NGO_Registration_Certificate.pdf',
      fileUrl: 'https://example.com/ngo_reg.pdf',
      verificationStatus: 'ACTIVE',
    },
  });

  // 7. Seed AuditLogs (Activities)
  await prisma.auditLog.createMany({
    data: [
      {
        actorId: ngoUser.id,
        action: 'Waste Management Awareness in Rural Areas',
        entityType: 'ProblemStatement',
        entityId: ps1.id,
        metadata: {
          title: 'Waste Management Drive',
          description: 'New problem statement created',
        },
      },
      {
        actorId: ngoUser.id,
        action: 'Tree Plantation & Urban Afforestation Drive',
        entityType: 'ProblemStatement',
        entityId: ps2.id,
        metadata: {
          title: 'Tree Plantation Drive',
          description: 'New problem statement created',
        },
      },
      {
        actorId: ngoUser.id,
        action: 'Uploaded NGO Registration Certificate',
        entityType: 'Document',
        entityId: 'doc-1',
        metadata: {
          title: 'Document Uploaded',
          description: 'Uploaded NGO_Registration_Certificate.pdf',
        },
      },
      {
        actorId: ngoUser.id,
        action: 'Added Environment Day Photo',
        entityType: 'GalleryPost',
        entityId: 'gallery-1',
        metadata: {
          title: 'Gallery Post Added',
          description: 'Uploaded 1 new event image to gallery',
        },
      },
    ],
  });

  // 8. Seed Unread Messages (for top notification bar)
  await prisma.message.createMany({
    data: [
      {
        senderId: collegeUser.id,
        recipientId: ngoUser.id,
        content: 'Hi, please review our project proposal for waste management.',
        read: false,
        createdAt: new Date(Date.now() - 3600000), // 1 hour ago
      },
      {
        senderId: collegeUser.id,
        recipientId: ngoUser.id,
        content: 'Can we schedule a call tomorrow to discuss the collaboration?',
        read: false,
        createdAt: new Date(), // Just now
      },
    ],
  });

  // 9. Backfill existing NGOs -> APPROVED (for safety, though seed already creates them as APPROVED)
  await prisma.ngo.updateMany({
    where: { deletedAt: null },
    data: { approvalStatus: 'APPROVED' },
  });

  // 10. Backfill existing Colleges -> APPROVED
  await prisma.college.updateMany({
    where: { deletedAt: null },
    data: { approvalStatus: 'APPROVED' },
  });

  // 11. Backfill existing Problem Statements -> APPROVED
  await prisma.problemStatement.updateMany({
    where: { status: { in: ['OPEN', 'UNDER_REVIEW', 'ASSIGNED', 'COMPLETED'] } },
    data: { approvalStatus: 'APPROVED' },
  });

  console.log('Seed database completed successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
