import "dotenv/config";
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Deleting all applications...');
  await prisma.application.deleteMany();

  console.log('Resetting all problem statements to OPEN...');
  await prisma.problemStatement.updateMany({
    data: {
      status: 'OPEN',
    }
  });

  console.log('Done! All problem statements are now OPEN and have 0 applications.');
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
