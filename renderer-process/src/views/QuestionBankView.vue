<template>
  <div class="question-bank-view">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>题库管理</span>
          <el-button type="primary" @click="showCreateDialog = true">
            <el-icon><Plus /></el-icon>
            创建题库
          </el-button>
        </div>
      </template>

      <!-- 题库列表 -->
      <el-table :data="banks" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="题库名称" width="250" />
        <el-table-column prop="category" label="分类" width="150" />
        <el-table-column prop="question_count" label="题目数量" width="120">
          <template #default="{ row }">
            <el-tag>{{ row.question_count || 0 }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="create_time" label="创建时间" width="180" />
        <el-table-column label="操作" fixed="right" width="300">
          <template #default="{ row }">
            <el-button size="small" @click="editBank(row)">编辑</el-button>
            <el-button size="small" @click="viewQuestions(row)">查看题目</el-button>
            <el-button size="small" type="danger" @click="confirmDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 空状态 -->
      <el-empty v-if="!loading && banks.length === 0" description="暂无题库，请创建或导入" />
    </el-card>

    <!-- 创建题库对话框 -->
    <el-dialog v-model="showCreateDialog" title="创建题库" width="500px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="题库名称">
          <el-input v-model="form.name" placeholder="请输入题库名称" />
        </el-form-item>
        <el-form-item label="分类">
          <el-input v-model="form.category" placeholder="请输入分类，默认：默认分类" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showCreateDialog = false">取消</el-button>
        <el-button type="primary" @click="handleCreate">创建</el-button>
      </template>
    </el-dialog>

    <!-- 编辑题库对话框 -->
    <el-dialog v-model="showEditDialog" title="编辑题库" width="500px">
      <el-form :model="editForm" label-width="100px">
        <el-form-item label="题库名称">
          <el-input v-model="editForm.name" placeholder="请输入题库名称" />
        </el-form-item>
        <el-form-item label="分类">
          <el-input v-model="editForm.category" placeholder="请输入分类" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showEditDialog = false">取消</el-button>
        <el-button type="primary" @click="handleEdit">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, reactive } from 'vue';
import { useQuestionBankStore } from '@/stores/useQuestionBankStore';
import { ElMessage, ElMessageBox } from 'element-plus';

const questionBankStore = useQuestionBankStore();
const { banks, loading, fetchBanks, createBank, updateBank, deleteBank } = questionBankStore;

const showCreateDialog = ref(false);
const showEditDialog = ref(false);
const form = reactive({ name: '', category: '' });
const editForm = reactive({ id: null, name: '', category: '' });

onMounted(() => {
  fetchBanks();
});

async function handleCreate() {
  if (!form.name) {
    ElMessage.warning('请输入题库名称');
    return;
  }

  const result = await createBank(form.name, form.category);
  if (result.success) {
    ElMessage.success('创建成功');
    showCreateDialog.value = false;
    form.name = '';
    form.category = '';
  } else {
    ElMessage.error(result.error?.message || '创建失败');
  }
}

function editBank(bank) {
  editForm.id = bank.id;
  editForm.name = bank.name;
  editForm.category = bank.category;
  showEditDialog.value = true;
}

async function handleEdit() {
  if (!editForm.name) {
    ElMessage.warning('请输入题库名称');
    return;
  }

  const result = await updateBank(editForm.id, { name: editForm.name, category: editForm.category });
  if (result.success) {
    ElMessage.success('修改成功');
    showEditDialog.value = false;
  } else {
    ElMessage.error(result.error?.message || '修改失败');
  }
}

async function confirmDelete(bank) {
  await ElMessageBox.confirm('确定要删除这个题库吗？删除后无法恢复！', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  });

  const result = await deleteBank(bank.id);
  if (result.success) {
    ElMessage.success('删除成功');
  } else {
    ElMessage.error(result.error?.message || '删除失败');
  }
}

function viewQuestions(bank) {
  ElMessage.info('题目管理功能正在开发中');
}
</script>

<style scoped>
.question-bank-view {
  height: 100%;
  overflow-y: auto;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header span {
  font-size: 18px;
  font-weight: bold;
}

.el-table {
  width: 100%;
}
</style>