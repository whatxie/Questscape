/**
 * 题目管理IPC处理器
 * 提供题目的CRUD操作接口
 */

function register(ipcMain) {
  // 批量导入题目
  ipcMain.handle('question:batch-import', async (event, data) => {
    try {
      const questionService = require('../services/questionService');
      const result = await questionService.batchImportQuestions(data);
      return result;
    } catch (error) {
      return {
        success: false,
        error: { code: 'QUESTION_BATCH_IMPORT_ERROR', message: '批量导入题目失败', details: error.message }
      };
    }
  });

  ipcMain.handle('question:create', async (event, data) => {
    try {
      const questionService = require('../services/questionService');
      const result = await questionService.createQuestion(data);
      return result;
    } catch (error) {
      return {
        success: false,
        error: { code: 'QUESTION_CREATE_ERROR', message: '创建题目失败', details: error.message }
      };
    }
  });

  ipcMain.handle('question:list', async (event, data) => {
    try {
      const questionService = require('../services/questionService');
      const result = await questionService.getQuestionList(data);
      return result;
    } catch (error) {
      return {
        success: false,
        error: { code: 'QUESTION_LIST_ERROR', message: '查询题目列表失败', details: error.message }
      };
    }
  });

  ipcMain.handle('question:update', async (event, data) => {
    try {
      const questionService = require('../services/questionService');
      const result = await questionService.updateQuestion(data);
      return result;
    } catch (error) {
      return {
        success: false,
        error: { code: 'QUESTION_UPDATE_ERROR', message: '更新题目失败', details: error.message }
      };
    }
  });

  ipcMain.handle('question:delete', async (event, data) => {
    try {
      const questionService = require('../services/questionService');
      const result = await questionService.deleteQuestion(data);
      return result;
    } catch (error) {
      return {
        success: false,
        error: { code: 'QUESTION_DELETE_ERROR', message: '删除题目失败', details: error.message }
      };
    }
  });
}

module.exports = { register };