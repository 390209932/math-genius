<template>
  <div class="speed-calc-view">
    <el-button @click="$router.back()" class="back-btn" :icon="ArrowLeft" circle />

    <!-- Start Screen -->
    <el-card v-if="gameState === 'idle'" class="game-card">
      <div class="start-screen">
        <div class="game-icon">⚡</div>
        <h1>快速计算挑战</h1>
        <p class="description">在60秒内完成尽可能多的算术题！</p>

        <el-form :model="settings" label-width="100px" class="settings-form">
          <el-form-item label="难度">
            <el-radio-group v-model="settings.difficulty">
              <el-radio-button label="easy">简单</el-radio-button>
              <el-radio-button label="medium">中等</el-radio-button>
              <el-radio-button label="hard">困难</el-radio-button>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="运算类型">
            <el-checkbox-group v-model="settings.operations">
              <el-checkbox-button label="add">加法</el-checkbox-button>
              <el-checkbox-button label="subtract">减法</el-checkbox-button>
              <el-checkbox-button label="multiply">乘法</el-checkbox-button>
              <el-checkbox-button label="divide">除法</el-checkbox-button>
            </el-checkbox-group>
          </el-form-item>
        </el-form>

        <el-button type="primary" size="large" @click="startGame" class="start-btn">
          开始游戏
        </el-button>
      </div>
    </el-card>

    <!-- Playing Screen -->
    <el-card v-else-if="gameState === 'playing'" class="game-card playing">
      <div class="game-header">
        <div class="timer" :class="{ warning: timeLeft <= 10 }">
          <el-icon><Clock /></el-icon>
          <span>{{ timeLeft }}s</span>
        </div>
        <div class="score">
          <el-icon><Trophy /></el-icon>
          <span>{{ score }}分</span>
        </div>
      </div>

      <div class="question-container">
        <div class="question">{{ currentQuestion.question }}</div>
      </div>

      <el-input
        v-model="userAnswer"
        size="large"
        placeholder="输入答案"
        @keyup.enter="submitAnswer"
        ref="answerInput"
        class="answer-input"
      />

      <el-progress :percentage="progressPercentage" :color="progressColor" class="progress-bar" />
    </el-card>

    <!-- Result Screen -->
    <el-card v-else-if="gameState === 'result'" class="game-card">
      <div class="result-screen">
        <div class="result-icon">🎉</div>
        <h1>游戏结束</h1>

        <div class="stats-grid">
          <div class="stat-item">
            <div class="stat-value">{{ score }}</div>
            <div class="stat-label">得分</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ correctCount }}</div>
            <div class="stat-label">答对</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ totalCount }}</div>
            <div class="stat-label">总题数</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ accuracy }}%</div>
            <div class="stat-label">正确率</div>
          </div>
        </div>

        <div class="result-actions">
          <el-button type="primary" size="large" @click="startGame">
            <el-icon><RefreshRight /></el-icon>
            再来一局
          </el-button>
          <el-button size="large" @click="$router.push('/games')">
            <el-icon><Back /></el-icon>
            返回
          </el-button>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue';
import { ArrowLeft, Clock, Trophy, RefreshRight, Back } from '@element-plus/icons-vue';
import { useProgressStore } from '../../stores/progress';
import * as db from '../../database';

const progressStore = useProgressStore();

type GameState = 'idle' | 'playing' | 'result';
type Difficulty = 'easy' | 'medium' | 'hard';
type Operation = 'add' | 'subtract' | 'multiply' | 'divide';

const gameState = ref<GameState>('idle');
const score = ref(0);
const timeLeft = ref(60);
const userAnswer = ref('');
const answerInput = ref();
const timer = ref<number>();

const settings = ref<{
  difficulty: Difficulty;
  operations: Operation[];
}>({
  difficulty: 'medium',
  operations: ['add', 'subtract', 'multiply']
});

const currentQuestion = ref<{ question: string; answer: number }>({
  question: '',
  answer: 0
});

const correctCount = ref(0);
const totalCount = ref(0);

const progressPercentage = computed(() => ((60 - timeLeft.value) / 60) * 100);
const progressColor = computed(() => {
  if (timeLeft.value <= 10) return '#f56c6c';
  if (timeLeft.value <= 30) return '#e6a23c';
  return '#67c23a';
});

const accuracy = computed(() => {
  if (totalCount.value === 0) return 0;
  return Math.round((correctCount.value / totalCount.value) * 100);
});

