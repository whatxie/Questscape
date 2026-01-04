<template>
  <div class="practice-view">
    <el-card v-if="!currentSession">
      <template #header>
        <div class="card-header">
          <span>刷题练习</span>
        </div>
      </template>

      <!-- 选择刷题模式 -->
      <el-row :gutter="20" class="mode-select">
        <el-col :span="12">
          <el-card class="mode-card" shadow="hover" @click="selectMode('sequential')">
            <div class="mode-icon">
              <el-icon size="40"><Sort /></el-icon>
            </div>
            <h3>顺序刷题</h3>
            <p>按题库原始顺序逐题练习</p>
          </el-card>
        </el-col>
        <el-col :span="12">
          <el-card class="mode-card" shadow="hover" @click="selectMode('random')">
            <div class="mode-icon">
              <el-icon size="40"><Shuffle /></el-icon>
            </div>
            <h3>随机刷题</h3>
            <p>从题库中随机抽取题目</p>
          </el-card>
        </el-col>
        <el-col :span="12">
          <el-card class="mode-card" shadow="hover" @click="selectMode('exam')">
            <div class="mode-icon">
              <el-icon size="40"><Clock /></el-icon>
            </div>
            <h3>模拟考试</h3>
            <p>限时考试模式，自动计分</p>
          </el-card>
        </el-col>
        <el-col :span="12">
          <el-card class="mode-card" shadow="hover" @click="selectMode('mistake')">
            <div class="mode-icon">
              <el-icon size="40"><Warning /></el-icon>
            </div>
            <h3>错题重刷</h3>
            <p>针对错题本进行专项练习</p>
          </el-card>
        </el-col>
      </el-row>
    </el-card>

    <!-- 刷题界面 -->
    <el-card v-else class="practice-session">
      <el-row :gutter="20">
        <!-- 左侧：题目区域 -->
        <el-col :span="16">
          <el-descriptions :column="2" border style="margin-bottom: 20px">
            <el-descriptions-item label="当前进度">{{ currentIndex + 1 }} / {{ totalQuestions }}</el-descriptions-item>
            <el-descriptions-item label="答题时长">{{ formatTime(timeSpent) }}</el-descriptions-item>
            <el-descriptions-item label="题型">{{ currentQuestion?.type }}</el-descriptions-item>
            <el-descriptions-item label="难度">{{ currentQuestion?.difficulty }}</el-descriptions-item>
          </el-descriptions>

          <div class="question-display">
            <h3>{{ currentQuestion?.content }}</h3>

            <!-- 单选题/多选题 -->
            <div v-if="currentQuestion?.type === '单选题' || currentQuestion?.type === '多选题'" class="options">
              <el-radio-group v-if="currentQuestion?.type === '单选题'" v-model="userAnswer">
                <el-radio value="A">A. {{ currentQuestion.options?.A }}</el-radio>
                <el-radio value="B">B. {{ currentQuestion.options?.B }}</el-radio>
                <el-radio value="C" v-if="currentQuestion.options?.C">C. {{ currentQuestion.options?.C }}</el-radio>
                <el-radio value="D" v-if="currentQuestion.options?.D">D. {{ currentQuestion.options?.D }}</el-radio>
              </el-radio-group>
              <el-checkbox-group v-else v-model="multiAnswer">
                <el-checkbox value="A">A. {{ currentQuestion.options?.A }}</el-checkbox>
                <el-checkbox value="B">B. {{ currentQuestion.options?.B }}</el-checkbox>
                <el-checkbox value="C" v-if="currentQuestion.options?.C">C. {{ currentQuestion.options?.C }}</el-checkbox>
                <el-checkbox value="D" v-if="currentQuestion.options?.D">D. {{ currentQuestion.options?.D }}</el-checkbox>
              </el-checkbox-group>
            </div>

            <!-- 判断题 -->
            <div v-else-if="currentQuestion?.type === '判断题'" class="options">
              <el-radio-group v-model="userAnswer">
                <el-radio value="A">A. 正确</el-radio>
                <el-radio value="B">B. 错误</el-radio>
              </el-radio-group>
            </div>

            <!-- 填空题 -->
            <div v-else-if="currentQuestion?.type === '填空题'" class="options">
              <el-input v-model="userAnswer" placeholder="请输入答案" />
            </div>

            <!-- 答题结果 -->
            <div v-if="answerResult" class="answer-result">
              <el-alert
                :type="answerResult.isCorrect ? 'success' : 'error'"
                :title="answerResult.isCorrect ? '回答正确！' : '回答错误'"
                :closable="false"
              >
                <template #default>
                  <div v-if="!answerResult.isCorrect">
                    <p>正确答案：{{ answerResult.correctAnswer }}</p>
                  </div>
                  <div v-if="answerResult.analysis">
                    <p><strong>解析：</strong>{{ answerResult.analysis }}</p>
                  </div>
                </template>
              </el-alert>
            </div>
          </div>
        </el-col>

        <!-- 右侧：操作区域 -->
        <el-col :span="8">
          <div class="action-panel">
            <h4>操作面板</h4>
            
            <div v-if="!answerResult" class="submit-actions">
              <el-button type="primary" @click="submitAnswer" :loading="loading" style="width: 100%">
                提交答案
              </el-button>
              <el-button @click="skipQuestion" style="width: 100%; margin-top: 10px">
                跳过此题
              </el-button>
            </div>
            
            <div v-else class="next-actions">
              <el-button type="primary" @click="nextQuestion" :loading="loading" style="width: 100%">
                下一题
              </el-button>
              <el-button type="success" @click="finishButton" style="width: 100%; margin-top: 10px">
                结束练习
              </el-button>
            </div>

            <div class="quick-tags">
              <h4>标记</h4>
              <el-button
                :type="mark === 'uncertain' ? 'warning' : 'default'"
                @click="markQuestion('uncertain')"
                style="width: 100%; margin-bottom: 10px"
              >
                <el-icon><QuestionFilled /></el-icon>
                不确定
              </el-button>
              <el-button
                :type="mark === 'review' ? 'danger' : 'default'"
                @click="markQuestion('review')"
                style="width: 100%"
              >
                <el-icon><Star /></el-icon>
                需复习
              </el-button>
            </div>
          </div>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { usePracticeStore } from '@/stores/usePracticeStore';
