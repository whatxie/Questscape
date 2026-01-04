<template>
  <div class="guide-view">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>使用指引</span>
        </div>
      </template>

      <el-collapse v-model="activeNames" accordion>
        <!-- Excel模板下载指引 -->
        <el-collapse-item title="1. Excel模板下载" name="1">
          <div class="guide-content">
            <h3>如何下载标准模板</h3>
            <el-steps :active="1" direction="vertical">
              <el-step title="进入题库管理页面" description='在左侧菜单中点击"题库管理"，然后点击"导入题库"按钮' />
              <el-step title="下载模板" description='点击"下载标准模板"按钮，系统会自动生成并下载Excel模板文件' />
              <el-step title="模板说明" description="模板包含题库名称、题目内容、题型、选项、答案、解析等字段" />
            </el-steps>
            
            <el-divider></el-divider>
            
            <el-alert title="模板字段说明" type="info" :closable="false">
              <ul>
                <li><strong>题库名称</strong>：第一行填写题库名称</li>
                <li><strong>题目内容</strong>：题目的具体内容</li>
                <li><strong>题型</strong>：支持"单选题"、"多选题"、"判断题"、"填空题"</li>
                <li><strong>选项A/B/C/D</strong>：单选题和多选题需要填写选项</li>
                <li><strong>答案</strong>：单选题填A/B/C/D，多选题填如"AB"，判断题填A(对)/B(错)，填空题填具体答案</li>
                <li><strong>解析</strong>：题目的详细解析说明</li>
                <li><strong>知识点</strong>：题目所属的知识点分类</li>
                <li><strong>难度</strong>：简单/中等/困难</li>
              </ul>
            </el-alert>
          </div>
        </el-collapse-item>

        <!-- Excel导入指引 -->
        <el-collapse-item title="2. Excel题库导入" name="2">
          <div class="guide-content">
            <h3>如何导入Excel题目</h3>
            <el-steps :active="2" direction="vertical">
              <el-step title="准备Excel文件" description="使用下载的标准模板或按照模板格式整理题目数据" />
              <el-step title="上传文件" description="在导入页面点击上传区域，选择整理好的Excel文件" />
              <el-step title="解析并预览" description="系统会自动解析文件，展示数据预览和错误信息" />
              <el-step title="导入数据库" description='确认无误后，点击"导入到数据库"完成导入' />
            </el-steps>

            <el-divider></el-divider>

            <el-alert title="常见问题" type="warning" :closable="false">
              <ul>
                <li>如果数据格式错误，系统会标注错误行和错误信息，请修改后重新上传</li>
                <li>选项列只填写有内容的选项列，没有的选项可以留空</li>
                <li>答案必须准确，单选题选多个字母将被视为错误</li>
                <li>建议每次导入不超过1000题，避免导入时间过长</li>
              </ul>
            </el-alert>
          </div>
        </el-collapse-item>

        <!-- 刷题指引 -->
        <el-collapse-item title="3. 刷题练习" name="3">
          <div class="guide-content">
            <h3>如何进行刷题练习</h3>
            
            <h4>顺序刷题</h4>
            <p>按照题库原始顺序逐题练习，适合系统学习。点击题目选项或输入答案，然后点击"提交答案"</p>
            
            <h4>随机刷题</h4>
            <p>从题库中随机抽取指定数量的题目，适合检测学习成果</p>
            
            <h4>模拟考试</h4>
            <p>设置考试时长和题目数量，系统随机抽取题目进行限时考试，结束后自动计分</p>
            
            <h4>错题重刷</h4>
            <p>专门针对错题本中的题目进行练习，可以按知识点筛选</p>

            <el-divider></el-divider>

            <el-alert title="答题技巧" type="success" :closable="false">
              <ul>
                <li>可以标记题目为"不确定"或"需复习"，方便后续专项复习</li>
                <li>可以点击"跳过"暂时不回答本题</li>
                <li>提交答案后会显示正确答案和解析，帮助理解</li>
                <li>答错题目会自动添加到错题本</li>
              </ul>
            </el-alert>
          </div>
        </el-collapse-item>

        <!-- 错题管理指引 -->
        <el-collapse-item title="4. 错题本管理" name="4">
          <div class="guide-content">
            <h3>如何管理错题</h3>
            <el-steps :active="1" direction="vertical">
              <el-step title="查看错题列表" description='在"错题本"页面可以看到所有答错的题目' />
              <el-step title="筛选错题" description="可以按知识点筛选，针对性查看薄弱环节" />
              <el-step title="错题详情" description='点击"详情"可以查看完整的题目信息、答案和解析' />
              <el-step title="移除错题" description='掌握的错题可以点击"移除"从错题本中删除' />
            </el-steps>

            <el-divider></el-divider>

            <el-alert title="错题统计" type="info" :closable="false">
              <p>错题本会记录每道题的首次答错时间、累计答错次数、最近重刷时间和重刷正确次数</p>
              <p>建议定期重刷错题，直到完全掌握</p>
            </el-alert>
          </div>
        </el-collapse-item>

        <!-- 数据统计指引 -->
        <el-collapse-item title="5. 数据统计查看" name="5">
          <div class="guide-content">
            <h3>如何查看统计数据</h3>
            
            <h4>整体统计</h4>
            <p>显示总答题数、正确题数、错误题数、正确率等核心数据</p>
            
            <h4>知识点掌握度分析</h4>
            <p>按知识点分类统计，了解各知识点的掌握情况，识别薄弱环节</p>
            
            <h4>题型答题情况</h4>
            <p>统计不同题型的答题正确率，找出需要加强的题型</p>

            <el-divider></el-divider>

            <el-alert title="学习建议" type="success" :closable="false">
              <ul>
                <li>正确率低于70%的知识点需要重点复习</li>
                <li>建议每周查看一次统计数据，调整学习计划</li>
                <li>结合错题本，针对薄弱知识点专项练习</li>
              </ul>
            </el-alert>
          </div>
        </el-collapse-item>

        <!-- 数据备份恢复指引 -->
        <el-collapse-item title="6. 数据备份与恢复" name="6">
          <div class="guide-content">
            <h3>如何备份和恢复数据</h3>
            
            <h4>数据备份</h4>
            <p>在"应用设置"页面点击"备份数据"按钮，系统会将所有数据导出为Excel文件</p>
            
            <h4>数据恢复</h4>
            <p>从备份的Excel文件中恢复题库和刷题数据（注意：恢复会覆盖当前数据）</p>

            <el-divider></el-divider>

            <el-alert title="注意事项" type="warning" :closable="false">
              <ul>
                <li>建议定期备份数据，避免数据丢失</li>
                <li>更换设备前请先备份数据</li>
                <li>恢复数据前请确保已有当前数据的备份</li>
                <li>备份文件包含所有题库、题目、刷题记录和错题数据</li>
              </ul>
            </el-alert>
          </div>
        </el-collapse-item>
      </el-collapse>
    </el-card>

    <div class="contact-info">
      <el-card>
        <template #header>
          <span>技术支持</span>
        </template>
        <p>如遇到问题或有建议，请反馈给技术支持团队</p>
        <p>邮箱：support@example.com</p>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';

const activeNames = ref(['1']);
</script>

<style scoped>
.guide-view {
  height: 100%;
  overflow-y: auto;
}

.card-header {
  font-size: 18px;
  font-weight: bold;
}

.guide-content h3 {
  font-size: 16px;
  margin-bottom: 15px;
  color: #333;
}

.guide-content h4 {
  font-size: 14px;
  margin: 15px 0 10px 0;
  color: #409EFF;
}

.guide-content p {
  margin: 10px 0;
  line-height: 1.6;
  color: #666;
}

.contact-info {
  margin-top: 20px;
}

.contact-info p {
  margin: 5px 0;
  color: #666;
}

.el-collapse-item ul {
  margin: 10px 0 0 0;
  padding-left: 20px;
}

.el-collapse-item li {
  margin-bottom: 8px;
  line-height: 1.6;
}
</style>