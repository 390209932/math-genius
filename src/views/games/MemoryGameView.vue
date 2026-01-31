<template>
  <div class="memory-game-view">
    <el-button @click="$router.back()" class="back-btn" :icon="ArrowLeft" circle />

    <!-- Start Screen -->
    <el-card v-if="gameState === 'idle'" class="game-card">
      <div class="start-screen">
        <div class="game-icon">🧠</div>
        <h1>数字记忆挑战</h1>
        <p class="description">记住显示的数字序列并准确输入！</p>

        <el-form :model="settings" label-width="100px" class="settings-form">
          <el-form-item label="起始长度">
            <el-slider v-model="settings.startLength" :min="3" :max="8" :marks="{ 3: '3', 5: '5', 8: '8' }" />
          </el-form-item>
          <el-form-item label="显示时间">
            <el-radio-group v-model="settings.displayTime">
              <el-radio-button :label="1000">1秒</el-radio-button>
              <el-radio-button :label="2000">2秒</el-radio-button>
              <el-radio-button :label="3000">3秒</el-radio-button>
            </el-radio-group>
          </el-form-item>
        </el-form>

        <el-button type="primary" size="large" @click="startGame" class="start-btn">
          开始游戏
        </el-button>
      </div>
    </el-card>

    <!-- Memorize Screen -->
    <el-card v-else-if="gameState === 'memorize'" class="game-card memorize">
      <div class="memorize-screen">
        <div class="level-indicator">
          第 {{ currentLevel }} 关 - 长度: {{ currentSequence.length }} 位数字
        </div>
        <div class="number-display">
          {{ maskedNumber }}
        </div>
        <div class="countdown">
          <el-progress type="circle" :percentage="countdownPercentage" :width="120" />
        </div>
      </div>
    </el-card>

    <!-- Input Screen -->
    <el-card v-else-if="gameState === 'input'" class="game-card input">
      <div class="input-screen">
        <div class="level-indicator">
          第 {{ currentLevel }} 关 - 请输入刚才的数字
        </div>

        <el-input
          v-model="userAnswer"
          size="large"
          placeholder="输入你记住的数字"
          @keyup.enter="submitAnswer"
          ref="answerInput"
          maxlength="20"
          class="answer-input"
        />

        <div class="hint">
          提示：长度为 {{ currentSequence.length }} 位
        </div>

        <el-button type="primary" size="large" @click="submitAnswer" class="submit-btn">
          确认
        </el-button>
      </div>
    </el-card>

    <!-- Result Screen -->
    <el-card v-else-if="gameState === 'result'" class="game-card">
      <div class="result-screen">
        <div class="result-icon">{{ won ? '🎉' : '😢' }}</div>
        <h1>{{ won ? '恭喜通关！' : '游戏结束' }}</h1>

        <div v-if="!won" class="correct-answer">
          正确答案：{{ correctAnswerDisplay }}
        </div>

        <div class="stats-grid">
          <div class="stat-item">
            <div class="stat-value">{{ score }}</div>
            <div class="stat-label">得分</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ currentLevel }}</div>
            <div class="stat-label">关卡</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ maxSequenceLength }}</div>
            <div class="stat-label">最大长度</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ correctCount }}/{{ totalCount }}</div>
            <div class="stat-label">正确/总数</div>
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
import { ArrowLeft, RefreshRight, Back } from '@element-plus/icons-vue';
import { useProgressStore } from '../../stores/progress';
import * as db from '../../database';

const progressStore = useProgressStore();

type GameState = 'idle' | 'memorize' | 'input' | 'result';

const gameState = ref<GameState>('idle');
const currentLevel = ref(1);
const score = ref(0);
const currentSequence = ref<number[]>([]);
const userAnswer = ref('');
const answerInput = ref();

const won = ref(false);
const correctCount = ref(0);
const totalCount = ref(0);
const maxSequenceLength = ref(0);

const settings = ref<{
  startLength: number;
  displayTime: number;
}>({
  startLength: 5,
  displayTime: 2000
});

