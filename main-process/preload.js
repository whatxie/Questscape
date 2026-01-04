/**
 * Preload脚本
 * 职责：为主进程和渲染进程之间的IPC通信提供安全桥梁
 */

const { contextBridge, ipcRenderer } = require('electron');

/**
 * 暴露安全的IPC通信接口给渲染进程
 * 使用contextBridge确保渲染进程只能访问预定义的API
 */
contextBridge.exposeInMainWorld('electronAPI', {
  // 题库管理接口
  questionBank: {
    create: (data) => ipcRenderer.invoke('question-bank:create', data),
    list: () => ipcRenderer.invoke('question-bank:list'),
    update: (data) => ipcRenderer.invoke('question-bank:update', data),
    delete: (data) => ipcRenderer.invoke('question-bank:delete', data)
  },

  // 题目管理接口
  question: {
    create: (data) => ipcRenderer.invoke('question:create', data),
    batchImport: (data) => ipcRenderer.invoke('question:batch-import', data),
    list: (data) => ipcRenderer.invoke('question:list', data),
    update: (data) => ipcRenderer.invoke('question:update', data),
    delete: (data) => ipcRenderer.invoke('question:delete', data)
  },

  // 刷题接口
  practice: {
    start: (data) => ipcRenderer.invoke('practice:start', data),
    submit: (data) => ipcRenderer.invoke('practice:submit', data),
    next: (data) => ipcRenderer.invoke('practice:next', data),
    finish: (data) => ipcRenderer.invoke('practice:finish', data)
  },

  // 错题本接口
  mistake: {
    list: (data) => ipcRenderer.invoke('mistake:list', data),
    remove: (data) => ipcRenderer.invoke('mistake:remove', data)
  },

  // 统计接口
  stats: {
    overall: () => ipcRenderer.invoke('stats:overall'),
    knowledgePoint: () => ipcRenderer.invoke('stats:knowledge-point'),
    questionType: () => ipcRenderer.invoke('stats:question-type')
  },

  // Excel接口
  excel: {
    import: (data) => ipcRenderer.invoke('excel:import', data),
    export: (data) => ipcRenderer.invoke('excel:export', data),
    template: () => ipcRenderer.invoke('excel:template')
  },

  // 设置接口
  settings: {
    get: () => ipcRenderer.invoke('settings:get'),
    save: (data) => ipcRenderer.invoke('settings:save', data)
  }
});