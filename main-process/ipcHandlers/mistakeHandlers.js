/**
 * 错题本管理IPC处理器
 * 提供错题本查询和管理的接口
 */

function register(ipcMain) {
  ipcMain.handle('mistake:list', async (event, data) => {
    try {
      const mistakeService = require('../services/mistakeService');
      const result = await mistakeService.getMistakeList(data);
      return result;
    } catch (error) {
      return {
        success: false,
        error: { code: 'MISTAKE_LIST_ERROR', message: '查询错题列表失败', details: error.message }
      };
    }
  });

  ipcMain.handle('mistake:remove', async (event, data) => {
    try {
      const mistakeService = require('../services/mistakeService');
      const result = await mistakeService.removeMistake(data);
      return result;
    } catch (error) {
      return {
        success: false,
        error: { code: 'MISTAKE_REMOVE_ERROR', message: '移除错题失败', details: error.message }
      };
    }
  });
}

module.exports = { register };