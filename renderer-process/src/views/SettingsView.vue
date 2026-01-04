<template>
  <div class="settings-view">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>应用设置</span>
        </div>
      </template>

      <el-form :model="settings" label-width="120px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-card>
              <template #header>数据存储设置</template>
              <el-form-item label="数据存储路径">
                <el-input v-model="settings.dataPath" readonly>
                  <template #append>
                    <el-button @click="selectDataPath">浏览</el-button>
                  </template>
                </el-input>
              </el-form-item>
              <el-form-item label="路径说明">
                <el-alert type="info" :closable="false">
                  <template #default>
                    <p style="margin: 0">修改数据路径后，应用重启后生效</p>
                  </template>
                </el-alert>
              </el-form-item>
            </el-card>
          </el-col>
          <el-col :span="12">
            <el-card>
              <template #header>界面设置</template>
              <el-form-item label="字体大小">
                <el-slider v-model="settings.fontSize" :min="12" :max="24" :marks="fontSizeMarks" />
              </el-form-item>
              <el-form-item label="当前大小时" style="margin-top: 30px">
                <div :style="{ fontSize: settings.fontSize + 'px' }" class="font-preview">
                  这是预览文本，字体大小为 {{ settings.fontSize }}px
                </div>
              </el-form-item>
            </el-card>
          </el-col>
        </el-row>

        <el-row :gutter="20" style="margin-top: 20px">
          <el-col :span="12">
            <el-card>
              <template #header>数据管理</template>
              <el-form-item label="数据备份">
                <el-button type="primary" @click="backupData" :loading="backuping">
                  <el-icon><Download /></el-icon>
                  备份数据
                </el-button>
                <el-alert type="info" :closable="false" style="margin-top: 10px">
                  将题库、题目、刷题记录等数据导出为Excel文件
                </el-alert>
              </el-form-item>
              <el-form-item label="数据恢复">
                <el-button type="warning" @click="restoreData">
                  <el-icon><Upload /></el-icon>
                  恢复数据
                </el-button>
                <el-alert type="warning" :closable="false" style="margin-top: 10px">
                  从备份文件恢复数据（将覆盖当前数据）
                </el-alert>
              </el-form-item>
            </el-card>
          </el-col>
          <el-col :span="12">
            <el-card>
              <template #header>关于</template>
              <el-form-item label="应用版本">
                <span>1.0.0</span>
              </el-form-item>
              <el-form-item label="应用名称">
                <span>题境随行单机精简版</span>
              </el-form-item>
            </el-card>
          </el-col>
        </el-row>

        <el-form-item style="margin-top: 30px; text-align: center">
          <el-button type="primary" @click="saveSettings" :loading="saving">
            保存设置
          </el-button>
          <el-button @click="resetSettings">
            恢复默认
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, reactive } from 'vue';
import { ElMessage } from 'element-plus';

const settings = reactive({
  dataPath: '',
  fontSize: 14,
  theme: 'light',
  language: 'zh-CN'
});

const saving = ref(false);
const backuping = ref(false);

const fontSizeMarks = {
  12: '12px',
  14: '14px',
  16: '16px',
  18: '18px',
  20: '20px',
  24: '24px'
};

onMounted(() => {
  loadSettings();
});

async function loadSettings() {
  try {
    const result = await window.electronAPI.settings.get();
    if (result.success) {
      Object.assign(settings, result.settings);
    }
  } catch (error) {
    console.error('加载设置失败:', error);
  }
}

async function saveSettings() {
  saving.value = true;
  try {
    const result = await window.electronAPI.settings.save(settings);
    if (result.success) {
      ElMessage.success('设置保存成功');
    } else {
      ElMessage.error('设置保存失败');
    }
  } catch (error) {
    console.error('保存设置失败:', error);
    ElMessage.error('设置保存失败');
  } finally {
    saving.value = false;
  }
}

async function resetSettings() {
  if (!confirm('确定要恢复默认设置吗？')) {
    return;
  }

  Object.assign(settings, {
    dataPath: require('os').homedir() + '/.question-practice',
    fontSize: 14,
    theme: 'light',
    language: 'zh-CN'
  });

  ElMessage.info('设置已恢复为默认值，请点击保存按钮生效');
}

function selectDataPath() {
  ElMessage.info('请直接输入数据存储路径，或保持默认路径');
}

function backupData() {
  backuping.value = true;
  setTimeout(() => {
    window.electronAPI.excel.export({ type: 'backup' })
      .then(result => {
        if (result.success) {
          ElMessage.success(`数据已备份到: ${result.filePath}`);
        } else {
          ElMessage.error('备份数据失败');
        }
      })
      .catch(error => {
        console.error('备份数据失败:', error);
        ElMessage.error('备份数据失败');
      })
      .finally(() => {
        backuping.value = false;
      });
  }, 100);
}

function restoreData() {
  ElMessage.info('数据恢复功能正在开发中');
}
</script>

<style scoped>
.settings-view {
  height: 100%;
  overflow-y: auto;
}

.card-header {
  font-size: 18px;
  font-weight: bold;
}

.font-preview {
  padding: 20px;
  background-color: #f5f7fa;
  border-radius: 4px;
  line-height: 1.6;
}

.el-form-item {
  margin-bottom: 20px;
}

.el-alert p {
  margin: 0;
  line-height: 1.5;
}
</style>