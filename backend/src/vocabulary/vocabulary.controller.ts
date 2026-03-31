import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { VocabularyService } from './vocabulary.service';

@Controller('vocab')
export class VocabularyController {
  constructor(private readonly vocabularyService: VocabularyService) {}

  @Get()
  @UseGuards(AuthGuard('jwt'))
  getVocab(
    @Query('level') level: string,
    @Query('take') take: string,
    @Query('skip') skip: string,
  ) {
    return this.vocabularyService.getVocab(
      level || 'N5',
      take ? parseInt(take) : 20,
      skip ? parseInt(skip) : 0,
    );
  }
}
