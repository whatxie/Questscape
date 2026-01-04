<template>
  <div class="mistake-view">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>错题本</span>
          <div>
            <el-button type="primary" @click="loadMistakes">
              <el-icon><Refresh /></el-icon>
              刷新
            </el-button>
          </div>
        </div>
      </template>

      <!-- 筛选 -->
      <el-row :gutter="20" style="margin-bottom: 20px">
        <el-col :span="12">
          <el-input
            v-model="filterKnowledgePoint"
            placeholder="按知识点筛选"
            clearable
            @change="loadMistakes"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-col>
        <el-col :span="12">
          <el-button-group>
            <el-button type="primary" @click="startReview">
              <el-icon><EditPen /></el-icon>
              开始重刷
            </el-button>
            <el-button type="success" @click="exportMistakes">
              <el-icon><Download /></el-icon>
              导出错题
            </el-button>
          </el-button-group>
        </el-col>
      </el-row>

      <!-- 错题列表 -->
      <el-table :data="mistakes" v-loading="loading" stripe>
        <el-table-column prop="question.id" label="ID" width="80" />
        <el-table-column prop="question.bankName" label="题库" width="150" />
        <el-table-column prop="question.content" label="题目内容" min-width="300" show-overflow-tooltip />
        <el-table-column prop="question.type" label="题型" width="100" />
        <el-table-column prop="wrongCount" label="错误次数" width="100">
          <template #default="{ row }">
            <el-tag type="danger">{{ row.wrongCount }} 次</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="question.difficulty" label="难度" width="80" />
        <el-table-column prop="firstWrongTime" label="首次答错时间" width="180" />
        <el-table-column label="操作" fixed="right" width="200">
          <template #default="{ row }">
            <el-button size="small" @click="viewDetail(row)">详情</el-button>
            <el-button size="small" type="danger" @click="removeMistake(row)">移除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 空状态 -->
      <el-empty v-if="!loading && mistakes.length === 0" description="暂无错题，继续加油！" />
    </el-card>

    <!-- 错题详情对话框 -->
    <el-dialog v-model="showDetailDialog" title="错题详情" width="800px">
      <div v-if="currentMistake" class="mistake-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="题库">{{ currentMistake.question.bankName }}</el-descriptions-item>
          <el-descriptions-item label="题型">{{ currentMistake.question.type }}</el-descriptions-item>
          <el-descriptions-item label="难度">{{ currentMistake.question.difficulty }}</el-descriptions-item>
          <el-descriptions-item label="首次答错时间">{{ currentMistake.firstWrongTime }}</el-descriptions-item>
          <el-descriptions-item label="错误次数" :span="2">
            <el-tag type="danger">{{ currentMistake.wrongCount }} 次</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="重刷正确次数" :span="2">
            <el-tag type="success">{{ currentMistake.reviewCorrectCount }} 次</el-tag>
          </el-descriptions-item>
        </el-descriptions>

        <el-divider>题目内容</el-divider>
        <h3>{{ currentMistake.question.content }}</h3>

        <div v-if="currentMistake.question.options" class="options">
          <p v-if="currentMistake.question.options.A">A. {{ currentMistake.question.options.A }}</p>
          <p v-if="currentMistake.question.options.B">B. {{ currentMistake.question.options.B }}</p>
          <p v-if="currentMistake.question.options.C">C. {{ currentMistake.question.options.C }}</p>
          <p v-if="currentMistake.question.options.D">D. {{ currentMistake.question.options.D }}</p>
        </div>

        <el-divider>答案与解析</el-divider>
        <p><strong>正确答案：</strong>{{ currentMistake.question.answer }}</p>
        <p v-if="currentMistake.question.analysis">
          <strong>解析：</strong>{{ currentMistake.question.analysis }}
        </p>
        <p v-if="currentMistake.question.knowledgePoint">
          <strong>知识点：</strong>{{ currentMistake.question.knowledgePoint }}
        </p>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';

const loading = ref(false);
const filterKnowledgePoint = ref('');
const mistakes = ref([]);
const showDetailDialog = ref(false);
const currentMistake = ref(null);

onMounted(() => {
  loadMistakes();
});

async function loadMistakes() {
  loading.value = true;
  try {
    const result = await window.electronAPI.mistake.list({
      knowledgePoint: filterKnowledgePoint.value || undefined
    });

    if (result.success) {
      mistakes.value = result.mistakes;
    } else {
      ElMessage.error(result.error?.message || '加载错题失败');
    }
  } catch (error) {
    console.error('加载错题失败:', error);
    ElMessage.error('加载错题失败');
  } finally {
    loading.value = false;
  }
}

function viewDetail(mistake) {
  currentMistake.value = mistake;
  showDetailDialog.value = true;
}

async function removeMistake(mistake) {
  await ElMessageBox.confirm('确定要移除这道错题吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  });

  loading.value = true;
  try {
    const result = await window.electronAPI.mistake.remove({ mistakeId: mistake.id });
    
    if (result.success) {
      ElMessage.success('移除成功');
      loadMistakes();
    } else {
      ElMessage.error(result.error?.message || '移除失败');
    }
  } catch (error) {
    console.error('移除错题失败:', error);
    ElMessage.error('移除失败');
  } finally {
    loading.value = false;
  }
}

function startReview() {
  ElMessage.info('错题重刷功能将在刷题界面中的错题重刷模式中使用');
}

function exportMistakes() {
  ElMessage.info('错题导出功能正在开发中，暂时可以通过Excel导出功能导出');
}
</script>

<style scoped>
.mistake-view {
  height: 100%;
  overflow-y: auto;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 18px;
  font-weight: bold;
}

.mistake-detail h3 {
  font-size: 18px;
  line-height: 1.6;
  margin-bottom: 20px;
}

.options p {
  margin: 10px 0;
  padding: 10px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.options p strong {
  margin-right: 5px;
}
</style>