/**
 * 题目管理服务
 * 提供题目的CRUD操作
 */

const { getDatabase } = require('../database/db-init');

/**
 * 创建题目
 */
async function createQuestion({ bankId, content, type, options, answer, analysis, knowledgePoint, difficulty, tags }) {
  try {
    const db = getDatabase();
    
    const stmt = db.prepare(`
      INSERT INTO questions (
        bank_id, content, type, option_a, option_b, option_c, option_d,
        answer, analysis, knowledge_point, difficulty, tags
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    const result = stmt.run(
      bankId,
      content,
      type,
      options?.A || '',
      options?.B || '',
      options?.C || '',
      options?.D || '',
      answer,
      analysis || '',
      knowledgePoint || '',
      difficulty || '中等',
      tags ? JSON.stringify(tags) : '[]'
    );
    
    // 更新题库题目计数
    const countStmt = db.prepare(`
      UPDATE question_banks
      SET question_count = question_count + 1
      WHERE id = ?
    `);
    countStmt.run(bankId);
    
    return {
      success: true,
      questionId: result.lastInsertRowid
    };
  } catch (error) {
    console.error('创建题目失败:', error);
    throw error;
  }
}

/**
 * 获取题目列表
 */
async function getQuestionList({ bankId, knowledgePoint, page = 1, pageSize = 20 }) {
  try {
    const db = getDatabase();
    
    // 构建查询条件
    let conditions = ['bank_id = ?'];
    let values = [bankId];
    
    if (knowledgePoint) {
      conditions.push('knowledge_point = ?');
      values.push(knowledgePoint);
    }
    
    const whereClause = conditions.join(' AND ');
    const offset = (page - 1) * pageSize;
    
    // 查询题目总数
    const countStmt = db.prepare(`SELECT COUNT(*) as total FROM questions WHERE ${whereClause}`);
    const countResult = countStmt.get(...values);
    
    // 查询题目列表
    const listStmt = db.prepare(`
      SELECT 
        id,
        bank_id,
        content,
        type,
        option_a,
        option_b,
        option_c,
        option_d,
        answer,
        analysis,
        knowledge_point,
        difficulty,
        tags,
        create_time,
        update_time
      FROM questions
      WHERE ${whereClause}
      ORDER BY id
      LIMIT ? OFFSET ?
    `);
    
    const questions = listStmt.all(...values, pageSize, offset);
    
    // 解析tags字段
    const formattedQuestions = questions.map(q => ({
      ...q,
      tags: q.tags ? JSON.parse(q.tags) : [],
      options: {
        A: q.option_a,
        B: q.option_b,
        C: q.option_c,
        D: q.option_d
      }
    }));
    
    return {
      success: true,
      questions: formattedQuestions,
      total: countResult.total,
      page,
      pageSize
    };
  } catch (error) {
    console.error('查询题目列表失败:', error);
    throw error;
  }
}

/**
 * 更新题目
 */
async function updateQuestion({ questionId, content, options, answer, analysis, knowledgePoint, difficulty, tags }) {
  try {
    const db = getDatabase();
    
    let updates = [];
    let values = [];
    
    if (content !== undefined) {
      updates.push('content = ?');
      values.push(content);
    }
    
    if (options) {
      updates.push('option_a = ?', 'option_b = ?', 'option_c = ?', 'option_d = ?');
      values.push(options.A || '', options.B || '', options.C || '', options.D || '');
    }
    
    if (answer !== undefined) {
      updates.push('answer = ?');
      values.push(answer);
    }
    
    if (analysis !== undefined) {
      updates.push('analysis = ?');
      values.push(analysis);
    }
    
    if (knowledgePoint !== undefined) {
      updates.push('knowledge_point = ?');
      values.push(knowledgePoint);
    }
    
    if (difficulty !== undefined) {
      updates.push('difficulty = ?');
      values.push(difficulty);
    }
    
    if (tags !== undefined) {
      updates.push('tags = ?');
      values.push(JSON.stringify(tags));
    }
    
    if (updates.length === 0) {
      return { success: true };
    }
    
    updates.push('update_time = datetime("now", "localtime")');
    values.push(questionId);
    
    const stmt = db.prepare(`
      UPDATE questions
      SET ${updates.join(', ')}
      WHERE id = ?
    `);
    
    stmt.run(...values);
    
    return { success: true };
  } catch (error) {
    console.error('更新题目失败:', error);
    throw error;
  }
}

/**
 * 删除题目
 */
async function deleteQuestion({ questionId }) {
  try {
    const db = getDatabase();
    
    // 先获取题库ID用于更新计数
    const question = db.prepare('SELECT bank_id FROM questions WHERE id = ?').get(questionId);
    
    // 删除题目（外键约束会自动删除相关记录）
    const stmt = db.prepare('DELETE FROM questions WHERE id = ?');
    stmt.run(questionId);
    
    // 更新题库题目计数（外键不会自动更新计数）
    const updateCount = db.prepare(`
      UPDATE question_banks
      SET question_count = (SELECT COUNT(*) FROM questions WHERE bank_id = ?)
      WHERE id = ?
    `);
    updateCount.run(question.bank_id, question.bank_id);
    
    return { success: true };
  } catch (error) {
    console.error('删除题目失败:', error);
    throw error;
  }
}

/**
 * 批量导入题目
 */
async function batchImportQuestions({ bankId, questions }) {
  try {
    const db = getDatabase();
    
    const stmt = db.prepare(`
      INSERT INTO questions (
        bank_id, content, type, option_a, option_b, option_c, option_d,
        answer, analysis, knowledge_point, difficulty
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    // 开始事务
    db.prepare('BEGIN TRANSACTION').run();
    
    try {
      questions.forEach(question => {
        stmt.run(
          bankId,
          question.content,
          question.type,
          question.optionA || '',
          question.optionB || '',
          question.optionC || '',
          question.optionD || '',
          question.answer,
          question.analysis || '',
          question.knowledgePoint || '',
          question.difficulty || '中等'
        );
      });
      
      // 提交事务
      db.prepare('COMMIT').run();
      
      // 更新题库题目计数
      db.prepare(`
        UPDATE question_banks
        SET question_count = (SELECT COUNT(*) FROM questions WHERE bank_id = ?)
        WHERE id = ?
      `).run(bankId, bankId);
      
      return {
        success: true,
        importedCount: questions.length
      };
    } catch (error) {
      // 回滚事务
      db.prepare('ROLLBACK').run();
      throw error;
    }
  } catch (error) {
    console.error('批量导入题目失败:', error);
    throw error;
  }
}

module.exports = {
  createQuestion,
  getQuestionList,
  updateQuestion,
  deleteQuestion,
  batchImportQuestions
};