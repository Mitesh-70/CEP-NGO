import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './strategies/jwt.strategy';
import { EncryptionService } from './encryption.service';

import { StorageModule } from '../storage/storage.module';

@Module({
  imports: [PassportModule, JwtModule.register({}), StorageModule],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, EncryptionService],
  exports: [AuthService, EncryptionService],
})
export class AuthModule {}