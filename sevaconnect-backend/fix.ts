require('dotenv').config();
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  const pss = await prisma.problemStatement.findMany({
    where: { status: 'OPEN' },
    include: { applications: true }
  });
  
  let cleaned = 0;
  for (const ps of pss) {
    if (ps.applications.length > 0) {
      await prisma.application.deleteMany({
        where: { problemStatementId: ps.id }
      });
      cleaned++;
      console.log('Cleaned apps for PS: ' + ps.id);
    }
  }
  console.log(`Finished. Cleaned ${cleaned} problem statements.`);
}

main().finally(() => prisma.$disconnect());
