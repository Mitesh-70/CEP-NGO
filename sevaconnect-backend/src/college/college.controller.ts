import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CollegeService } from './college.service';

@ApiTags('college')
@Controller('college')
export class CollegeController {
  constructor(private readonly collegeService: CollegeService) {}

  // ── Public: list all Colleges ────────────────────────────────────────────
  @Get('public')
  @ApiOperation({ summary: 'Public: list all registered colleges' })
  getPublicColleges() {
    return this.collegeService.getPublicList();
  }
}
