<template>
  <div class="excel-import-view">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>Excel题库导入</span>
        </div>
      </template>

      <!-- 模板下载 -->
      <el-alert title="操作指南" type="info" :closable="false" style="margin-bottom: 20px">
        <template #default>
          <p>1. 点击下方按钮下载标准模板</p>
          <p>2. 按照模板格式填写题目内容</p>
          <p>3. 上传填写好的Excel文件</p>
          <p>4. 预览并确认无误后导入</p>
        </template>
      </el-alert>

      <div class="action-buttons">
        <el-button type="primary" @click="downloadTemplate" :loading="downloading">
          <el-icon><Download /></el-icon>
          下载标准模板
        </el-button>
      </div>

      <!-- 上传区域 -->
      <el-divider>上传Excel文件</el-divider>

      <el-upload
        class="upload-area"
        drag
        accept=".xlsx,.xls"
        :before-upload="beforeUpload"
        :auto-upload="false"
        :show-file-list="false"
        @change="handleFileChange"
      >
        <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
        <div class="el-upload__text">
          将文件拖到此处，或<em>点击上传</em>
        </div>
        <template #tip>
          <div class="el-upload__tip">
            只能上传 .xlsx 或 .xls 文件
          </div>
        </template>
      </el-upload>

      <!-- 题库名称 -->
      <div v-if="fileName" class="file-info">
        <el-form label-width="100px">
          <el-form-item label="已选择文件">
            <span>{{ fileName }}</span>
          </el-form-item>
          <el-form-item label="题库名称">
            <el-input v-model="bankName" placeholder="系统会自动读取题库名称" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="parseExcel" :loading="uploading">
              <el-icon><Document /></el-icon>
              解析文件
            </el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 数据预览 -->
      <div v-if="previewData.length > 0" class="preview-section">
        <el-divider>数据预览 (共 {{ validQuestions.length }} 道题目)</el-divider>

        <el-form label-width="100px" v-if="errors.length > 0">
          <el-form-item label="数据校验">
            <el-alert type="error" :closable="false">
              <template #default>
                <ul>
                  <li v-for="(err, index) in errors" :key="index">
                    第 {{ err.row }} 行: {{ err.errors.map(e => `${e.field}: ${e.message}`).join('; ') }}
                  </li>
                </ul>
              </template>
            </el-alert>
          </el-form-item>
        </el-form>

        <el-form label-width="100px">
          <el-form-item label="导入设置">
            <el-checkbox v-model="skipErrors">跳过错误行，仅导入有效数据</el-checkbox>
          </el-form-item>
        </el-form>

        <el-table :data="previewData.slice(0, 5)" border max-height="400">
          <el-table-column prop="content" label="题目内容" min-width="250" show-overflow-tooltip />
          <el-table-column prop="type" label="题型" width="100" />
          <el-table-column label="选项" width="300">
            <template #default="{ row }">
              <div v-if="row.options">
                <span v-if="row.options?.A">A: {{ row.options.A }}</span><br>
                <span v-if="row.options?.B">B: {{ row.options.B }}</span><br>
                <span v-if="row.options?.C">C: {{ row.options.C }}</span><br>
                <span v-if="row.options?.D">D: {{ row.options.D }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="answer" label="答案" width="100" />
          <el-table-column prop="knowledgePoint" label="知识点" width="120" />
          <el-table-column prop="difficulty" label="难度" width="80" />
        </el-table>

        <div v-if="previewData.length > 5" class="more-hint">
          还有 {{ previewData.length - 5 }} 道题目未展示...
        </div>
      </div>

      <!-- 导入操作 -->
      <div v-if="previewData.length > 0" class="import-actions">
        <el-button type="danger" @click="cancelImport">取消</el-button>
        <el-button type="primary" @click="importData" :loading="importing">
          <el-icon><Upload /></el-icon>
          导入到数据库
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { ElMessage } from 'element-plus';

const downloading = ref(false);
const uploading = ref(false);
const importing = ref(false);
const fileName = ref('');
const filePath = ref('');
const bankName = ref('');
const parsedData = ref(null);
const errors = ref([]);
const skipErrors = ref(true);

const previewData = computed(() => {
  return parsedData.value?.questions || [];
});

const validQuestions = computed(() => {
  return previewData.value;
});

async function downloadTemplate() {
  downloading.value = true;
  try {
    const result = await window.electronAPI.excel.template();
    if (result.success) {
      ElMessage.success(`模板已下载: ${result.filePath}`);
    } else {
      ElMessage.error('下载模板失败');
    }
  } catch (error) {
    console.error('下载模板失败:', error);
    ElMessage.error('下载模板失败');
  } finally {
    downloading.value = false;
  }
}

function handleFileChange(uploadFile) {
  fileName.value = uploadFile.name;
  filePath.value = uploadFile.raw.path;
  bankName.value = '';
}

async function beforeUpload(file) {
  const isExcel = file.name.endsWith('.xlsx') || file.name.endsWith('.xls');
  if (!isExcel) {
    ElMessage.error('只能上传Excel文件！');
    return false;
  }
  return false; // 阻止自动上传
}

async function parseExcel() {
  if (!filePath.value) {
    ElMessage.warning('请先选择文件');
    return;
  }

  uploading.value = true;
  try {
    const result = await window.electronAPI.excel.import({ filePath: filePath.value });
    
    if (result.success) {
      parsedData.value = result.data;
      errors.value = result.errors || [];
      bankName.value = result.data.bankName || '';
      
      if (errors.value.length > 0) {
        ElMessage.warning(`解析成功，但有 ${errors.value.length} 处错误`);
      } else {
        ElMessage.success('解析成功');
      }
    } else {
      ElMessage.error(result.error?.message || '解析文件失败');
    }
  } catch (error) {
    console.error('解析Excel失败:', error);
    ElMessage.error('解析文件失败');
  } finally {
    uploading.value = false;
  }
}

async function importData() {
  if (!parsedData.value) {
    ElMessage.warning('没有可导入的数据');
    return;
  }

  if (!skipErrors.value && errors.value.length > 0) {
    ElMessage.warning('请先修正错误后再导入');
    return;
  }

  importing.value = true;
  try {
    // 先创建题库
    const bankResult = await window.electronAPI.questionBank.create({
      name: bankName.value || '未命名题库',
      category: 'Excel导入'
    });

    if (!bankResult.success) {
      ElMessage.error('创建题库失败');
      return;
    }

    // 批量导入题目
    const importResult = await window.electronAPI.question.batchImport({
      bankId: bankResult.bankId,
      questions: parsedData.value.questions
    });

    if (importResult.success) {
      ElMessage.success(`成功导入 ${importResult.importedCount} 道题目到 "${bankName.value}" 题库`);
      resetState();
    } else {
      ElMessage.error('导入题目失败');
    }
  } catch (error) {
    console.error('导入失败:', error);
    ElMessage.error('导入数据失败');
  } finally {
    importing.value = false;
  }
}

function cancelImport() {
  resetState();
  ElMessage.info('已取消导入');
}

function resetState() {
  fileName.value = '';
  filePath.value = '';
  bankName.value = '';
  parsedData.value = null;
  errors.value = [];
}
</script>

<style scoped>
.excel-import-view {
  height: 100%;
  overflow-y: auto;
}

.card-header {
  font-size: 18px;
  font-weight: bold;
}

.action-buttons {
  margin: 20px 0;
}

.file-info {
  margin: 20px 0;
  padding: 20px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.file-info span {
  font-weight: bold;
}

.upload-area {
  margin: 20px 0;
}

.preview-section {
  margin-top: 20px;
}

.more-hint {
  text-align: center;
  color: #909399;
  padding: 10px;
}

.import-actions {
  margin-top: 20px;
  text-align: center;
}

.import-actions .el-button {
  margin: 0 10px;
}

.el-alert ul {
  margin: 10px 0 0 0;
  padding-left: 20px;
}

.el-alert li {
  margin-bottom: 5px;
}
</style>