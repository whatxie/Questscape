/**
 * Electron主进程入口文件
 * 职责：应用窗口管理、IPC通信初始化、服务模块加载
 */

const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

// 导入数据库初始化模块
const { initializeDatabase, closeDatabase } = require('../database/db-init');

// 导入IPC处理器
const questionBankHandlers = require('./ipcHandlers/questionBankHandlers');
const questionHandlers = require('./ipcHandlers/questionHandlers');
const practiceHandlers = require('./ipcHandlers/practiceHandlers');
const mistakeHandlers = require('./ipcHandlers/mistakeHandlers');
const statsHandlers = require('./ipcHandlers/statsHandlers');
const excelHandlers = require('./ipcHandlers/excelHandlers');
const settingsHandlers = require('./ipcHandlers/settingsHandlers');

let mainWindow;
let db;

/**
 * 创建主窗口
 */
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 768,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
      preload: path.join(__dirname, 'preload.js')
    }
  });

  // 加载应用
  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer-process/dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

/**
 * 应用就绪时创建窗口
 */
app.whenReady().then(async () => {
  createWindow();
  
  // 初始化数据库
  try {
    db = initializeDatabase();
    console.log('数据库初始化成功');
  } catch (error) {
    console.error('数据库初始化失败:', error);
  }
  
  // 注册IPC处理器
  questionBankHandlers.register(ipcMain);
  questionHandlers.register(ipcMain);
  practiceHandlers.register(ipcMain);
  mistakeHandlers.register(ipcMain);
  statsHandlers.register(ipcMain);
  excelHandlers.register(ipcMain);
  settingsHandlers.register(ipcMain);

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

/**
 * 所有窗口关闭时退出应用
 */
app.on('window-all-closed', () => {
  // 关闭数据库连接
  if (db) {
    closeDatabase();
    console.log('数据库连接已关闭');
  }
  
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

/**
 * 应用退出前清理
 */
app.on('before-quit', () => {
  if (db) {
    closeDatabase();
    console.log('数据库连接已关闭');
  }
});

module.exports = { getMainWindow: () => mainWindow };