<template>
  <div id="app">
    <el-container style="height: 100vh">
      <el-aside width="200px" style="background-color: #304156">
        <div class="logo">
          <h2>题境随行</h2>
        </div>
        <el-menu
          :default-active="activeMenu"
          background-color="#304156"
          text-color="#fff"
          active-text-color="#409EFF"
          @select="handleMenuSelect"
        >
          <el-menu-item index="question-bank">
            <el-icon><Collection /></el-icon>
            <span>题库管理</span>
          </el-menu-item>
          <el-menu-item index="import">
            <el-icon><Upload /></el-icon>
            <span>导入题库</span>
          </el-menu-item>
          <el-menu-item index="practice">
            <el-icon><EditPen /></el-icon>
            <span>刷题练习</span>
          </el-menu-item>
          <el-menu-item index="mistake">
            <el-icon><Warning /></el-icon>
            <span>错题本</span>
          </el-menu-item>
          <el-menu-item index="statistics">
            <el-icon><DataAnalysis /></el-icon>
            <span>数据统计</span>
          </el-menu-item>
          <el-menu-item index="settings">
            <el-icon><Setting /></el-icon>
            <span>应用设置</span>
          </el-menu-item>
          <el-menu-item index="guide">
            <el-icon><QuestionFilled /></el-icon>
            <span>使用指引</span>
          </el-menu-item>
        </el-menu>
      </el-aside>
      <el-container>
        <el-header style="background-color: #fff; border-bottom: 1px solid #e6e6e6">
          <div class="header-title">
            <h3>{{ pageTitle }}</h3>
          </div>
        </el-header>
        <el-main>
          <!-- 题库管理页面 -->
          <QuestionBankView v-if="activeMenu === 'question-bank'" />
          
          <!-- Excel导入页面 -->
          <ExcelImportView v-if="activeMenu === 'import'" />
          
          <!-- 刷题页面 -->
          <PracticeView v-if="activeMenu === 'practice'" />
          
          <!-- 错题本页面 -->
          <MistakeView v-if="activeMenu === 'mistake'" />
          
          <!-- 数据统计页面 -->
          <StatisticsView v-if="activeMenu === 'statistics'" />
          
          <!-- 设置页面 -->
          <SettingsView v-if="activeMenu === 'settings'" />
          
          <!-- 使用指引页面 -->
          <GuideView v-if="activeMenu === 'guide'" />
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import QuestionBankView from './views/QuestionBankView.vue';
import PracticeView from './views/PracticeView.vue';
import MistakeView from './views/MistakeView.vue';
import StatisticsView from './views/StatisticsView.vue';
import SettingsView from './views/SettingsView.vue';
import GuideView from './views/GuideView.vue';

const activeMenu = ref('question-bank');

const pageTitle = computed(() => {
  const titles = {
    'question-bank': '题库管理',
    'practice': '刷题练习',
    'mistake': '错题本',
    'statistics': '数据统计',
    'settings': '应用设置',
    'guide': '使用指引'
  };
  return titles[activeMenu.value] || '题境随行';
});

const handleMenuSelect = (index) => {
  activeMenu.value = index;
};
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Microsoft YaHei', Arial, sans-serif;
}

#app {
  height: 100vh;
}

.logo {
  padding: 20px;
  text-align: center;
  color: #fff;
}

.logo h2 {
  font-size: 24px;
  margin: 0;
}

.header-title {
  display: flex;
  align-items: center;
  height: 100%;
}

.header-title h3 {
  margin: 0;
  font-size: 20px;
  color: #333;
}

.el-main {
  background-color: #f0f2f5;
  padding: 20px;
}
</style>