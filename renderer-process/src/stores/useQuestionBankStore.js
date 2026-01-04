import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useQuestionBankStore = defineStore('questionBank', () => {
  const banks = ref([]);
  const currentBank = ref(null);
  const loading = ref(false);

  /**
   * 获取题库列表
   */
  async function fetchBanks() {
    loading.value = true;
    try {
      const result = await window.electronAPI.questionBank.list();
      if (result.success) {
        banks.value = result.banks;
      }
    } catch (error) {
      console.error('获取题库列表失败:', error);
    } finally {
      loading.value = false;
    }
  }

  /**
   * 创建题库
   */
  async function createBank(name, category) {
    loading.value = true;
    try {
      const result = await window.electronAPI.questionBank.create({ name, category });
      if (result.success) {
        await fetchBanks();
      }
      return result;
    } catch (error) {
      console.error('创建题库失败:', error);
      return { success: false, error: { message: '创建题库失败' } };
    } finally {
      loading.value = false;
    }
  }

  /**
   * 更新题库
   */
  async function updateBank(bankId, data) {
    loading.value = true;
    try {
      const result = await window.electronAPI.questionBank.update({ bankId, ...data });
      if (result.success) {
        await fetchBanks();
      }
      return result;
    } catch (error) {
      console.error('更新题库失败:', error);
      return { success: false, error: { message: '更新题库失败' } };
    } finally {
      loading.value = false;
    }
  }

  /**
   * 删除题库
   */
  async function deleteBank(bankId) {
    loading.value = true;
    try {
      const result = await window.electronAPI.questionBank.delete({ bankId });
      if (result.success) {
        await fetchBanks();
      }
      return result;
    } catch (error) {
      console.error('删除题库失败:', error);
      return { success: false, error: { message: '删除题库失败' } };
    } finally {
      loading.value = false;
    }
  }

  /**
   * 设置当前题库
   */
  function setCurrentBank(bank) {
    currentBank.value = bank;
  }

  return {
    banks,
    currentBank,
    loading,
    fetchBanks,
    createBank,
    updateBank,
    deleteBank,
    setCurrentBank
  };
});