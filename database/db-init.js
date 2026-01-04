/**
 * 数据库初始化脚本
 * 创建数据库表结构并建立连接
 */

const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

let db;

/**
 * 获取数据库文件路径
 */
function getDatabasePath(dataPath) {
  const dbDir = dataPath || path.join(require('os').homedir(), '.question-practice');
  
  // 确保目录存在
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }
  
  return path.join(dbDir, 'question-practice.db');
}

/**
 * 初始化数据库连接
 */
async function initializeDatabase(dataPath) {
  const dbPath = getDatabasePath(dataPath);
  db = new Database(dbPath);
  
  // 启用外键约束
  db.pragma('foreign_keys = ON');
  
  // 创建表结构
  createTables();
  
  return db;
}

/**
 * 创建数据库表结构
 */
function createTables() {
  // 创建题库表
  db.exec(`
    CREATE TABLE IF NOT EXISTS question_banks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT DEFAULT '默认分类',
      question_count INTEGER DEFAULT 0,
      create_time TEXT DEFAULT (datetime('now', 'localtime')),
      update_time TEXT DEFAULT (datetime('now', 'localtime'))
    )
  `);

  // 创建题目表
  db.exec(`
    CREATE TABLE IF NOT EXISTS questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      bank_id INTEGER NOT NULL,
      content TEXT NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('单选题', '多选题', '判断题', '填空题')),
      option_a TEXT,
      option_b TEXT,
      option_c TEXT,
      option_d TEXT,
      answer TEXT NOT NULL,
      analysis TEXT,
      knowledge_point TEXT,
      difficulty TEXT DEFAULT '中等' CHECK(difficulty IN ('简单', '中等', '困难')),
      tags TEXT,
      create_time TEXT DEFAULT (datetime('now', 'localtime')),
      update_time TEXT DEFAULT (datetime('now', 'localtime')),
      FOREIGN KEY (bank_id) REFERENCES question_banks(id) ON DELETE CASCADE
    )
  `);

  // 创建刷题记录表
  db.exec(`
    CREATE TABLE IF NOT EXISTS practice_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      question_id INTEGER NOT NULL,
      session_id TEXT NOT NULL,
      user_answer TEXT NOT NULL,
      is_correct INTEGER DEFAULT 0,
      time_spent INTEGER DEFAULT 0,
      answer_time TEXT DEFAULT (datetime('now', 'localtime')),
      mark TEXT,
      FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
    )
  `);

  // 创建错题表
  db.exec(`
    CREATE TABLE IF NOT EXISTS mistakes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      question_id INTEGER NOT NULL,
      bank_id INTEGER NOT NULL,
      first_wrong_time TEXT DEFAULT (datetime('now', 'localtime')),
      wrong_count INTEGER DEFAULT 1,
      recent_review_time TEXT,
      review_correct_count INTEGER DEFAULT 0,
      is_resolved INTEGER DEFAULT 0,
      FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE,
      FOREIGN KEY (bank_id) REFERENCES question_banks(id) ON DELETE CASCADE
    )
  `);

  // 创建索引以提高查询性能
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_questions_bank_id ON questions(bank_id);
    CREATE INDEX IF NOT EXISTS idx_questions_knowledge_point ON questions(knowledge_point);
    CREATE INDEX IF NOT EXISTS idx_practice_records_question_id ON practice_records(question_id);
    CREATE INDEX IF NOT EXISTS idx_mistakes_bank_id ON mistakes(bank_id);
    CREATE INDEX IF NOT EXISTS idx_mistakes_knowledge_point ON mistakes(
      (SELECT knowledge_point FROM questions WHERE questions.id = mistakes.question_id)
    );
  `);
}

/**
 * 获取数据库实例
 */
function getDatabase() {
  return db;
}

/**
 * 关闭数据库连接
 */
function closeDatabase() {
  if (db) {
    db.close();
    db = null;
  }
}

module.exports = {
  initializeDatabase,
  getDatabase,
  closeDatabase,
  getDatabasePath
};