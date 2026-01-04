/**
 * 统计IPC处理器
 * 提供学习数据统计的接口
 */

function register(ipcMain) {
  ipcMain.handle('stats:overall', async () => {
    try {
      const statsService = require('../services/statsService');
      const result = await statsService.getOverallStats();
      return result;
    } catch (error) {
      return {
        success: false,
        error: { code: 'STATS_OVERALL_ERROR', message: '获取整体统计失败', details: error.message }
      };
    }
  });

  ipcMain.handle('stats:knowledge-point', async () => {
    try {
      const statsService = require('../services/statsService');
      const result = await statsService.getKnowledgePointStats();
      return result;
    } catch (error) {
      return {
        success: false,
        error: { code: 'STATS_KNOWLEDGE_POINT_ERROR', message: '获取知识点统计失败', details: error.message }
      };
    }
  });

  ipcMain.handle('stats:question-type', async () => {
    try {
      const statsService = require('../services/statsService');
      const result = await statsService.getQuestionTypeStats();
      return result;
    } catch (error) {
      return {
        success: false,
        error: { code: 'STATS_QUESTION_TYPE_ERROR', message: '获取题型统计失败', details: error.message }
      };
    }
  });
}

module.exports = { register };