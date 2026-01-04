/**
 * 题库管理服务
 * 提供题库的CRUD操作
 */

const { getDatabase } = require('../database/db-init');

/**
 * 创建题库
 */
async function createQuestionBank({ name, category }) {
  try {
    const db = getDatabase();
    
    const stmt = db.prepare(`
      INSERT INTO question_banks (name, category)
      VALUES (?, ?)
    `);
    
    const result = stmt.run(name, category || '默认分类');
    
    return {
      success: true,
      bankId: result.lastInsertRowid
    };
  } catch (error) {
    console.error('创建题库失败:', error);
    throw error;
  }
}

/**
 * 获取题库列表
 */
async function getQuestionBankList() {
  try {
    const db = getDatabase();
    
    const stmt = db.prepare(`
      SELECT 
        id,
        name,
        category,
        question_count,
        create_time,
        update_time
      FROM question_banks
      ORDER BY update_time DESC
    `);
    
    const banks = stmt.all();
    
    return {
      success: true,
      banks
    };
  } catch (error) {
    console.error('查询题库列表失败:', error);
    throw error;
  }
}

/**
 * 更新题库
 */
async function updateQuestionBank({ bankId, name, category }) {
  try {
    const db = getDatabase();
    
    let updates = [];
    let values = [];
    
    if (name !== undefined) {
      updates.push('name = ?');
      values.push(name);
    }
    
    if (category !== undefined) {
      updates.push('category = ?');
      values.push(category);
    }
    
    if (updates.length === 0) {
      return { success: true };
    }
    
    updates.push('update_time = datetime("now", "localtime")');
    values.push(bankId);
    
    const stmt = db.prepare(`
      UPDATE question_banks
      SET ${updates.join(', ')}
      WHERE id = ?
    `);
    
    stmt.run(...values);
    
    return { success: true };
  } catch (error) {
    console.error('更新题库失败:', error);
    throw error;
  }
}

/**
 * 删除题库（级联删除相关题目）
 */
async function deleteQuestionBank({ bankId }) {
  try {
    const db = getDatabase();
    
    // 删除题库（外键约束会自动级联删除相关题目）
    const stmt = db.prepare('DELETE FROM question_banks WHERE id = ?');
    stmt.run(bankId);
    
    return { success: true };
  } catch (error) {
    console.error('删除题库失败:', error);
    throw error;
  }
}

module.exports = {
  createQuestionBank,
  getQuestionBankList,
  updateQuestionBank,
  deleteQuestionBank
};