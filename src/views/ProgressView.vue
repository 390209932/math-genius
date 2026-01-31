<template>
  <div class="progress-view">
    <h1 class="page-title">学习进度</h1>

    <!-- Summary Cards -->
    <el-row :gutter="20" class="summary-row">
      <el-col :xs="12" :sm="6">
        <el-card class="summary-card">
          <div class="stat-icon" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%)">
            <el-icon :size="24"><TrendCharts /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ progress?.totalGamesPlayed || 0 }}</div>
            <div class="stat-label">游戏次数</div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="6">
        <el-card class="summary-card">
          <div class="stat-icon" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%)">
            <el-icon :size="24"><Select /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ progress?.totalCorrectAnswers || 0 }}</div>
            <div class="stat-label">答对题数</div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="6">
        <el-card class="summary-card">
          <div class="stat-icon" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)">
            <el-icon :size="24"><PieChart /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ accuracy }}%</div>
            <div class="stat-label">正确率</div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="6">
        <el-card class="summary-card">
          <div class="stat-icon" style="background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)">
            <el-icon :size="24"><Trophy /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ totalBestScore }}</div>
            <div class="stat-label">最高分</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- Charts -->
    <el-row :gutter="20" class="charts-row">
      <el-col :xs="24" :md="12">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>游戏分布</span>
            </div>
          </template>
          <div ref="pieChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :xs="24" :md="12">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>正确率趋势</span>
            </div>
          </template>
          <div ref="lineChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="charts-row">
      <el-col :span="24">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>近期得分趋势</span>
            </div>
          </template>
          <div ref="barChartRef" class="chart-container-large"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- Recent Records -->
    <el-card class="records-card">
      <template #header>
        <div class="card-header">
          <span>最近记录</span>
        </div>
      </template>
      <el-table :data="recentRecords" style="width: 100%">
        <el-table-column prop="gameType" label="游戏类型" width="120">
          <template #default="{ row }">
            <el-tag v-if="row.gameType === 'speed-calc'" type="success">快速计算</el-tag>
            <el-tag v-else-if="row.gameType === 'memory'" type="warning">数字记忆</el-tag>
            <el-tag v-else type="info">数字猜谜</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="score" label="得分" width="100" />
        <el-table-column label="正确率" width="120">
          <template #default="{ row }">
            {{ Math.round((row.correctCount / row.totalCount) * 100) }}%
          </template>
        </el-table-column>
        <el-table-column prop="totalCount" label="题目数" width="100" />
        <el-table-column label="时间" width="180">
          <template #default="{ row }">
            {{ formatTime(row.timestamp) }}
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue';
import { TrendCharts, Select, PieChart, Trophy } from '@element-plus/icons-vue';
import { useProgressStore } from '../stores/progress';
import { storeToRefs } from 'pinia';
import * as echarts from 'echarts';
import type { EChartsOption } from 'echarts';

const progressStore = useProgressStore();
const { progress, recentRecords } = storeToRefs(progressStore);

const pieChartRef = ref<HTMLElement>();
const lineChartRef = ref<HTMLElement>();
const barChartRef = ref<HTMLElement>();

let pieChart: echarts.ECharts | null = null;
let lineChart: echarts.ECharts | null = null;
let barChart: echarts.ECharts | null = null;

const accuracy = computed(() => {
  if (!progress.value || progress.value.totalQuestions === 0) return 0;
  return Math.round((progress.value.totalCorrectAnswers / progress.value.totalQuestions) * 100);
});

const totalBestScore = computed(() => {
  if (!progress.value) return 0;
  return Math.max(
    progress.value.bestScores['speed-calc'],
    progress.value.bestScores['memory'],
    progress.value.bestScores['puzzle']
  );
});

function formatTime(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleString('zh-CN');
}

