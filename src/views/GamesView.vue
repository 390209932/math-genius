<template>
  <div class="games-view">
    <h1 class="page-title">选择游戏</h1>
    <el-row :gutter="24" class="games-grid">
      <el-col :xs="24" :sm="12" :md="8">
        <el-card class="game-card" shadow="hover" @click="goToGame('speed-calc')">
          <div class="game-icon">⚡</div>
          <h2>快速计算</h2>
          <p>在限定时间内完成尽可能多的算术题</p>
          <div class="game-stats">
            <el-tag type="success">最佳: {{ bestScore('speed-calc') }}分</el-tag>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :md="8">
        <el-card class="game-card" shadow="hover" @click="goToGame('memory')">
          <div class="game-icon">🧠</div>
          <h2>数字记忆</h2>
          <p>记住显示的数字并准确输入</p>
          <div class="game-stats">
            <el-tag type="warning">最佳: {{ bestScore('memory') }}分</el-tag>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :md="8">
        <el-card class="game-card coming-soon" shadow="hover">
          <div class="game-icon">🔢</div>
          <h2>数字猜谜</h2>
          <p>通过提示猜出神秘数字</p>
          <div class="game-stats">
            <el-tag type="info">即将推出</el-tag>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card class="summary-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <span>学习概况</span>
        </div>
      </template>
      <el-row :gutter="24">
        <el-col :span="8">
          <div class="stat-item">
            <div class="stat-value">{{ progress?.totalGamesPlayed || 0 }}</div>
            <div class="stat-label">游戏次数</div>
          </div>
        </el-col>
        <el-col :span="8">
          <div class="stat-item">
            <div class="stat-value">{{ accuracy }}%</div>
            <div class="stat-label">正确率</div>
          </div>
        </el-col>
        <el-col :span="8">
          <div class="stat-item">
            <div class="stat-value">{{ progress?.totalQuestions || 0 }}</div>
            <div class="stat-label">总题数</div>
          </div>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useProgressStore } from '../stores/progress';
import { storeToRefs } from 'pinia';

const router = useRouter();
const progressStore = useProgressStore();
const { progress, accuracy, bestScore } = storeToRefs(progressStore);

onMounted(() => {
  progressStore.loadProgress();
});

function goToGame(gameType: string) {
  router.push(`/game/${gameType}`);
}
</script>

<style scoped>
.games-view {
  animation: fadeIn 0.5s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.page-title {
  font-size: 32px;
  font-weight: bold;
  color: white;
  text-align: center;
  margin-bottom: 30px;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
}

.games-grid {
  margin-bottom: 30px;
}

.game-card {
  cursor: pointer;
  transition: all 0.3s ease;
  text-align: center;
  padding: 20px;
  margin-bottom: 24px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.95);
  height: 100%;
}

.game-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.15);
}

.game-card.coming-soon {
  cursor: not-allowed;
  opacity: 0.8;
}

.game-card.coming-soon:hover {
  transform: none;
}

.game-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

.game-card h2 {
  font-size: 24px;
  color: #333;
  margin-bottom: 12px;
}

.game-card p {
  color: #666;
  margin-bottom: 16px;
  min-height: 48px;
}

.game-stats {
  display: flex;
  justify-content: center;
  gap: 8px;
}

.summary-card {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 16px;
}

.card-header {
  font-size: 18px;
  font-weight: bold;
  color: #333;
}

.stat-item {
  text-align: center;
  padding: 16px 0;
}

.stat-value {
  font-size: 36px;
  font-weight: bold;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.stat-label {
  font-size: 14px;
  color: #999;
  margin-top: 8px;
}
</style>
