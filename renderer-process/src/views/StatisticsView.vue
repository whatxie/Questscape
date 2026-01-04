<template>
  <div class="statistics-view">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>数据统计</span>
          <el-button type="primary" @click="loadStats">
            <el-icon><Refresh /></el-icon>
            刷新
          </el-button>
        </div>
      </template>

      <!-- 整体统计 -->
      <el-row :gutter="20">
        <el-col :span="6">
          <el-card class="stat-card">
            <el-statistic title="总答题数" :value="overallStats.totalCount" />
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card success">
            <el-statistic title="正确题数" :value="overallStats.correctCount" />
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card error">
            <el-statistic title="错误题数" :value="overallStats.wrongCount" />
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card warning">
            <el-statistic title="正确率" :value="overallStats.correctRate" suffix="%" />
          </el-card>
        </el-col>
      </el-row>

      <el-row :gutter="20" style="margin-top: 20px">
        <el-col :span="8">
          <el-card class="stat-card">
            <el-statistic title="题库数量" :value="overallStats.bankCount" />
          </el-card>
        </el-col>
        <el-col :span="8">
          <el-card class="stat-card">
            <el-statistic title="题目总数" :value="overallStats.questionCount" />
          </el-card>
        </el-col>
        <el-col :span="8">
          <el-card class="stat-card danger">
            <el-statistic title="错题数量" :value="overallStats.mistakeCount" />
          </el-card>
        </el-col>
      </el-row>

      <el-row :gutter="20" style="margin-top: 20px">
        <el-col :span="12">
          <el-card>
            <template #header>
              <span>知识点掌握度分析</span>
            </template>
            <el-table :data="knowledgePoints" max-height="300">
              <el-table-column prop="name" label="知识点" width="120" />
              <el-table-column prop="totalCount" label="总题数" width="80" align="center" />
              <el-table-column prop="correctCount" label="正确数" width="80" align="center" />
              <el-table-column label="正确率" width="100" align="center">
                <template #default="{ row }">
                  <el-tag :type="getCorrectRateType(row.correctRate)">{{ row.correctRate }}%</el-tag>
                </template>
              </el-table-column>
              <el-table-column label="掌握程度" width="120" align="center">
                <template #default="{ row }">
                  <el-progress
                    :percentage="row.correctRate"
                    :color="getProgressColor(row.correctRate)"
                    :stroke-width="10"
                  />
                </template>
              </el-table-column>
            </el-table>
          </el-card>
        </el-col>
        <el-col :span="12">
          <el-card>
            <template #header>
              <span>题型答题情况</span>
            </template>
            <el-table :data="questionTypes" max-height="300">
              <el-table-column prop="name" label="题型" width="100" />
              <el-table-column prop="totalCount" label="总答题数" width="100" align="center" />
              <el-table-column prop="correctCount" label="正确数" width="80" align="center" />
              <el-table-column label="正确率" width="100" align="center">
                <template #default="{ row }">
                  <el-tag :type="getCorrectRateType(row.correctRate)">{{ row.correctRate }}%</el-tag>
                </template>
              </el-table-column>
              <el-table-column label="答题情况" min-width="100" align="center">
                <template #default="{ row }">
                  <el-progress
                    :percentage="row.correctRate"
                    :color="getProgressColor(row.correctRate)"
                    :stroke-width="10"
                  />
                </template>
              </el-table-column>
            </el-table>
          </el-card>
        </el-col>
      </el-row>

      <!-- 薄弱知识点 -->
      <el-card style="margin-top: 20px">
        <template #header>
          <div class="card-header">
            <span>薄弱知识点（需重点复习）</span>
          </div>
        </template>
        <el-empty v-if="weakPoints.length === 0" description="暂无数据" />
        <el-table v-else :data="weakPoints" stripe>
          <el-table-column prop="name" label="知识点" width="150" />
          <el-table-column prop="totalCount" label="练习题数" width="120" align="center" />
          <el-table-column prop="correctCount" label="正确数" width="100" align="center" />
          <el-table-column prop="correctRate" label="正确率" width="100" align="center">
            <template #default="{ row }">
              <el-tag type="danger">{{ row.correctRate }}%</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="掌握程度" width="180" align="center">
            <template #default="{ row }">
              <el-progress
                :percentage="row.correctRate"
                :color="getProgressColor(row.correctRate)"
                :stroke-width="12"
              />
            </template>
          </el-table-column>
          <el-table-column label="操作" width="100" align="center">
            <template #default="{ row }">
              <el-button size="small" type="primary" @click="practiceWeakPoint(row)">
                针对练习
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { ElMessage } from 'element-plus';

const loading = ref(false);
const overallStats = ref({
  totalCount: 0,
  correctCount: 0,
  wrongCount: 0,
  correctRate: 0,
  bankCount: 0,
  questionCount: 0,
  mistakeCount: 0
});
const knowledgePoints = ref([]);
const questionTypes = ref([]);
const weakPoints = ref([]);

onMounted(() => {
  loadStats();
});

async function loadStats() {
  loading.value = true;
  try {
    // 获取整体统计
    const overallResult = await window.electronAPI.stats.overall();
    if (overallResult.success) {
      overallStats.value = overallResult.stats;
    }

    // 获取知识点统计
    const knowledgeResult = await window.electronAPI.stats.knowledgePoint();
    if (knowledgeResult.success) {
      knowledgePoints.value = knowledgeResult.knowledgePoints;
    }

    // 获取题型统计
    const typeResult = await window.electronAPI.stats.questionType();
    if (typeResult.success) {
      questionTypes.value = typeResult.types;
    }

    ElMessage.success('统计数据已更新');
  } catch (error) {
    console.error('加载统计数据失败:', error);
    ElMessage.error('加载统计数据失败');
  } finally {
    loading.value = false;
  }
}

function getCorrectRateType(rate) {
  if (rate >= 90) return 'success';
  if (rate >= 70) return '';
  if (rate >= 50) return 'warning';
  return 'danger';
}

function getProgressColor(rate) {
  if (rate >= 80) return '#67c23a';
  if (rate >= 60) return '#e6a23c';
  if (rate >= 40) return '#f56c6c';
  return '#909399';
}

function practiceWeakPoint(point) {
  ElMessage.info(`将在刷题页面中针对 "${point.name}" 练习，功能开发中`);
}
</script>

<style scoped>
.statistics-view {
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

.stat-card {
  text-align: center;
}

.stat-card.success {
  border-left: 4px solid #67c23a;
}

.stat-card.error {
  border-left: 4px solid #f56c6c;
}

.stat-card.warning {
  border-left: 4px solid #e6a23c;
}

.stat-card.danger {
  border-left: 4px solid #f56c6c;
  background-color: #fef0f0;
}
</style>