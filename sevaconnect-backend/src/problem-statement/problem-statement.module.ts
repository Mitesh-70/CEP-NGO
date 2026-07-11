import { Module } from '@nestjs/common';
import { ProblemStatementController } from './problem-statement.controller';
import { ProblemStatementService } from './problem-statement.service';

@Module({
  controllers: [ProblemStatementController],
  providers: [ProblemStatementService]
})
export class ProblemStatementModule {}
