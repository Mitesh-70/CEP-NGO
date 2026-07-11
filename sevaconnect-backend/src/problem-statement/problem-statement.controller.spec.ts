import { Test, TestingModule } from '@nestjs/testing';
import { ProblemStatementController } from './problem-statement.controller';

describe('ProblemStatementController', () => {
  let controller: ProblemStatementController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProblemStatementController],
    }).compile();

    controller = module.get<ProblemStatementController>(ProblemStatementController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
