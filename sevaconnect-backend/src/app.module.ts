import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { NgoModule } from './ngo/ngo.module';
import { CollegeModule } from './college/college.module';
import { ProblemStatementModule } from './problem-statement/problem-statement.module';
import { ApplicationModule } from './application/application.module';
import { AuthModule } from './auth/auth.module';
import { ChatModule } from './chat.module';
import { NotificationModule } from './notification/notification.module';
import { AuditLogModule } from './audit-log/audit-log.module';
import { PublicModule } from './public/public.module';
import { AdminModule } from './admin/admin.module';
import { EmailModule } from './email/email.module';
import { DocumentModule } from './document/document.module';
import { MonitoringModule } from './monitoring/monitoring.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    NgoModule,
    CollegeModule,
    ProblemStatementModule,
    ApplicationModule,
    AuthModule,
    ChatModule,
    NotificationModule,
    AuditLogModule,
    PublicModule,
    AdminModule,
    EmailModule,
    DocumentModule,
    MonitoringModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}