const countdownPercentage = ref(100);
let countdownTimer: number | null = null;

const maskedNumber = computed(() => {
  return currentSequence.value.join('');
});

const correctAnswerDisplay = computed(() => {
  return currentSequence.value.join('');
});

function generateSequence(length: number): number[] {
  const sequence: number[] = [];
  for (let i = 0; i < length; i++) {
    sequence.push(Math.floor(Math.random() * 10));
  }
  return sequence;
}

function startGame() {
  gameState.value = 'memorize';
  currentLevel.value = 1;
  score.value = 0;
  correctCount.value = 0;
  totalCount.value = 0;
  maxSequenceLength.value = 0;

  startLevel();
}

function startLevel() {
  const length = settings.value.startLength + currentLevel.value - 1;
  currentSequence.value = generateSequence(length);
  maxSequenceLength.value = Math.max(maxSequenceLength.value, length);

  gameState.value = 'memorize';
  userAnswer.value = '';

  // Countdown animation
  countdownPercentage.value = 100;
  const interval = 20;
  const steps = settings.value.displayTime / interval;
  let currentStep = 0;

  countdownTimer = window.setInterval(() => {
    currentStep++;
    countdownPercentage.value = ((steps - currentStep) / steps) * 100;

    if (currentStep >= steps) {
      if (countdownTimer) clearInterval(countdownTimer);
      showInputScreen();
    }
  }, interval);
}

function showInputScreen() {
  gameState.value = 'input';
  nextTick(() => {
    answerInput.value?.focus();
  });
}

function submitAnswer() {
  if (userAnswer.value.trim() === '') return;

  totalCount.value++;
  const isCorrect = userAnswer.value === currentSequence.value.join('');

  if (isCorrect) {
    correctCount.value++;
    score.value += currentLevel.value * 10 * currentSequence.value.length;
    currentLevel.value++;

    if (currentLevel.value > 10) {
      endGame(true);
    } else {
      startLevel();
    }
  } else {
    endGame(false);
  }
}

function endGame(isWon: boolean) {
  if (countdownTimer) clearInterval(countdownTimer);
  won.value = isWon;
  gameState.value = 'result';

  // Save record
  const record: db.GameRecord = {
    gameType: 'memory',
    score: score.value,
    correctCount: correctCount.value,
    totalCount: totalCount.value,
    duration: 0, // Not time-based
    timestamp: Date.now()
  };

  progressStore.saveRecord(record);
}

onMounted(() => {
  // Initialize settings
});
</script>

<style scoped>
.memory-game-view {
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
  min-height: 400px;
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
  padding: 0 40px;
}

.start-btn {
  width: 200px;
  height: 50px;
  font-size: 18px;
}

.memorize-screen,
.input-screen {
  text-align: center;
  padding: 40px 20px;
  min-height: 350px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.level-indicator {
  font-size: 20px;
  color: #666;
  margin-bottom: 40px;
}

.number-display {
  font-size: 56px;
  font-weight: bold;
  letter-spacing: 8px;
  color: #667eea;
  margin-bottom: 50px;
  animation: scaleIn 0.3s ease;
}

@keyframes scaleIn {
  from {
    opacity: 0;
    transform: scale(0.5);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.countdown {
  display: flex;
  justify-content: center;
}

.answer-input {
  width: 100%;
  max-width: 400px;
  margin-bottom: 20px;
}

.answer-input :deep(.el-input__inner) {
  font-size: 32px;
  text-align: center;
  height: 60px;
  border-radius: 12px;
  letter-spacing: 4px;
}

.hint {
  font-size: 16px;
  color: #999;
  margin-bottom: 30px;
}

.submit-btn {
  width: 200px;
  height: 50px;
  font-size: 18px;
}

.result-icon {
  font-size: 80px;
  margin-bottom: 20px;
}

.correct-answer {
  font-size: 24px;
  color: #f56c6c;
  margin-bottom: 20px;
  padding: 15px;
  background: #fef0f0;
  border-radius: 8px;
  letter-spacing: 4px;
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
