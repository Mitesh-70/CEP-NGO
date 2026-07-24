import "dotenv/config";
import { PrismaService } from './src/prisma/prisma.service';
import { EncryptionService } from './src/auth/encryption.service';

const prisma = new PrismaService();
const enc = new EncryptionService();

async function main() {
  await prisma.onModuleInit();
  const pending = await prisma.pendingCollegeRegistration.findFirst({
    where: { submittedEmail: 'bharleagneya1359@gmail.com' },
    orderBy: { createdAt: 'desc' }
  });
  
  if (pending && pending.encryptedTempPassword) {
    const pwd = enc.decryptPassword(pending.encryptedTempPassword);
    console.log(`Password for ${pending.submittedEmail}: ${pwd}`);
  } else {
    console.log("Not found or no encrypted password");
  }
}

main().catch(console.error).finally(() => prisma.onModuleDestroy());
