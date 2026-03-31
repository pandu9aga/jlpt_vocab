import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProgressService {
  constructor(private prisma: PrismaService) {}

  async saveProgress(userId: number, body: { vocabId: number; status: string }) {
    const { vocabId, status } = body;
    const progress = await this.prisma.userProgress.upsert({
      where: {
        userId_vocabId: { userId, vocabId },
      },
      update: {
        status,
        reviewCount: { increment: 1 },
        lastReviewed: new Date(),
      },
      create: {
        userId,
        vocabId,
        status,
        reviewCount: 1,
        lastReviewed: new Date(),
      },
    });
    return progress;
  }

  async getReviewSession(userId: number, level: string, take: number = 20) {
    // Basic SRS Logic:
    // 1. Fetch vocab that this user hasn't seen yet (no UserProgress entry)
    // 2. Fetch vocab marked "unknown"
    // 3. Fetch vocab marked "known" but older
    
    // First, let's just get the progress items for this user
    const userProgresses = await this.prisma.userProgress.findMany({
      where: { userId },
      select: { vocabId: true, status: true },
    });

    const knownIds = userProgresses.filter(p => p.status === 'known').map(p => p.vocabId);
    const unknownIds = userProgresses.filter(p => p.status === 'unknown').map(p => p.vocabId);

    // Get highly prioritised unknown vocabularies
    const unknownVocab = await this.prisma.vocabulary.findMany({
      where: {
        jlptLevel: level,
        id: { in: unknownIds },
      },
      take: Math.floor(take / 2), // Half of them should be unknowns if possible
      orderBy: { id: 'asc' },
    });

    const remainingTake = take - unknownVocab.length;
    
    // Get entirely new vocabularies
    const newVocab = await this.prisma.vocabulary.findMany({
      where: {
        jlptLevel: level,
        id: { notIn: [...knownIds, ...unknownIds] },
      },
      take: remainingTake,
      orderBy: { id: 'asc' },
    });

    // If we still need more, grab some older knowns
    let olderKnowns = [];
    if (newVocab.length < remainingTake) {
      const needed = remainingTake - newVocab.length;
      olderKnowns = await this.prisma.vocabulary.findMany({
        where: { jlptLevel: level, id: { in: knownIds } },
        take: needed,
        orderBy: { id: 'asc' } // In a real app we would join userProgress and orderBy lastReviewed asc
      });
    }

    return [...unknownVocab, ...newVocab, ...olderKnowns];
  }
}
