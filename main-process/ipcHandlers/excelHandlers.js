/**
 * Excel文件处理IPC处理器
 * 提供Excel导入、导出和模板下载的接口
 */

function register(ipcMain) {
  ipcMain.handle('excel:import', async (event, data) => {
    try {
      const excelService = require('../services/excelService');
      const result = await excelService.importExcel(data);
      return result;
    } catch (error) {
      return {
        success: false,
        error: { code: 'EXCEL_IMPORT_ERROR', message: '导入Excel文件失败', details: error.message }
      };
    }
  });

  ipcMain.handle('excel:export', async (event, data) => {
    try {
      const excelService = require('../services/excelService');
      const result = await excelService.exportExcel(data);
      return result;
    } catch (error) {
      return {
        success: false,
        error: { code: 'EXCEL_EXPORT_ERROR', message: '导出Excel文件失败', details: error.message }
      };
    }
  });

  ipcMain.handle('excel:template', async () => {
    try {
      const excelService = require('../services/excelService');
      const result = await excelService.getTemplate();
      return result;
    } catch (error) {
      return {
        success: false,
        error: { code: 'EXCEL_TEMPLATE_ERROR', message: '下载模板失败', details: error.message }
      };
    }
  });
}

module.exports = { register };