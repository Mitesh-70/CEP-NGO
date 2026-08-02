import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { ProblemStatementController } from './problem-statement.controller';
import { ProblemStatementService } from './problem-statement.service';

@Module({
  imports: [PrismaModule],
  controllers: [ProblemStatementController],
  providers: [ProblemStatementService],
  exports: [ProblemStatementService],
})
export class ProblemStatementModule {}
