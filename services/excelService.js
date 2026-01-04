/**
 * Excel服务
 * 提供Excel文件导入、导出和模板下载功能
 */

const XLSX = require('xlsx');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { getDatabase } = require('../database/db-init');

/**
 * 下载标准模板
 */
async function getTemplate() {
  try {
    // 创建工作簿
    const workbook = XLSX.utils.book_new();
    
    // 创建模板数据
    const templateData = [
      ['题库名称', '', '', '', '', '', '', ''],  // 第一行：题库名称
      ['题目内容', '题型', '选项A', '选项B', '选项C', '选项D', '答案', '解析', '知识点', '难度'],  // 表头
      ['示例题目：1+1=?', '单选题', '1', '2', '3', '4', 'B', '加法基础运算', '数学', '简单']  // 示例行
    ];
    
    // 创建工作表
    const worksheet = XLSX.utils.aoa_to_sheet(templateData);
    
    // 设置列宽
    worksheet['!cols'] = [
      { wch: 50 },  // 题目内容
      { wch: 10 },  // 题型
      { wch: 30 },  // 选项A
      { wch: 30 },  // 选项B
      { wch: 30 },  // 选项C
      { wch: 30 },  // 选项D
      { wch: 10 },  // 答案
      { wch: 50 },  // 解析
      { wch: 20 },  // 知识点
      { wch: 10 }   // 难度
    ];
    
    // 添加工作表到工作簿
    XLSX.utils.book_append_sheet(workbook, worksheet, '题库模板');
    
    // 保存到临时目录
    const templatePath = path.join(os.tmpdir(), `question-practice-template-${Date.now()}.xlsx`);
    XLSX.writeFile(workbook, templatePath);
    
    return {
      success: true,
      filePath: templatePath
    };
  } catch (error) {
    console.error('下载模板失败:', error);
    throw error;
  }
}

/**
 * 导入Excel文件
 */
async function importExcel({ filePath }) {
  try {
    // 读取Excel文件
    const workbook = XLSX.readFile(filePath);
    const worksheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
    
    if (data.length < 3) {
      return {
        success: false,
        error: {
          code: 'EMPTY_EXCEL',
          message: 'Excel文件为空或格式不正确'
        }
      };
    }
    
    // 解析数据
    const bankName = data[0][0] || '未命名题库';
    const headers = data[1];
    const rows = data.slice(2);
    
    const questions = [];
    const errors = [];
    
    // 验证表头
    const requiredFields = ['题目内容', '题型', '答案'];
    const missingFields = requiredFields.filter(field => !headers.includes(field));
    
    if (missingFields.length > 0) {
      return {
        success: false,
        error: {
          code: 'MISSING_FIELDS',
          message: `表头缺少必填字段: ${missingFields.join(', ')}`
        }
      };
    }
    
    // 解析每行数据
    rows.forEach((row, index) => {
      const rowNumber = index + 3; // Excel行号（从1开始，前两行是题库名和表头）
      const errorList = [];
      
      const question = {
        content: row[0],
        type: row[1],
        optionA: row[2],
        optionB: row[3],
        optionC: row[4],
        optionD: row[5],
        answer: row[6],
        analysis: row[7],
        knowledgePoint: row[8],
        difficulty: row[9]
      };
      
      // 验证必填字段
      if (!question.content) {
        errorList.push({ field: '题目内容', message: '题目内容不能为空' });
      }
      
      if (!question.type) {
        errorList.push({ field: '题型', message: '题型不能为空' });
      } else if (!['单选题', '多选题', '判断题', '填空题'].includes(question.type)) {
        errorList.push({ field: '题型', message: '题型必须是：单选题、多选题、判断题、填空题' });
      }
      
      if (!question.answer) {
        errorList.push({ field: '答案', message: '答案不能为空' });
      }
      
      if (errorList.length > 0) {
        errors.push({ row: rowNumber, errors: errorList });
      } else {
        questions.push(question);
      }
    });
    
    return {
      success: true,
      data: {
        bankName,
        questions
      },
      errors
    };
  } catch (error) {
    console.error('导入Excel失败:', error);
    throw error;
  }
}

/**
 * 导出Excel文件
 */
