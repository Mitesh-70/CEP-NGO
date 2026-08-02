import "dotenv/config";
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  const problemStatements = await prisma.problemStatement.findMany({
    where: { displayId: null }
  });

  for (const ps of problemStatements) {
    let displayId = Math.floor(100 + Math.random() * 900).toString();
    while (await prisma.problemStatement.findUnique({ where: { displayId } })) {
      displayId = Math.floor(100 + Math.random() * 900).toString();
    }
    await prisma.problemStatement.update({
      where: { id: ps.id },
      data: { displayId }
    });
    console.log(`Updated problem statement ${ps.id} with displayId ${displayId}`);
  }
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
