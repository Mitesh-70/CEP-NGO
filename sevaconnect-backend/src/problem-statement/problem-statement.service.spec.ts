import { Test, TestingModule } from '@nestjs/testing';
import { ProblemStatementService } from './problem-statement.service';

describe('ProblemStatementService', () => {
  let service: ProblemStatementService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ProblemStatementService],
    }).compile();

    service = module.get<ProblemStatementService>(ProblemStatementService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
