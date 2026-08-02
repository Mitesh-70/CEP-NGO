import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth-guards';
import { RolesGuard } from '../auth/guards/roles.guard';
import { OptionalJwtAuthGuard } from '../auth/guards/optional-jwt-auth.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { ProblemStatementService } from './problem-statement.service';

@ApiTags('problem-statements')
@ApiBearerAuth()
@Controller('problem-statements')
export class ProblemStatementController {
  constructor(private readonly service: ProblemStatementService) {}

  // ── NGO: Create a new problem statement ──────────────────────────────────
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('NGO_REP')
  @ApiOperation({ summary: 'NGO: create a new problem statement' })
  create(
    @Req() req: Request,
    @Body()
    body: {
      title: string;
      category: string;
      description: string;
      duration: string;
      studentsRequired: string;
      facultyRequired?: string;
      location: string;
      extraFields?: any;
    },
  ) {
    const user = req.user as { userId: string };
    return this.service.create(user.userId, body);
  }

  // ── NGO: List my own problem statements ──────────────────────────────────
  @Get('my')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('NGO_REP')
  @ApiOperation({ summary: 'NGO: list all problem statements posted by this NGO' })
  getMyProblemStatements(@Req() req: Request) {
    const user = req.user as { userId: string };
    return this.service.getMyProblemStatements(user.userId);
  }

  // ── Public: List all problem statements for landing page ─────────────────
  @Get('public')
  @UseGuards(OptionalJwtAuthGuard)
  @ApiOperation({ summary: 'Public: list all problem statements for landing pages' })
  getPublic(@Req() req: Request) {
    const user = (req as any).user;
    return this.service.getAllForCollege(!!user, user?.userId);
  }

  // ── College: List all problem statements (all statuses) ──────────────────
  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('COLLEGE_REP')
  @ApiOperation({ summary: 'College: list all problem statements from all NGOs' })
  getAllForCollege(@Req() req: Request) {
    const user = req.user as { userId: string };
    return this.service.getAllForCollege(true, user.userId);
  }

  // ── NGO: Reopen an assigned problem statement ─────────────────────────────
  @Patch(':id/reopen')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('NGO_REP')
  @ApiOperation({ summary: 'NGO: reopen a previously assigned problem statement' })
  reopen(@Req() req: Request, @Param('id') id: string) {
    const user = req.user as { userId: string };
    return this.service.reopen(id, user.userId);
  }

  // ── NGO: Mark a problem statement as assigned ───────────────────────────────
  @Patch(':id/assign')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('NGO_REP')
  @ApiOperation({ summary: 'NGO: mark a problem statement as assigned directly' })
  assign(@Req() req: Request, @Param('id') id: string) {
    const user = req.user as { userId: string };
    return this.service.assign(id, user.userId);
  }

  // ── NGO: Mark an assigned problem statement as completed ──────────────────
  @Patch(':id/complete')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('NGO_REP')
  @ApiOperation({ summary: 'NGO: mark a problem statement as completed' })
  complete(@Req() req: Request, @Param('id') id: string) {
    const user = req.user as { userId: string };
    return this.service.complete(id, user.userId);
  }

  // ── NGO: Get problem statement applications ───────────────────────────────
  @Get(':id/applications')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('NGO_REP')
  @ApiOperation({ summary: 'NGO: get all applications for a specific problem statement' })
  getApplications(@Req() req: Request, @Param('id') id: string) {
    const user = req.user as { userId: string };
    return this.service.getApplications(id, user.userId);
  }

  // ── NGO: Approve problem statement application ────────────────────────────
  @Post(':id/applications/:appId/approve')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('NGO_REP')
  @ApiOperation({ summary: 'NGO: approve a specific application for a problem statement' })
  approveApplication(@Req() req: Request, @Param('id') id: string, @Param('appId') appId: string) {
    const user = req.user as { userId: string };
    return this.service.approveApplication(id, appId, user.userId);
  }

  // ── NGO: Update problem statement details ──────────────────────────────────
  @Post(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('NGO_REP')
  @ApiOperation({ summary: 'NGO: update problem statement details' })
  update(
    @Req() req: Request,
    @Param('id') id: string,
    @Body()
    body: {
      title?: string;
      category?: string;
      description?: string;
      duration?: string;
      studentsRequired?: string;
      facultyRequired?: string;
      location?: string;
      status?: string;
      extraFields?: any;
    },
  ) {
    const user = req.user as { userId: string };
    return this.service.update(id, user.userId, body);
  }

  // ── NGO: Delete a problem statement ──────────────────────────────────────
  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('NGO_REP')
  @ApiOperation({ summary: 'NGO: delete a problem statement' })
  delete(@Req() req: Request, @Param('id') id: string) {
    const user = req.user as { userId: string };
    return this.service.delete(id, user.userId);
  }
}
