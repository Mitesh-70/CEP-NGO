import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { PrismaService } from '../prisma/prisma.service';

@ApiTags('public')
@Controller('public/stats')
export class StatsController {
  constructor(private prisma: PrismaService) {}

  @Get()
  @ApiOperation({ summary: 'Get global public platform statistics' })
  async getStats() {
    const [ngosCount, collegesCount, problems] = await Promise.all([
      this.prisma.ngo.count({ where: { approvalStatus: 'APPROVED' } }),
      this.prisma.college.count({ where: { approvalStatus: 'APPROVED' } }),
      this.prisma.problemStatement.findMany({ 
        where: { status: { in: ['OPEN', 'UNDER_REVIEW', 'ASSIGNED'] }, deletedAt: null },
        select: { studentsRequired: true } 
      }),
    ]);

    const problemStatementsCount = problems.length;
    let studentsImpactedCount = 0;

    for (const p of problems) {
      const match = p.studentsRequired?.toString().match(/\d+/);
      const num = match ? parseInt(match[0], 10) : 5;
      studentsImpactedCount += num;
    }

    return {
      success: true,
      data: {
        problemStatementsCount,
        ngosCount,
        collegesCount,
        studentsImpactedCount,
      },
    };
  }
}
