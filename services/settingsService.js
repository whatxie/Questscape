/**
 * 设置管理服务
 * 提供应用设置的保存和读取功能
 */

const fs = require('fs');
const path = require('path');
const os = require('os');
const { getDatabasePath } = require('../database/db-init');

/**
 * 获取设置文件路径
 */
function getSettingsPath() {
  const configDir = path.join(os.homedir(), '.question-practice');
  
  // 确保目录存在
  if (!fs.existsSync(configDir)) {
    fs.mkdirSync(configDir, { recursive: true });
  }
  
  return path.join(configDir, 'settings.json');
}

/**
 * 获取默认设置
 */
function getDefaultSettings() {
  return {
    dataPath: path.join(os.homedir(), '.question-practice'),
    fontSize: 14,
    theme: 'light',
    language: 'zh-CN'
  };
}

/**
 * 设置合并（合并用户设置和默认设置）
 */
function mergeSettings(userSettings) {
  const defaults = getDefaultSettings();
  return { ...defaults, ...userSettings };
}

/**
 * 获取设置
 */
async function getSettings() {
  try {
    const settingsPath = getSettingsPath();
    
    if (fs.existsSync(settingsPath)) {
      const content = fs.readFileSync(settingsPath, 'utf-8');
      const userSettings = JSON.parse(content);
      const settings = mergeSettings(userSettings);
      
      return {
        success: true,
        settings
      };
    } else {
      // 返回默认设置
      return {
        success: true,
        settings: getDefaultSettings()
      };
    }
  } catch (error) {
    console.error('获取设置失败:', error);
    throw error;
  }
}

/**
 * 保存设置
 */
async function saveSettings({ dataPath, fontSize, theme, language }) {
  try {
    const settingsPath = getSettingsPath();
    
    // 获取当前设置
    let currentSettings = {};
    if (fs.existsSync(settingsPath)) {
      const content = fs.readFileSync(settingsPath, 'utf-8');
      currentSettings = JSON.parse(content);
    }
    
    // 更新设置
    if (dataPath !== undefined) {
      currentSettings.dataPath = dataPath;
    }
    
    if (fontSize !== undefined) {
      currentSettings.fontSize = fontSize;
    }
    
    if (theme !== undefined) {
      currentSettings.theme = theme;
    }
    
    if (language !== undefined) {
      currentSettings.language = language;
    }
    
    // 确保与默认设置合并
    const finalSettings = mergeSettings(currentSettings);
    
    // 保存到文件
    fs.writeFileSync(settingsPath, JSON.stringify(finalSettings, null, 2), 'utf-8');
    
    return {
      success: true,
      settings: finalSettings
    };
  } catch (error) {
    console.error('保存设置失败:', error);
    throw error;
  }
}

/**
 * 重置设置为默认值
 */
async function resetSettings() {
  try {
    const settingsPath = getSettingsPath();
    const defaults = getDefaultSettings();
    
    fs.writeFileSync(settingsPath, JSON.stringify(defaults, null, 2), 'utf-8');
    
    return {
      success: true,
      settings: defaults
    };
  } catch (error) {
    console.error('重置设置失败:', error);
    throw error;
  }
}

module.exports = {
  getSettings,
  saveSettings,
  resetSettings
};