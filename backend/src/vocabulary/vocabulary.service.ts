import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class VocabularyService {
  constructor(private prisma: PrismaService) {}

  async getVocab(level: string, take: number = 20, skip: number = 0) {
    return this.prisma.vocabulary.findMany({
      where: { jlptLevel: level },
      take,
      skip,
      orderBy: { id: 'asc' }, // Order by id or random
    });
  }
}
