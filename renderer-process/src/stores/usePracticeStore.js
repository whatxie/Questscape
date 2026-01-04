import { defineStore } from 'pinia';
import { ref } from 'vue';

export const usePracticeStore = defineStore('practice', () => {
  const currentSession = ref(null);
  const currentQuestion = ref(null);
  const currentIndex = ref(0);
  const totalQuestions = ref(0);
  const loading = ref(false);
  const timeSpent = ref(0);
  const timer = ref(null);

  /**
   * 开始刷题
   */
  async function startPractice(mode, bankId, questionCount, duration, knowledgePoint) {
    loading.value = true;
    try {
      const result = await window.electronAPI.practice.start({
        mode,
        bankId,
        questionCount,
        duration,
        knowledgePoint
      });

      if (result.success) {
        currentSession.value = result.sessionId;
        currentQuestion.value = result.questions[0];
        currentIndex.value = result.currentIndex;
        totalQuestions.value = result.total;
      }

      return result;
    } catch (error) {
      console.error('启动刷题失败:', error);
      return { success: false, error: { message: '启动刷题失败' } };
    } finally {
      loading.value = false;
    }
  }

  /**
   * 提交答案
   */
  async function submitAnswer(userAnswer, mark) {
    if (!currentSession.value) {
      return { success: false, error: { message: '当前没有刷题会话' } };
    }

    loading.value = true;
    try {
      const result = await window.electronAPI.practice.submit({
        sessionId: currentSession.value,
        questionId: currentQuestion.value.id,
        userAnswer,
        timeSpent: timeSpent.value,
        mark
      });

      return result;
    } catch (error) {
      console.error('提交答案失败:', error);
      return { success: false, error: { message: '提交答案失败' } };
    } finally {
      loading.value = false;
    }
  }

  /**
   * 获取下一题
   */
  async function getNextQuestion() {
    if (!currentSession.value) {
      return { success: false, error: { message: '当前没有刷题会话' } };
    }

    loading.value = true;
    try {
      const result = await window.electronAPI.practice.next({ sessionId: currentSession.value });

      if (result.success && result.question) {
        currentQuestion.value = result.question;
        currentIndex.value = result.index;
        resetTimer();
      }

      return result;
    } catch (error) {
      console.error('获取下一题失败:', error);
      return { success: false, error: { message: '获取下一题失败' } };
    } finally {
      loading.value = false;
    }
  }

  /**
   * 完成刷题
   */
  async function finishPractice() {
    loading.value = true;
    try {
      const result = await window.electronAPI.practice.finish({
        sessionId: currentSession.value
      });

      stopTimer();
      resetState();

      return result;
    } catch (error) {
      console.error('完成刷题失败:', error);
      return { success: false, error: { message: '完成刷题失败' } };
    } finally {
      loading.value = false;
    }
  }

  /**
   * 启动计时器
   */
  function startTimer() {
    stopTimer();
    timer.value = setInterval(() => {
      timeSpent.value++;
    }, 1000);
  }

  /**
   * 停止计时器
   */
  function stopTimer() {
    if (timer.value) {
      clearInterval(timer.value);
      timer.value = null;
    }
  }

  /**
   * 重置计时器
   */
  function resetTimer() {
    stopTimer();
    timeSpent.value = 0;
  }

  /**
   * 重置状态
   */
  function resetState() {
    currentSession.value = null;
    currentQuestion.value = null;
    currentIndex.value = 0;
    totalQuestions.value = 0;
    resetTimer();
  }

  return {
    currentSession,
    currentQuestion,
    currentIndex,
    totalQuestions,
    loading,
    timeSpent,
    startPractice,
    submitAnswer,
    getNextQuestion,
    finishPractice,
    startTimer,
    stopTimer,
    resetTimer,
    resetState
  };
});