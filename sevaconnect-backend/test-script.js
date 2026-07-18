const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function run() {
  try {
    const admin = await prisma.user.findFirst({ where: { role: 'ADMIN' } });
    const ps = await prisma.problemStatement.findFirst({ where: { approvalStatus: 'PENDING' } });
    if (!ps) {
      console.log('No pending PS found to test with.');
      return;
    }

    const adminId = admin.id;
    const psId = ps.id;
    console.log('Admin ID:', adminId);
    console.log('PS ID:', psId);

    const psFull = await prisma.problemStatement.findUnique({
      where: { id: psId },
      include: { ngo: true }
    });
    console.log('Ngo repUserId:', psFull.ngo.repUserId);

    console.log('Attempting to create adminAuditLog...');
    await prisma.adminAuditLog.create({
      data: { 
        adminId: adminId, 
        action: 'APPROVE_PS', 
        entityType: 'ProblemStatement', 
        entityId: psId, 
        previousVal: null, 
        newVal: null, 
        note: undefined 
      }
    });
    console.log('AdminAuditLog created successfully.');
  } catch (e) {
    console.error('PRISMA ERROR:', e.message);
  } finally {
    await prisma.$disconnect();
  }
}
run();
