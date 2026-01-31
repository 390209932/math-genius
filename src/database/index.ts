import Dexie, { type Table } from 'dexie';

export interface GameRecord {
  id?: number;
  gameType: 'speed-calc' | 'memory' | 'puzzle';
  score: number;
  correctCount: number;
  totalCount: number;
  duration: number; // seconds
  timestamp: number;
}

export interface UserProgress {
  id?: number;
  totalGamesPlayed: number;
  totalCorrectAnswers: number;
  totalQuestions: number;
  bestScores: {
    'speed-calc': number;
    'memory': number;
    'puzzle': number;
  };
  lastPlayDate: number;
}

class MathGeniusDB extends Dexie {
  gameRecords!: Table<GameRecord>;
  userProgress!: Table<UserProgress>;

  constructor() {
    super('MathGeniusDB');
    this.version(1).stores({
      gameRecords: '++id, gameType, timestamp, score',
      userProgress: '++id, lastPlayDate'
    });
  }
}

export const db = new MathGeniusDB();

// Initialize user progress if not exists
export async function initUserProgress() {
  const count = await db.userProgress.count();
  if (count === 0) {
    await db.userProgress.add({
      totalGamesPlayed: 0,
      totalCorrectAnswers: 0,
      totalQuestions: 0,
      bestScores: {
        'speed-calc': 0,
        'memory': 0,
        'puzzle': 0
      },
      lastPlayDate: Date.now()
    });
  }
}

export async function saveGameRecord(record: GameRecord) {
  await db.gameRecords.add(record);

  const progressList = await db.userProgress.toArray();
  if (progressList.length > 0) {
    const progress = progressList[0];
    if (progress) {
      await db.userProgress.update(progress.id!, {
        totalGamesPlayed: progress.totalGamesPlayed + 1,
        totalCorrectAnswers: progress.totalCorrectAnswers + record.correctCount,
        totalQuestions: progress.totalQuestions + record.totalCount,
        bestScores: {
          ...progress.bestScores,
          [record.gameType]: Math.max(progress.bestScores[record.gameType], record.score)
        },
        lastPlayDate: Date.now()
      });
    }
  }
}

export async function getUserProgress(): Promise<UserProgress | undefined> {
  const progressList = await db.userProgress.toArray();
  return progressList[0];
}

export async function getRecentRecords(limit: number = 20): Promise<GameRecord[]> {
  return await db.gameRecords
    .orderBy('timestamp')
    .reverse()
    .limit(limit)
    .toArray();
}

export async function getRecordsByGameType(
  gameType: GameRecord['gameType'],
  _limit: number = 10
): Promise<GameRecord[]> {
  return await db.gameRecords
    .where('gameType')
    .equals(gameType)
    .reverse()
    .sortBy('timestamp');
}
