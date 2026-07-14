import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CollegeService {
  constructor(private prisma: PrismaService) {}

  /** Public listing — no auth required */
  async getPublicList() {
    const colleges = await this.prisma.college.findMany({
      orderBy: { createdAt: 'desc' },
      include: { departments: true },
    });

    return colleges.map((college) => ({
      id: college.id,
      name: college.name,
      affiliatedUniversity: college.affiliatedUniversity,
      verificationStatus: college.verificationStatus,
      departments: college.departments.map((d) => d.name),
      createdAt: college.createdAt,
    }));
  }
}
