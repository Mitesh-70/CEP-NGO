import { Injectable, NotFoundException } from '@nestjs/common';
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

    return colleges.map((college) => {
      const extra = (college.extraFields as Record<string, any>) || {};
      return {
        id: college.id,
        name: college.name,
        affiliatedUniversity: college.affiliatedUniversity,
        verificationStatus: college.verificationStatus,
        departments: college.departments.map((d) => d.name),
        location: extra.location || extra.address || 'India',
        about: extra.about1 || extra.about || extra.description || '',
        website: extra.website || '',
        phone: extra.phone || '',
        email: extra.email || '',
        logoUrl: extra.logoUrl || '',
        estYear: extra.estYear || '',
        collegeType: extra.collegeType || '',
        focusAreas: extra.focusAreas || [],
        beneficiaries: extra.beneficiaries || '',
        createdAt: college.createdAt,
      };
    });
  }

  async getProfile(userId: string) {
    const college = await this.prisma.college.findUnique({
      where: { repUserId: userId },
      include: { departments: true },
    });

    if (!college) {
      throw new NotFoundException('College profile not found');
    }

    return {
      success: true,
      data: college,
    };
  }

  async updateProfile(userId: string, dto: any) {
    const college = await this.prisma.college.findUnique({
      where: { repUserId: userId },
    });

    if (!college) {
      throw new NotFoundException('College profile not found');
    }

    // Merge new extraFields into existing extraFields JSON
    const existingExtra = (college.extraFields as Record<string, any>) || {};
    const updatedExtra = {
      ...existingExtra,
      description: dto.description,
      location: dto.location,
      estYear: dto.estYear,
      collegeType: dto.collegeType,
      registrationNumber: dto.registrationNumber,
      about1: dto.about1,
      about2: dto.about2,
      phone: dto.phone,
      email: dto.email,
      website: dto.website,
      address: dto.address,
      pan: dto.pan,
      reg12A: dto.reg12A,
      reg80G: dto.reg80G,
      fcra: dto.fcra,
      focusAreas: dto.focusAreas,
      beneficiaries: dto.beneficiaries,
      logoUrl: dto.logoUrl,
    };

    const updatedCollege = await this.prisma.college.update({
  where: { id: college.id },
  data: {
    ...(dto.name !== undefined && { name: dto.name }),
    ...(dto.affiliatedUniversity !== undefined && {
      affiliatedUniversity: dto.affiliatedUniversity,
    }),
    extraFields: updatedExtra,
  },
});

    // Write to AuditLog
    await this.prisma.auditLog.create({
      data: {
        actorId: userId,
        action: 'Updated college profile details',
        entityType: 'College',
        entityId: college.id,
        metadata: {
          name: dto.name,
          affiliatedUniversity: dto.affiliatedUniversity,
        },
      },
    });

    return {
      success: true,
      message: 'College profile updated successfully',
      data: updatedCollege,
    };
  }
}
