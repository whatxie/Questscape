/**
 * 刷题服务
 * 提供刷题模式功能：顺序刷题、随机刷题、模拟考试、错题重刷
 */

const { getDatabase } = require('../database/db-init');
const { v4: uuidv4 } = require('crypto');

// 存储当前刷题会话信息
const sessions = new Map();

/**
 * 生成会话ID
 */
function generateSessionId() {
  return Buffer.from(`${Date.now()}-${Math.random()}`).toString('base64').slice(0, 32);
}

/**
 * 开始刷题
 */
async function startPractice({ mode, bankId, questionCount, duration, knowledgePoint }) {
  try {
    const db = getDatabase();
    let questions = [];
    
    if (mode === 'sequential') {
      // 顺序刷题
      let sql = 'SELECT id, content, type, option_a, option_b, option_c, option_d FROM questions WHERE bank_id = ?';
      const params = [bankId];
      
      if (knowledgePoint) {
        sql += ' AND knowledge_point = ?';
        params.push(knowledgePoint);
      }
      
      sql += ' ORDER BY id';
      
      questions = db.prepare(sql).all(...params).map(q => ({
        ...q,
        options: { A: q.option_a, B: q.option_b, C: q.option_c, D: q.option_d }
      }));
      
    } else if (mode === 'random') {
      // 随机刷题
      let sql = 'SELECT id, content, type, option_a, option_b, option_c, option_d FROM questions WHERE bank_id = ?';
      const params = [bankId];
      
      if (knowledgePoint) {
        sql += ' AND knowledge_point = ?';
        params.push(knowledgePoint);
      }
      
      const allQuestions = db.prepare(sql).all(...params).map(q => ({
        ...q,
        options: { A: q.option_a, B: q.option_b, C: q.option_c, D: q.option_d }
      }));
      
      // 随机抽取指定数量的题目
      questions = shuffleArray(allQuestions).slice(0, questionCount || allQuestions.length);
      
    } else if (mode === 'exam') {
      // 模拟考试：随机抽取题目
      let sql = 'SELECT id, content, type, option_a, option_b, option_c, option_d FROM questions WHERE bank_id = ?';
      const allQuestions = db.prepare(sql).all(bankId).map(q => ({
        ...q,
        options: { A: q.option_a, B: q.option_b, C: q.option_c, D: q.option_d }
      }));
      
      questions = shuffleArray(allQuestions).slice(0, questionCount || allQuestions.length);
      
    } else if (mode === 'mistake') {
      // 错题重刷
      let sql = `
        SELECT q.id, q.content, q.type, q.option_a, q.option_b, q.option_c, q.option_d
        FROM mistakes m
        JOIN questions q ON m.question_id = q.id
        WHERE 1=1
      `;
      const params = [];
      
      if (bankId) {
        sql += ' AND m.bank_id = ?';
        params.push(bankId);
      }
      
      if (knowledgePoint) {
        sql += ' AND q.knowledge_point = ?';
        params.push(knowledgePoint);
      }
      
      sql += ' ORDER BY m.wrong_count DESC';
      
      let allQuestions = db.prepare(sql).all(...params).map(q => ({
        ...q,
        options: { A: q.option_a, B: q.option_b, C: q.option_c, D: q.option_d }
      }));
      
      // 如果是随机模式，则打乱顺序
      if (Math.random() > 0.5) {
        allQuestions = shuffleArray(allQuestions);
      }
      
      questions = allQuestions.slice(0, questionCount || allQuestions.length);
    }
    
    if (questions.length === 0) {
      return {
        success: false,
        error: {
          code: 'NO_QUESTIONS',
          message: '没有找到符合条件的题目'
        }
      };
    }
    
    // 创建刷题会话
    const sessionId = generateSessionId();
    sessions.set(sessionId, {
      mode,
      bankId,
      questions,
      currentIndex: 0,
      answers: new Map(),
      correctCount: 0,
      wrongCount: 0,
      skippedCount: 0,
      startTime: Date.now(),
      duration: duration || 0 // 考试模式限时（分钟）
    });
    
    return {
      success: true,
      sessionId,
      questions: [questions[0]],
      total: questions.length,
      currentIndex: 0
    };
  } catch (error) {
    console.error('启动刷题失败:', error);
    throw error;
  }
}

/**
 * 提交答案
 */
