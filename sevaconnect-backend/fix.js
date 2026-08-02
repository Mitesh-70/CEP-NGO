const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const openWithApps = await prisma.problemStatement.findMany({
    where: {
      status: 'OPEN',
      applications: {
        some: {
          status: {
            notIn: ['COMPLETED', 'WITHDRAWN']
          }
        }
      }
    }
  });

  for (const ps of openWithApps) {
    await prisma.problemStatement.update({
      where: { id: ps.id },
      data: { status: 'UNDER_REVIEW' }
    });
  }

  console.log('Updated ' + openWithApps.length + ' problem statements to UNDER_REVIEW.');
}

main().finally(() => prisma.$disconnect());
