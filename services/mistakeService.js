/**
 * 错题本管理服务
 * 提供错题本的查询和管理功能
 */

const { getDatabase } = require('../database/db-init');

/**
 * 获取错题列表
 */
async function getMistakeList({ knowledgePoint, page = 1, pageSize = 20 }) {
  try {
    const db = getDatabase();
    
    // 构建查询条件
    let conditions = [];
    let values = [];
    
    if (knowledgePoint) {
      conditions.push('q.knowledge_point = ?');
      values.push(knowledgePoint);
    }
    
    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const offset = (page - 1) * pageSize;
    
    // 查询错题总数
    const countStmt = db.prepare(`
      SELECT COUNT(*) as total
      FROM mistakes m
      JOIN questions q ON m.question_id = q.id
      ${whereClause}
    `);
    const countResult = countStmt.get(...values);
    
    // 查询错题列表
    const listStmt = db.prepare(`
      SELECT 
        m.id as mistake_id,
        m.question_id,
        m.bank_id,
        m.first_wrong_time,
        m.wrong_count,
        m.recent_review_time,
        m.review_correct_count,
        m.is_resolved,
        q.content,
        q.type,
        q.option_a,
        q.option_b,
        q.option_c,
        q.option_d,
        q.answer,
        q.analysis,
        q.knowledge_point,
        q.difficulty,
        qb.name as bank_name
      FROM mistakes m
      JOIN questions q ON m.question_id = q.id
      JOIN question_banks qb ON m.bank_id = qb.id
      ${whereClause}
      ORDER BY m.wrong_count DESC, m.first_wrong_time DESC
      LIMIT ? OFFSET ?
    `);
    
    const mistakes = listStmt.all(...values, pageSize, offset);
    
    // 格式化返回数据
    const formattedMistakes = mistakes.map(m => ({
      id: m.mistake_id,
      question: {
        id: m.question_id,
        bankId: m.bank_id,
        bankName: m.bank_name,
        content: m.content,
        type: m.type,
        answer: m.answer,
        analysis: m.analysis,
        knowledgePoint: m.knowledge_point,
        difficulty: m.difficulty,
        options: {
          A: m.option_a,
          B: m.option_b,
          C: m.option_c,
          D: m.option_d
        }
      },
      firstWrongTime: m.first_wrong_time,
      wrongCount: m.wrong_count,
      recentReviewTime: m.recent_review_time,
      reviewCorrectCount: m.review_correct_count,
      isResolved: m.is_resolved === 1
    }));
    
    return {
      success: true,
      mistakes: formattedMistakes,
      total: countResult.total,
      page,
      pageSize
    };
  } catch (error) {
    console.error('查询错题列表失败:', error);
    throw error;
  }
}

/**
 * 移除错题
 */
async function removeMistake({ mistakeId }) {
  try {
    const db = getDatabase();
    
    const stmt = db.prepare('DELETE FROM mistakes WHERE id = ?');
    stmt.run(mistakeId);
    
    return { success: true };
  } catch (error) {
    console.error('移除错题失败:', error);
    throw error;
  }
}

/**
 * 更新错题重刷记录（答对时调用）
 */
async function updateMistakeReview({ questionId, isCorrect }) {
  try {
    const db = getDatabase();
    
    if (isCorrect) {
      // 答对：增加重刷正确次数
      db.prepare(`
        UPDATE mistakes
        SET review_correct_count = review_correct_count + 1,
            recent_review_time = datetime('now', 'localtime')
        WHERE question_id = ?
      `).run(questionId);
      
      // 如果重刷正确次数超过阈值（例如3次），标记为已解决
      db.prepare(`
        UPDATE mistakes
        SET is_resolved = 1
        WHERE question_id = ? AND review_correct_count >= 3
      `).run(questionId);
    }
    
    return { success: true };
  } catch (error) {
    console.error('更新错题记录失败:', error);
    throw error;
  }
}

module.exports = {
  getMistakeList,
  removeMistake,
  updateMistakeReview
};