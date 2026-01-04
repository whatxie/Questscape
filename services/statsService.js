/**
 * 统计服务
 * 提供学习数据统计和报表功能
 */

const { getDatabase } = require('../database/db-init');

/**
 * 获取整体统计
 */
async function getOverallStats() {
  try {
    const db = getDatabase();
    
    // 统计总答题数、正确数、错误数
    const answerStats = db.prepare(`
      SELECT 
        COUNT(*) as total_count,
        SUM(CASE WHEN is_correct = 1 THEN 1 ELSE 0 END) as correct_count,
        SUM(CASE WHEN is_correct = 0 THEN 1 ELSE 0 END) as wrong_count
      FROM practice_records
    `).get();
    
    const totalCount = answerStats.total_count || 0;
    const correctCount = answerStats.correct_count || 0;
    const wrongCount = answerStats.wrong_count || 0;
    const correctRate = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
    
    // 统计学习时长（秒）
    const timeStats = db.prepare('SELECT SUM(time_spent) as total_time_spent FROM practice_records').get();
    const learningTime = Math.floor((timeStats.total_time_spent || 0) / 60); // 转换为分钟
    
    // 统计题库数量
    const bankStats = db.prepare('SELECT COUNT(*) as bank_count FROM question_banks').get();
    const bankCount = bankStats.bank_count || 0;
    
    // 统计题目总数
    const questionStats = db.prepare('SELECT COUNT(*) as question_count FROM questions').get();
    const questionCount = questionStats.question_count || 0;
    
    // 统计错题数量
    const mistakeStats = db.prepare('SELECT COUNT(*) as mistake_count FROM mistakes').get();
    const mistakeCount = mistakeStats.mistake_count || 0;
    
    return {
      success: true,
      stats: {
        totalCount,
        correctCount,
        wrongCount,
        correctRate,
        learningTime,
        bankCount,
        questionCount,
        mistakeCount
      }
    };
  } catch (error) {
    console.error('获取整体统计失败:', error);
    throw error;
  }
}

/**
 * 获取知识点统计
 */
async function getKnowledgePointStats() {
  try {
    const db = getDatabase();
    
    const stats = db.prepare(`
      SELECT 
        knowledge_point as name,
        COUNT(*) as total_count,
        SUM(CASE WHEN pr.is_correct = 1 THEN 1 ELSE 0 END) as correct_count
      FROM questions q
      LEFT JOIN practice_records pr ON q.id = pr.question_id
      WHERE q.knowledge_point != ''
      GROUP BY q.knowledge_point
      ORDER BY total_count DESC
    `).all();
    
    const knowledgePoints = stats.map(s => ({
      name: s.name || '未分类',
      totalCount: s.total_count,
      correctCount: s.correct_count || 0,
      correctRate: s.total_count > 0 ? Math.round(((s.correct_count || 0) / s.total_count) * 100) : 0
    }));
    
    return {
      success: true,
      knowledgePoints
    };
  } catch (error) {
    console.error('获取知识点统计失败:', error);
    throw error;
  }
}

/**
 * 获取题型统计
 */
async function getQuestionTypeStats() {
  try {
    const db = getDatabase();
    
    const stats = db.prepare(`
      SELECT 
        type as name,
        COUNT(*) as total_count,
        SUM(CASE WHEN pr.is_correct = 1 THEN 1 ELSE 0 END) as correct_count
      FROM questions q
      LEFT JOIN practice_records pr ON q.id = pr.question_id
      GROUP BY q.type
      ORDER BY total_count DESC
    `).all();
    
    const types = stats.map(s => ({
      name: s.name,
      totalCount: s.total_count,
      correctCount: s.correct_count || 0,
      correctRate: s.total_count > 0 ? Math.round(((s.correct_count || 0) / s.total_count) * 100) : 0
    }));
    
    return {
      success: true,
      types
    };
  } catch (error) {
    console.error('获取题型统计失败:', error);
    throw error;
  }
}

/**
 * 获取学习趋势数据（最近7天的答题数据）
 */
async function getLearningTrend() {
  try {
    const db = getDatabase();
    
    const stats = db.prepare(`
      SELECT 
        DATE(answer_time) as date,
        COUNT(*) as total_count,
        SUM(CASE WHEN is_correct = 1 THEN 1 ELSE 0 END) as correct_count
      FROM practice_records
      WHERE answer_time >= datetime('now', '-7 days')
      GROUP BY DATE(answer_time)
      ORDER BY date
    `).all();
    
    const trends = stats.map(s => ({
      date: s.date,
      totalCount: s.total_count,
      correctCount: s.correct_count || 0,
      correctRate: s.total_count > 0 ? Math.round(((s.correct_count || 0) / s.total_count) * 100) : 0
    }));
    
    return {
      success: true,
      trends
    };
  } catch (error) {
    console.error('获取学习趋势失败:', error);
    throw error;
  }
}

/**
 * 获取薄弱知识点
 */
async function getWeakKnowledgePoints() {
  try {
    const db = getDatabase();
    
    const stats = db.prepare(`
      SELECT 
        knowledge_point as name,
        COUNT(*) as total_count,
        SUM(CASE WHEN pr.is_correct = 1 THEN 1 ELSE 0 END) as correct_count
      FROM questions q
      LEFT JOIN practice_records pr ON q.id = pr.question_id
      WHERE q.knowledge_point != '' AND pr.question_id IS NOT NULL
      GROUP BY q.knowledge_point
      HAVING total_count > 5
      ORDER BY 
        (CAST(correct_count AS FLOAT) / total_count) ASC,
        total_count DESC
      LIMIT 5
    `).all();
    
    const weakPoints = stats.map(s => ({
      name: s.name || '未分类',
      totalCount: s.total_count,
      correctCount: s.correct_count || 0,
      correctRate: Math.round(((s.correct_count || 0) / s.total_count) * 100)
    }));
    
    return {
      success: true,
      weakPoints
    };
  } catch (error) {
    console.error('获取薄弱知识点失败:', error);
    throw error;
  }
}

module.exports = {
  getOverallStats,
  getKnowledgePointStats,
  getQuestionTypeStats,
  getLearningTrend,
  getWeakKnowledgePoints
};