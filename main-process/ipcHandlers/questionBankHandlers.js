/**
 * 题库管理IPC处理器
 * 提供题库的CRUD操作接口
 */

/**
 * 注册题库管理相关的IPC处理器
 * @param {Object} ipcMain - Electron IPC Main对象
 */
function register(ipcMain) {
  // 创建题库
  ipcMain.handle('question-bank:create', async (event, data) => {
    try {
      const questionBankService = require('../services/questionBankService');
      const result = await questionBankService.createQuestionBank(data);
      return result;
    } catch (error) {
      return {
        success: false,
        error: {
          code: 'QUESTION_BANK_CREATE_ERROR',
          message: '创建题库失败',
          details: error.message
        }
      };
    }
  });

  // 查询题库列表
  ipcMain.handle('question-bank:list', async () => {
    try {
      const questionBankService = require('../services/questionBankService');
      const result = await questionBankService.getQuestionBankList();
      return result;
    } catch (error) {
      return {
        success: false,
        error: {
          code: 'QUESTION_BANK_LIST_ERROR',
          message: '查询题库列表失败',
          details: error.message
        }
      };
    }
  });

  // 更新题库
  ipcMain.handle('question-bank:update', async (event, data) => {
    try {
      const questionBankService = require('../services/questionBankService');
      const result = await questionBankService.updateQuestionBank(data);
      return result;
    } catch (error) {
      return {
        success: false,
        error: {
          code: 'QUESTION_BANK_UPDATE_ERROR',
          message: '更新题库失败',
          details: error.message
        }
      };
    }
  });

  // 删除题库
  ipcMain.handle('question-bank:delete', async (event, data) => {
    try {
      const questionBankService = require('../services/questionBankService');
      const result = await questionBankService.deleteQuestionBank(data);
      return result;
    } catch (error) {
      return {
        success: false,
        error: {
          code: 'QUESTION_BANK_DELETE_ERROR',
          message: '删除题库失败',
          details: error.message
        }
      };
    }
  });
}

module.exports = { register };