import { useQuestionBankStore } from '@/stores/useQuestionBankStore';
import { ElMessage } from 'element-plus';

const practiceStore = usePracticeStore();
const questionBankStore = useQuestionBankStore();
const {
  currentSession,
  currentQuestion,
  currentIndex,
  totalQuestions,
  loading,
  timeSpent,
  startPractice,
  submitAnswer: storeSubmitAnswer,
  getNextQuestion,
  finishPractice,
  startTimer,
  resetState
} = practiceStore;

const { banks } = questionBankStore;

const userAnswer = ref('');
const multiAnswer = ref([]);
const answerResult = ref(null);
const mark = ref('');

async function selectMode(mode) {
  if (banks.length === 0) {
    ElMessage.warning('请先创建题库');
    return;
  }

  // 这里应该弹出选择题库的对话框
  // 简化版：使用第一个题库
  const bank = banks[0];
  
  let questionCount = undefined;
  let duration = undefined;

  if (mode === 'random' || mode === 'exam') {
    questionCount = 10; // 默认抽取10题
  }

  if (mode === 'exam') {
    duration = 60; // 默认60分钟
  }

  const result = await startPractice(mode, bank.id, questionCount, duration);
  
  if (result.success) {
    startTimer();
    resetQuestionState();
  } else {
    ElMessage.error(result.error?.message || '启动刷题失败');
  }
}

async function submitAnswer() {
  let answer = userAnswer.value;
  if (currentQuestion.value?.type === '多选题') {
    answer = multiAnswer.value.sort().join('');
  }

  if (!answer) {
    ElMessage.warning('请先选择或输入答案');
    return;
  }

  const result = await storeSubmitAnswer(answer, mark.value);
  answerResult.value = result;
}

function skipQuestion() {
  mark.value = 'skip';
  submitAnswer();
}

async function nextQuestion() {
  const result = await getNextQuestion();
  if (result.success) {
    if (result.isFinished) {
      finishPractice();
    } else {
      resetQuestionState();
    }
  }
}

function finishButton() {
  finishPractice();
}

function markQuestion(type) {
  if (mark.value === type) {
    mark.value = '';
  } else {
    mark.value = type;
  }
}

function resetQuestionState() {
  userAnswer.value = '';
  multiAnswer.value = [];
  answerResult.value = null;
  mark.value = '';
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
}
</script>

<style scoped>
.practice-view {
  height: 100%;
  overflow-y: auto;
}

.card-header {
  font-size: 18px;
  font-weight: bold;
}

.mode-select {
  margin-top: 20px;
}

.mode-card {
  text-align: center;
  cursor: pointer;
  transition: all 0.3s;
  margin-bottom: 20px;
}

.mode-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2);
}

.mode-icon {
  color: #409EFF;
  margin-bottom: 10px;
}

.mode-card h3 {
  margin: 10px 0;
}

.mode-card p {
  color: #909399;
  margin: 0;
}

.question-display h3 {
  margin-bottom: 20px;
  font-size: 18px;
  line-height: 1.6;
}

.options {
  margin: 20px 0;
}

.options .el-radio,
.options .el-checkbox {
  display: block;
  margin-bottom: 15px;
  padding: 12px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  transition: all 0.3s;
}

.options .el-radio:hover,
.options .el-checkbox:hover {
  background-color: #f5f7fa;
}

.answer-result {
  margin-top: 20px;
}

.answer-result p {
  margin: 5px 0;
}

.action-panel {
  position: sticky;
  top: 20px;
}

.action-panel h4 {
  margin-bottom: 15px;
  padding-bottom: 10px;
  border-bottom: 1px solid #e4e7ed;
}

.submit-actions,
.next-actions {
  margin-bottom: 20px;
}

.quick-tags {
  margin-top: 30px;
}

.quick-tags h4 {
  margin-bottom: 15px;
}
</style>