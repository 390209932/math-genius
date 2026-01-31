import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import * as db from '../database';

export const useProgressStore = defineStore('progress', () => {
  const progress = ref<db.UserProgress | null>(null);
  const recentRecords = ref<db.GameRecord[]>([]);
  const loading = ref(false);

  const accuracy = computed(() => {
    if (!progress.value || progress.value.totalQuestions === 0) return 0;
    return Math.round((progress.value.totalCorrectAnswers / progress.value.totalQuestions) * 100);
  });

  const bestScore = computed(() => (gameType: db.GameRecord['gameType']) => {
    return progress.value?.bestScores[gameType] || 0;
  });

  async function loadProgress() {
    loading.value = true;
    try {
      await db.initUserProgress();
      progress.value = await db.getUserProgress() || null;
      recentRecords.value = await db.getRecentRecords(20);
    } finally {
      loading.value = false;
    }
  }

  async function saveRecord(record: db.GameRecord) {
    await db.saveGameRecord(record);
    await loadProgress();
  }

  async function loadRecordsByType(gameType: db.GameRecord['gameType']) {
    return await db.getRecordsByGameType(gameType);
  }

  return {
    progress,
    recentRecords,
    loading,
    accuracy,
    bestScore,
    loadProgress,
    saveRecord,
    loadRecordsByType
  };
});
