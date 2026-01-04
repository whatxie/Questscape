/**
 * 刷题IPC处理器
 * 提供刷题相关的接口
 */

function register(ipcMain) {
  ipcMain.handle('practice:start', async (event, data) => {
    try {
      const practiceService = require('../services/practiceService');
      const result = await practiceService.startPractice(data);
      return result;
    } catch (error) {
      return {
        success: false,
        error: { code: 'PRACTICE_START_ERROR', message: '启动刷题失败', details: error.message }
      };
    }
  });

  ipcMain.handle('practice:submit', async (event, data) => {
    try {
      const practiceService = require('../services/practiceService');
      const result = await practiceService.submitAnswer(data);
      return result;
    } catch (error) {
      return {
        success: false,
        error: { code: 'PRACTICE_SUBMIT_ERROR', message: '提交答案失败', details: error.message }
      };
    }
  });

  ipcMain.handle('practice:next', async (event, data) => {
    try {
      const practiceService = require('../services/practiceService');
      const result = await practiceService.getNextQuestion(data);
      return result;
    } catch (error) {
      return {
        success: false,
        error: { code: 'PRACTICE_NEXT_ERROR', message: '获取下一题失败', details: error.message }
      };
    }
  });

  ipcMain.handle('practice:finish', async (event, data) => {
    try {
      const practiceService = require('../services/practiceService');
      const result = await practiceService.finishPractice(data);
      return result;
    } catch (error) {
      return {
        success: false,
        error: { code: 'PRACTICE_FINISH_ERROR', message: '完成刷题失败', details: error.message }
      };
    }
  });
}

module.exports = { register };