/**
 * 设置管理IPC处理器
 * 提供应用设置相关的接口
 */

function register(ipcMain) {
  ipcMain.handle('settings:get', async () => {
    try {
      const settingsService = require('../services/settingsService');
      const result = await settingsService.getSettings();
      return result;
    } catch (error) {
      return {
        success: false,
        error: { code: 'SETTINGS_GET_ERROR', message: '获取设置失败', details: error.message }
      };
    }
  });

  ipcMain.handle('settings:save', async (event, data) => {
    try {
      const settingsService = require('../services/settingsService');
      const result = await settingsService.saveSettings(data);
      return result;
    } catch (error) {
      return {
        success: false,
        error: { code: 'SETTINGS_SAVE_ERROR', message: '保存设置失败', details: error.message }
      };
    }
  });
}

module.exports = { register };