function generateQuestion(): { question: string; answer: number } {
  const difficulty = settings.value.difficulty;
  const operations = settings.value.operations;
  const operation = operations[Math.floor(Math.random() * operations.length)];

  let num1: number, num2: number, answer: number, question: string;

  const ranges = {
    easy: { min: 1, max: 10 },
    medium: { min: 1, max: 20 },
    hard: { min: 1, max: 50 }
  };

  const range = ranges[difficulty];

  switch (operation) {
    case 'add':
      num1 = randomInt(range.min, range.max);
      num2 = randomInt(range.min, range.max);
      answer = num1 + num2;
      question = `${num1} + ${num2} = ?`;
      break;
    case 'subtract':
      num1 = randomInt(range.min, range.max);
      num2 = randomInt(range.min, num1);
      answer = num1 - num2;
      question = `${num1} - ${num2} = ?`;
      break;
    case 'multiply':
      num1 = randomInt(range.min, difficulty === 'easy' ? 10 : difficulty === 'medium' ? 12 : 15);
      num2 = randomInt(range.min, difficulty === 'easy' ? 10 : difficulty === 'medium' ? 12 : 15);
      answer = num1 * num2;
      question = `${num1} × ${num2} = ?`;
      break;
    case 'divide':
      num2 = randomInt(range.min, difficulty === 'easy' ? 10 : difficulty === 'medium' ? 12 : 15);
      answer = randomInt(range.min, range.max);
      num1 = num2 * answer;
      question = `${num1} ÷ ${num2} = ?`;
      break;
    default:
      num1 = randomInt(range.min, range.max);
      num2 = randomInt(range.min, range.max);
      answer = num1 + num2;
      question = `${num1} + ${num2} = ?`;
  }

  return { question, answer };
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function startGame() {
  gameState.value = 'playing';
  score.value = 0;
  timeLeft.value = 60;
  correctCount.value = 0;
  totalCount.value = 0;
  userAnswer.value = '';

  generateNewQuestion();

  nextTick(() => {
    answerInput.value?.focus();
  });

  timer.value = window.setInterval(() => {
    timeLeft.value--;
    if (timeLeft.value <= 0) {
      endGame();
    }
  }, 1000);
}

function generateNewQuestion() {
  currentQuestion.value = generateQuestion();
}

function submitAnswer() {
  if (userAnswer.value.trim() === '') return;

  totalCount.value++;
  const answerNum = parseFloat(userAnswer.value);

  if (answerNum === currentQuestion.value.answer) {
    correctCount.value++;
    // Calculate score based on difficulty and time left
    const difficultyBonus = { easy: 1, medium: 2, hard: 3 }[settings.value.difficulty];
    score.value += 10 * difficultyBonus;
  }

  userAnswer.value = '';
  generateNewQuestion();
}

function endGame() {
  clearInterval(timer.value);
  gameState.value = 'result';

  // Save record
  const record: db.GameRecord = {
    gameType: 'speed-calc',
    score: score.value,
    correctCount: correctCount.value,
    totalCount: totalCount.value,
    duration: 60,
    timestamp: Date.now()
  };

  progressStore.saveRecord(record);
}

onMounted(() => {
  if (settings.value.operations.length === 0) {
    settings.value.operations = ['add', 'subtract', 'multiply'];
  }
});
</script>

<style scoped>
.speed-calc-view {
  max-width: 600px;
  margin: 0 auto;
  position: relative;
}

.back-btn {
  position: absolute;
  top: -60px;
  left: 0;
  z-index: 10;
}

.game-card {
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.95);
  animation: slideUp 0.3s ease;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.start-screen,
.result-screen {
  text-align: center;
  padding: 20px;
}

.game-icon {
  font-size: 80px;
  margin-bottom: 20px;
}

.start-screen h1,
.result-screen h1 {
  font-size: 32px;
  margin-bottom: 10px;
  color: #333;
}

.description {
  font-size: 16px;
  color: #666;
  margin-bottom: 30px;
}

.settings-form {
  text-align: left;
  margin-bottom: 30px;
}

.start-btn {
  width: 200px;
  height: 50px;
  font-size: 18px;
}

.playing {
  padding: 30px;
}

.game-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 40px;
  font-size: 24px;
  font-weight: bold;
}

.timer,
.score {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  border-radius: 12px;
  background: #f5f7fa;
}

.timer.warning {
  color: #f56c6c;
  animation: pulse 1s infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.6;
  }
}

.question-container {
  text-align: center;
  margin-bottom: 40px;
}

.question {
  font-size: 48px;
  font-weight: bold;
  color: #333;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: scale(0.9);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.answer-input {
  margin-bottom: 30px;
}

.answer-input :deep(.el-input__inner) {
  font-size: 32px;
  text-align: center;
  height: 60px;
  border-radius: 12px;
}

.progress-bar :deep(.el-progress__text) {
  display: none;
}

.result-icon {
  font-size: 80px;
  margin-bottom: 20px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
  margin: 30px 0;
}

.stat-item {
  padding: 20px;
  border-radius: 12px;
  background: #f5f7fa;
}

.stat-value {
  font-size: 32px;
  font-weight: bold;
  color: #667eea;
}

.stat-label {
  font-size: 14px;
  color: #999;
  margin-top: 8px;
}

.result-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
}
</style>