async function submitAnswer({ sessionId, questionId, userAnswer, timeSpent, mark }) {
  try {
    const db = getDatabase();
    const session = sessions.get(sessionId);
    
    if (!session) {
      return {
        success: false,
        error: {
          code: 'INVALID_SESSION',
          message: '刷题会话不存在'
        }
      };
    }
    
    // 获取正确答案和题目信息
    const question = db.prepare('SELECT id, answer, analysis FROM questions WHERE id = ?').get(questionId);
    
    if (!question) {
      return {
        success: false,
        error: {
          code: 'QUESTION_NOT_FOUND',
          message: '题目不存在'
        }
      };
    }
    
    // 判断答案是否正确
    const isCorrect = checkAnswer(userAnswer, question.answer);
    
    // 记录答题结果
    const answerRecord = {
      questionId,
      userAnswer,
      isCorrect,
      timeSpent: timeSpent || 0,
      answerTime: new Date().toISOString(),
      mark
    };
    
    session.answers.set(questionId, answerRecord);
    
    if (isCorrect) {
      session.correctCount++;
    } else {
      session.wrongCount++;
      
      // 自动记录到错题本
      await recordMistake(questionId, session.bankId);
    }
    
    if (mark === 'skip') {
      session.skippedCount++;
    }
    
    // 保存到数据库
    db.prepare(`
      INSERT INTO practice_records (question_id, session_id, user_answer, is_correct, time_spent, mark)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(questionId, sessionId, userAnswer, isCorrect ? 1 : 0, timeSpent || 0, mark || '');
    
    return {
      success: true,
      isCorrect,
      correctAnswer: question.answer,
      analysis: question.analysis
    };
  } catch (error) {
    console.error('提交答案失败:', error);
    throw error;
  }
}

/**
 * 获取下一题
 */
async function getNextQuestion({ sessionId }) {
  try {
    const session = sessions.get(sessionId);
    
    if (!session) {
      return {
        success: false,
        error: {
          code: 'INVALID_SESSION',
          message: '刷题会话不存在'
        }
      };
    }
    
    session.currentIndex++;
    
    if (session.currentIndex >= session.questions.length) {
      // 已经是最后一题
      return {
        success: true,
        question: null,
        isFinished: true
      };
    }
    
    return {
      success: true,
      question: session.questions[session.currentIndex],
      index: session.currentIndex,
      total: session.questions.length
    };
  } catch (error) {
    console.error('获取下一题失败:', error);
    throw error;
  }
}

/**
 * 完成刷题
 */
async function finishPractice({ sessionId }) {
  try {
    const session = sessions.get(sessionId);
    
    if (!session) {
      return {
        success: false,
        error: {
          code: 'INVALID_SESSION',
          message: '刷题会话不存在'
        }
      };
    }
    
    const endTime = Date.now();
    const timeSpent = Math.floor((endTime - session.startTime) / 1000); // 秒
    
    const result = {
      mode: session.mode,
      total: session.questions.length,
      correctCount: session.correctCount,
      wrongCount: session.wrongCount,
      skippedCount: session.skippedCount,
      correctRate: session.questions.length > 0 
        ? Math.round((session.correctCount / session.questions.length) * 100) 
        : 0,
      timeSpent
    };
    
    // 清理会话
    sessions.delete(sessionId);
    
    return {
      success: true,
      ...result
    };
  } catch (error) {
    console.error('完成刷题失败:', error);
    throw error;
  }
}

/**
 * 判断答案是否正确
 */
function checkAnswer(userAnswer, correctAnswer) {
  // 去除空格并统一大小写进行比较
  const cleanUserAnswer = userAnswer.replace(/\s/g, '').toUpperCase();
  const cleanCorrectAnswer = correctAnswer.replace(/\s/g, '').toUpperCase();
  
  return cleanUserAnswer === cleanCorrectAnswer;
}

/**
 * 数组打乱
 */
function shuffleArray(array) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * 记录错题到错题本
 */
async function recordMistake(questionId, bankId) {
  try {
    const db = getDatabase();
    
    // 检查是否已存在于错题本
    const existing = db.prepare('SELECT id FROM mistakes WHERE question_id = ?').get(questionId);
    
    if (existing) {
      // 更新答错次数
      db.prepare('UPDATE mistakes SET wrong_count = wrong_count + 1 WHERE question_id = ?').run(questionId);
    } else {
      // 添加到错题本
      db.prepare('INSERT INTO mistakes (question_id, bank_id) VALUES (?, ?)').run(questionId, bankId);
    }
  } catch (error) {
    console.error('记录错题失败:', error);
    // 不抛出错误，因为这是非关键操作
  }
}

module.exports = {
  startPractice,
  submitAnswer,
  getNextQuestion,
  finishPractice
};