import { Module } from '@nestjs/common';
import { NgoController } from './ngo.controller';
import { NgoService } from './ngo.service';
import { StorageService } from '../storage/storage.service';

@Module({
  controllers: [NgoController],
  providers: [NgoService, StorageService]
})
export class NgoModule {}
