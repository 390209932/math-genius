<template>
  <div class="profile-view">
    <h1 class="page-title">个人中心</h1>

    <!-- User Card -->
    <el-card class="user-card">
      <div class="user-info">
        <div class="avatar">
          <el-icon :size="80"><User /></el-icon>
        </div>
        <div class="user-details">
          <h2>数学学习者</h2>
          <p class="level-badge">
            <el-tag size="large" :type="levelType">{{ level }}</el-tag>
          </p>
          <p class="join-date">加入时间: {{ joinDate }}</p>
        </div>
      </div>
    </el-card>

    <!-- Achievement Cards -->
    <el-card class="achievements-card">
      <template #header>
        <div class="card-header">
          <span>成就统计</span>
        </div>
      </template>
      <el-row :gutter="16">
        <el-col :xs="12" :sm="6" v-for="achievement in achievements" :key="achievement.label">
          <div class="achievement-item">
            <div class="achievement-icon" :style="{ background: achievement.color }">
              <component :is="achievement.icon" :size="24" />
            </div>
            <div class="achievement-value">{{ achievement.value }}</div>
            <div class="achievement-label">{{ achievement.label }}</div>
          </div>
        </el-col>
      </el-row>
    </el-card>

    <!-- Best Scores -->
    <el-card class="best-scores-card">
      <template #header>
        <div class="card-header">
          <span>最佳记录</span>
        </div>
      </template>
      <div class="best-scores-list">
        <div v-for="game in games" :key="game.type" class="best-score-item">
          <div class="game-info">
            <div class="game-icon">{{ game.icon }}</div>
            <div class="game-name">{{ game.name }}</div>
          </div>
          <div class="best-score">
            <span class="score-value">{{ bestScore(game.type) }}</span>
            <span class="score-label">分</span>
          </div>
        </div>
      </div>
    </el-card>

    <!-- Stats Chart -->
    <el-card class="stats-card">
      <template #header>
        <div class="card-header">
          <span>学习统计</span>
        </div>
      </template>
      <div ref="chartRef" class="chart-container"></div>
    </el-card>

    <!-- Clear Data Button -->
    <el-card class="data-card">
      <div class="data-actions">
        <h3>数据管理</h3>
        <p>清除所有本地数据，此操作不可恢复</p>
        <el-button type="danger" @click="confirmClearData">
          <el-icon><Delete /></el-icon>
          清除所有数据
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue';
import { User, Delete, TrendCharts, Trophy, Timer, Star } from '@element-plus/icons-vue';
import { useProgressStore } from '../stores/progress';
import { storeToRefs } from 'pinia';
import * as db from '../database';
import * as echarts from 'echarts';
import type { EChartsOption } from 'echarts';
import { ElMessage, ElMessageBox } from 'element-plus';

const progressStore = useProgressStore();
const { progress } = storeToRefs(progressStore);

const chartRef = ref<HTMLElement>();
let chart: echarts.ECharts | null = null;

const games = [
  { type: 'speed-calc' as const, name: '快速计算', icon: '⚡' },
  { type: 'memory' as const, name: '数字记忆', icon: '🧠' },
  { type: 'puzzle' as const, name: '数字猜谜', icon: '🔢' }
];

const achievements = computed(() => [
  {
    icon: Trophy,
    label: '总游戏',
    value: progress.value?.totalGamesPlayed || 0,
    color: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
  },
  {
    icon: TrendCharts,
    label: '总答题',
    value: progress.value?.totalQuestions || 0,
    color: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
  },
  {
    icon: Star,
    label: '正确数',
    value: progress.value?.totalCorrectAnswers || 0,
    color: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
  },
  {
    icon: Timer,
    label: '正确率',
    value: `${accuracy.value}%`,
    color: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'
  }
]);

const accuracy = computed(() => {
  if (!progress.value || progress.value.totalQuestions === 0) return 0;
  return Math.round((progress.value.totalCorrectAnswers / progress.value.totalQuestions) * 100);
});

const level = computed(() => {
  const totalGames = progress.value?.totalGamesPlayed || 0;
  if (totalGames < 5) return '新手';
  if (totalGames < 15) return '进阶';
  if (totalGames < 30) return '熟练';
  if (totalGames < 50) return '精通';
  return '大师';
});