function initPieChart() {
  if (!pieChartRef.value) return;

  pieChart = echarts.init(pieChartRef.value);

  const gameTypes = {
    'speed-calc': '快速计算',
    'memory': '数字记忆',
    'puzzle': '数字猜谜'
  };

  const typeCounts: Record<string, number> = {
    '快速计算': 0,
    '数字记忆': 0,
    '数字猜谜': 0
  };

  recentRecords.value.forEach(record => {
    const typeName = (gameTypes as Record<string, string>)[record.gameType];
    if (typeName && typeCounts[typeName] !== undefined) {
      typeCounts[typeName]++;
    }
  });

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
        name: '游戏次数',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: true,
          formatter: '{b}: {c}'
        },
        data: Object.entries(typeCounts).map(([name, value]) => ({ name, value })),
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  };

  pieChart.setOption(option);
}

function initLineChart() {
  if (!lineChartRef.value) return;

  lineChart = echarts.init(lineChartRef.value);

  // Group records by date
  const dateAccuracy: Record<string, { correct: number; total: number }> = {};

  recentRecords.value.slice().reverse().forEach(record => {
    const date = new Date(record.timestamp).toLocaleDateString('zh-CN');
    if (!dateAccuracy[date]) {
      dateAccuracy[date] = { correct: 0, total: 0 };
    }
    dateAccuracy[date].correct += record.correctCount;
    dateAccuracy[date].total += record.totalCount;
  });

  const dates = Object.keys(dateAccuracy);
  const accuracies = dates.map(date => {
    const stats = dateAccuracy[date];
    if (!stats) return 0;
    const { correct, total } = stats;
    return Math.round((correct / total) * 100);
  });

  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      formatter: '{b}<br/>正确率: {c}%'
    },
    xAxis: {
      type: 'category',
      data: dates,
      boundaryGap: false
    },
    yAxis: {
      type: 'value',
      min: 0,
      max: 100,
      axisLabel: {
        formatter: '{value}%'
      }
    },
    series: [
      {
        name: '正确率',
        type: 'line',
        data: accuracies,
        smooth: true,
        lineStyle: {
          width: 3,
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: '#667eea' },
            { offset: 1, color: '#764ba2' }
          ])
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(102, 126, 234, 0.5)' },
            { offset: 1, color: 'rgba(102, 126, 234, 0.1)' }
          ])
        }
      }
    ]
  };

  lineChart.setOption(option);
}

function initBarChart() {
  if (!barChartRef.value) return;

  barChart = echarts.init(barChartRef.value);

  const records = recentRecords.value.slice(0, 15).reverse();
  const gameNames = records.map((r, i) => {
    const gameType = r.gameType === 'speed-calc' ? '快速计算' : r.gameType === 'memory' ? '数字记忆' : '数字猜谜';
    return `${gameType} ${i + 1}`;
  });
  const scores = records.map(r => r.score);

  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      },
      formatter: '{b}<br/>得分: {c}'
    },
    xAxis: {
      type: 'category',
      data: gameNames,
      axisLabel: {
        interval: 0,
        rotate: 45
      }
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '得分',
        type: 'bar',
        data: scores,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#667eea' },
            { offset: 1, color: '#764ba2' }
          ]),
          borderRadius: [4, 4, 0, 0]
        },
        emphasis: {
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#764ba2' },
              { offset: 1, color: '#667eea' }
            ])
          }
        }
      }
    ]
  };

  barChart.setOption(option);
}

onMounted(async () => {
  await progressStore.loadProgress();

  nextTick(() => {
    initPieChart();
    initLineChart();
    initBarChart();
  });

  // Responsive resize
  window.addEventListener('resize', () => {
    pieChart?.resize();
    lineChart?.resize();
    barChart?.resize();
  });
});
</script>

<style scoped>
.progress-view {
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

.summary-row {
  margin-bottom: 20px;
}

.summary-card {
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.95);
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  margin-bottom: 20px;
  transition: transform 0.3s;
}

.summary-card:hover {
  transform: translateY(-4px);
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  flex-shrink: 0;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #333;
}

.stat-label {
  font-size: 14px;
  color: #999;
  margin-top: 4px;
}

.charts-row {
  margin-bottom: 20px;
}

.chart-card,
.records-card {
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.95);
  margin-bottom: 20px;
}

.card-header {
  font-size: 18px;
  font-weight: bold;
  color: #333;
}

.chart-container {
  height: 300px;
}

.chart-container-large {
  height: 350px;
}
</style>
