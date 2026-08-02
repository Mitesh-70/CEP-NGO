import { Controller, Get, Put, Delete, Param, Query, UseGuards, Request, Response, Body } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth-guards';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { AdminUsersService } from './admin-users.service';
import { VerificationStatus } from '@prisma/client';

@Controller('admin/users')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class AdminUsersController {
  constructor(private readonly adminUsersService: AdminUsersService) {}

  @Get()
  async getUsers(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
    @Query('role') role?: string,
    @Query('status') status?: string,
    @Query('inactiveOnly') inactiveOnly?: string,
    @Query('sortBy') sortBy?: string,
    @Query('sortOrder') sortOrder?: 'asc' | 'desc',
  ) {
    return this.adminUsersService.getUsers({
      page: page ? parseInt(page) : 1,
      limit: limit ? parseInt(limit) : 10,
      search,
      role,
      status,
      inactiveOnly: inactiveOnly === 'true',
      sortBy,
      sortOrder,
    });
  }

  @Get('export')
  async exportUsers(
    @Response() res: any,
    @Query('search') search?: string,
    @Query('role') role?: string,
    @Query('status') status?: string,
    @Query('inactiveOnly') inactiveOnly?: string,
  ) {
    const workbook = await this.adminUsersService.exportUsers({
      search,
      role,
      status,
      inactiveOnly: inactiveOnly === 'true',
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=' + 'users-export.xlsx');
    
    await workbook.xlsx.write(res);
    res.end();
  }
  @Put(':id')
  async editUserDetails(
    @Param('id') id: string,
    @Body() payload: { email: string; name: string; organizationName: string },
    @Request() req: any,
  ) {
    return this.adminUsersService.editUserDetails(id, payload, req.user.userId);
  }

  @Put(':id/status')
  async updateStatus(
    @Param('id') id: string,
    @Body('status') status: VerificationStatus,
    @Request() req: any,
  ) {
    return this.adminUsersService.updateUserStatus(id, status, req.user.userId);
  }

  @Delete(':id')
  async deleteUser(
    @Param('id') id: string,
    @Request() req: any,
  ) {
    return this.adminUsersService.deleteUser(id, req.user.userId);
  }
}