const levelType = computed(() => {
  const levelMap: Record<string, any> = {
    '新手': 'info',
    '进阶': '',
    '熟练': 'success',
    '精通': 'warning',
    '大师': 'danger'
  };
  return levelMap[level.value] || '';
});

const joinDate = computed(() => {
  const timestamp = progress.value?.lastPlayDate || Date.now();
  return new Date(timestamp).toLocaleDateString('zh-CN');
});

function bestScore(gameType: db.GameRecord['gameType']) {
  return progress.value?.bestScores[gameType] || 0;
}

async function confirmClearData() {
  try {
    await ElMessageBox.confirm(
      '此操作将删除所有本地数据，包括游戏记录和学习进度。此操作不可恢复，确定要继续吗？',
      '确认清除数据',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    );

    await db.db.delete();
    await progressStore.loadProgress();
    ElMessage.success('数据已清除');
  } catch {
    // User cancelled
  }
}

function initChart() {
  if (!chartRef.value) return;

  chart = echarts.init(chartRef.value);

  const option: EChartsOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '游戏分布',
        type: 'pie',
        radius: ['50%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: true,
          formatter: '{b}\n{c} 次'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 20,
            fontWeight: 'bold'
          }
        },
        data: [
          {
            name: '快速计算',
            value: progress.value?.bestScores['speed-calc'] || 0,
            itemStyle: { color: '#67c23a' }
          },
          {
            name: '数字记忆',
            value: progress.value?.bestScores['memory'] || 0,
            itemStyle: { color: '#e6a23c' }
          },
          {
            name: '数字猜谜',
            value: progress.value?.bestScores['puzzle'] || 0,
            itemStyle: { color: '#909399' }
          }
        ]
      }
    ]
  };

  chart.setOption(option);
}

onMounted(async () => {
  await progressStore.loadProgress();

  nextTick(() => {
    initChart();
  });

  window.addEventListener('resize', () => {
    chart?.resize();
  });
});
</script>

<style scoped>
.profile-view {
  max-width: 900px;
  margin: 0 auto;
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

.user-card,
.achievements-card,
.best-scores-card,
.stats-card,
.data-card {
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.95);
  margin-bottom: 20px;
}

.user-card {
  padding: 30px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 24px;
}

.avatar {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  flex-shrink: 0;
}

.user-details {
  flex: 1;
}

.user-details h2 {
  font-size: 28px;
  color: #333;
  margin: 0 0 12px 0;
}

.level-badge {
  margin: 8px 0;
}

.join-date {
  color: #999;
  font-size: 14px;
  margin: 8px 0 0 0;
}

.card-header {
  font-size: 18px;
  font-weight: bold;
  color: #333;
}

.achievements-card {
  padding: 20px;
}

.achievement-item {
  text-align: center;
  padding: 20px 10px;
  border-radius: 12px;
  background: #f5f7fa;
  transition: transform 0.3s;
  margin-bottom: 16px;
}

.achievement-item:hover {
  transform: translateY(-4px);
}

.achievement-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  margin: 0 auto 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.achievement-value {
  font-size: 28px;
  font-weight: bold;
  color: #333;
  margin-bottom: 8px;
}

.achievement-label {
  font-size: 14px;
  color: #999;
}

.best-scores-card {
  padding: 20px;
}

.best-scores-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.best-score-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-radius: 12px;
  background: #f5f7fa;
  transition: transform 0.2s;
}

.best-score-item:hover {
  transform: translateX(8px);
  background: #edf2fc;
}

.game-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.game-icon {
  font-size: 32px;
}

.game-name {
  font-size: 18px;
  font-weight: bold;
  color: #333;
}

.best-score {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.score-value {
  font-size: 32px;
  font-weight: bold;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.score-label {
  font-size: 14px;
  color: #999;
}

.stats-card {
  padding: 20px;
}

.chart-container {
  height: 350px;
}

.data-card {
  padding: 20px;
}

.data-actions h3 {
  font-size: 18px;
  color: #333;
  margin: 0 0 8px 0;
}

.data-actions p {
  color: #999;
  margin: 0 0 16px 0;
}
</style>
