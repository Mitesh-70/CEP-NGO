import { Module } from '@nestjs/common';
import { ContactController } from './contact.controller';
import { StatsController } from './stats.controller';

@Module({
  controllers: [ContactController, StatsController]
})
export class PublicModule {}
