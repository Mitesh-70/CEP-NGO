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
import { ChatGateway } from './chat/chat.gateway';
import { NotificationModule } from './notification/notification.module';
import { AuditLogModule } from './audit-log/audit-log.module';
import { PublicModule } from './public/public.module';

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
  ],
  controllers: [AppController],
  providers: [AppService, ChatGateway],
})
export class AppModule {}