async function exportExcel({ type, ids, exportPath }) {
  try {
    const db = getDatabase();
    let data = [];
    let fileName = '';
    
    if (type === 'bank') {
      // 导出题库
      const bankWhere = ids?.length > 0 ? `WHERE bank_id IN (${ids.join(',')})` : '';
      const questions = db.prepare(`
        SELECT 
          q.*,
          qb.name as bank_name
        FROM questions q
        JOIN question_banks qb ON q.bank_id = qb.id
        ${bankWhere}
        ORDER BY q.bank_id, q.id
      `).all();
      
      data = questions.map(q => [
        q.bank_name,
        q.content,
        q.type,
        q.option_a,
        q.option_b,
        q.option_c,
        q.option_d,
        q.answer,
        q.analysis,
        q.knowledge_point,
        q.difficulty
      ]);
      fileName = '题库导出';
      
    } else if (type === 'mistake') {
      // 导出错题本
      const mistakeWhere = ids?.length > 0 ? `WHERE m.id IN (${ids.join(',')})` : '';
      const mistakes = db.prepare(`
        SELECT 
          q.*,
          m.first_wrong_time,
          m.wrong_count,
          qb.name as bank_name
        FROM mistakes m
        JOIN questions q ON m.question_id = q.id
        JOIN question_banks qb ON m.bank_id = qb.id
        ${mistakeWhere}
        ORDER BY m.wrong_count DESC
      `).all();
      
      data = mistakes.map(m => [
        m.bank_name,
        m.content,
        m.type,
        m.option_a,
        m.option_b,
        m.option_c,
        m.option_d,
        m.answer,
        m.analysis,
        m.knowledge_point,
        m.difficulty,
        m.wrong_count,
        m.first_wrong_time
      ]);
      fileName = '错题本导出';
      
    } else if (type === 'backup') {
      // 导出全部数据备份
      const banks = db.prepare('SELECT * FROM question_banks').all();
      const questions = db.prepare('SELECT * FROM questions').all();
      const mistakes = db.prepare(`
        SELECT 
          m.*,
          q.content as question_content
        FROM mistakes m
        JOIN questions q ON m.question_id = q.id
      `).all();
      
      // 创建多个工作表
      const workbook = XLSX.utils.book_new();
      
      if (banks.length > 0) {
        const bankData = banks.map(b => [
          b.id, b.name, b.category, b.question_count, b.create_time, b.update_time
        ]);
        const bankSheet = XLSX.utils.aoa_to_sheet([['ID', '名称', '分类', '题目数量', '创建时间', '更新时间'], ...bankData]);
        XLSX.utils.book_append_sheet(workbook, bankSheet, '题库');
      }
      
      if (questions.length > 0) {
        const questionData = questions.map(q => [
          q.id, q.bank_id, q.content, q.type, q.option_a, q.option_b, q.option_c, q.option_d,
          q.answer, q.analysis, q.knowledge_point, q.difficulty, q.tags, q.create_time, q.update_time
        ]);
        const questionSheet = XLSX.utils.aoa_to_sheet([['ID', '题库ID', '题目内容', '题型', '选项A', '选项B', '选项C', '选项D', '答案', '解析', '知识点', '难度', '标签', '创建时间', '更新时间'], ...questionData]);
        XLSX.utils.book_append_sheet(workbook, questionSheet, '题目');
      }
      
      if (mistakes.length > 0) {
        const mistakeData = mistakes.map(m => [
          m.id, m.question_id, m.bank_id, m.content, m.first_wrong_time, m.wrong_count,
          m.recent_review_time, m.review_correct_count, m.is_resolved
        ]);
        const mistakeSheet = XLSX.utils.aoa_to_sheet([['ID', '题目ID', '题库ID', '题目内容', '首次答错时间', '答错次数', '最近重刷时间', '重刷正确次数', '是否已解决'], ...mistakeData]);
        XLSX.utils.book_append_sheet(workbook, mistakeSheet, '错题');
      }
      
      const outputPath = exportPath || path.join(os.tmpdir(), `question-practice-backup-${Date.now()}.xlsx`);
      XLSX.writeFile(workbook, outputPath);
      
      return {
        success: true,
        filePath: outputPath
      };
    }
    
    // 创建工作簿（单工作表）
    const workbook = XLSX.utils.book_new();
    const headers = type === 'mistake' 
      ? ['题库名称', '题目内容', '题型', '选项A', '选项B', '选项C', '选项D', '答案', '解析', '知识点', '难度', '答错次数', '首次答错时间']
      : ['题库名称', '题目内容', '题型', '选项A', '选项B', '选项C', '选项D', '答案', '解析', '知识点', '难度'];
    
    const worksheet = XLSX.utils.aoa_to_sheet([headers, ...data]);
    XLSX.utils.book_append_sheet(workbook, worksheet, '数据');
    
    const outputPath = exportPath || path.join(os.tmpdir(), `question-practice-${fileName}-${Date.now()}.xlsx`);
    XLSX.writeFile(workbook, outputPath);
    
    return {
      success: true,
      filePath: outputPath
    };
  } catch (error) {
    console.error('导出Excel失败:', error);
    throw error;
  }
}

module.exports = {
  getTemplate,
  importExcel,
  exportExcel
};