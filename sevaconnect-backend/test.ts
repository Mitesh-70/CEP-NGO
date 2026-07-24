import "dotenv/config";
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

async function main() {
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
  const prisma = new PrismaClient({ adapter });
  const ngos = await prisma.ngo.findMany();
  console.log('NGOs in DB:', ngos.map(n => ({ name: n.name, repUserId: n.repUserId })));
  const colleges = await prisma.college.findMany();
  console.log('Colleges in DB:', colleges.map(c => ({ name: c.name, repUserId: c.repUserId })));
}
main();
