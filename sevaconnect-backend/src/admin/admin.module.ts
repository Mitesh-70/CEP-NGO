import { Module } from '@nestjs/common';
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';
import { AdminUsersService } from './admin-users.service';
import { AdminUsersController } from './admin-users.controller';
import { AuthModule } from '../auth/auth.module';
import { EmailModule } from '../email/email.module';
import { StorageModule } from '../storage/storage.module';

@Module({
  imports: [AuthModule, EmailModule, StorageModule],
  providers: [AdminService, AdminUsersService],
  controllers: [AdminController, AdminUsersController],
})
export class AdminModule {}
