import { Body, Controller, Get, Post, Query, Request, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ProgressService } from './progress.service';

@Controller('progress')
@UseGuards(AuthGuard('jwt'))
export class ProgressController {
  constructor(private readonly progressService: ProgressService) {}

  @Post()
  saveProgress(@Request() req, @Body() body: { vocabId: number; status: string }) {
    return this.progressService.saveProgress(req.user.id, body);
  }

  @Get('review')
  getReviewSession(
    @Request() req,
    @Query('level') level: string,
    @Query('take') take: string,
  ) {
    return this.progressService.getReviewSession(
      req.user.id,
      level || 'N5',
      take ? parseInt(take) : 20,
    );
  }
}
