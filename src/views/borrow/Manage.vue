<template>
  <div class="page-container">
    <PageHeader title="借还办理" :breadcrumbs="['借阅业务', '借还办理']" />

    <el-row :gutter="20">
      <!-- 左侧：操作区域 -->
      <el-col :span="10">
        <div class="mc-panel" style="padding: 25px;">
          <h3 class="panel-title">📚 借书 / 还书</h3>

          <el-form :model="form" label-position="top" @submit.prevent>
            <!-- 读者ID -->
            <el-form-item>
              <label class="mc-label">读者学号 / 工号</label>
              <el-input
                  v-model="form.readerId"
                  placeholder="扫码或输入学号后回车"
                  @keyup.enter="fetchReaderInfo"
                  clearable
              >
                <template #append>
                  <el-button @click="fetchReaderInfo">查询</el-button>
                </template>
              </el-input>
            </el-form-item>

            <!-- 读者信息回显 -->
            <div v-if="currentReader" class="reader-info-box">
              <p><strong>姓名：</strong> {{ currentReader.name }}</p>
              <p>
                <strong>状态：</strong>
                <el-tag :type="currentReader.status === 1 ? 'success' : 'danger'" effect="dark">
                  {{ currentReader.status === 1 ? '借阅证正常' : '借阅证停用' }}
                </el-tag>
              </p>
              <p><strong>当前已借：</strong> {{ currentReader.borrowedCount }} 本</p>
            </div>

            <!-- 图书ISBN -->
            <el-form-item style="margin-top: 20px;">
              <label class="mc-label">图书 ISBN / 条码</label>
              <el-input
                  v-model="form.isbn"
                  placeholder="扫码或输入图书条码后回车"
                  @keyup.enter="handleBorrow"
                  clearable
              />
              <div class="input-hint">
                演示可输入：9787111213826、9787302511854、9787040396638
              </div>
            </el-form-item>

            <!-- 操作按钮 -->
            <div class="action-buttons">
              <McButton
                  block
                  :disabled="!currentReader || currentReader.status !== 1 || !form.isbn"
                  :loading="borrowLoading"
                  @click="handleBorrow"
              >
                📖 办理借书
              </McButton>
              <McButton
                  type="danger"
                  block
                  style="margin-top: 15px;"
                  :disabled="!currentReader || !form.isbn"
                  :loading="returnLoading"
                  @click="handleReturn"
              >
                📚 办理还书
              </McButton>
            </div>
          </el-form>
        </div>
      </el-col>

      <!-- 右侧：读者当前在借列表 (用于核对) -->
      <el-col :span="14">
        <div class="mc-panel" style="padding: 25px; height: 100%;">
          <h3 class="panel-title">📋 读者当前在借图书</h3>

          <el-empty v-if="!currentReader" description="请先查询读者信息" />
          <el-table
              v-else
              :data="currentBorrows"
              v-loading="listLoading"
              border
              style="width: 100%"
              empty-text="该读者暂无在借图书"
          >
            <el-table-column prop="bookTitle" label="书名" min-width="150" show-overflow-tooltip />
            <el-table-column prop="isbn" label="ISBN" width="130" />
            <el-table-column prop="borrowDate" label="借出日期" width="120">
              <template #default="scope">
                {{ formatDateTime(scope.row.borrowDate, 'YYYY-MM-DD') }}
              </template>
            </el-table-column>
            <el-table-column prop="dueDate" label="应还日期" width="120">
              <template #default="scope">
                <span :class="{ 'overdue-text': isOverdue(scope.row.dueDate) }">
                  {{ formatDateTime(scope.row.dueDate, 'YYYY-MM-DD') }}
                </span>
              </template>
            </el-table-column>
            <el-table-column label="状态" width="100" align="center">
              <template #default="scope">
                <el-tag
                    :type="isOverdue(scope.row.dueDate) ? 'danger' : 'warning'"
                    effect="dark"
                >
                  {{ isOverdue(scope.row.dueDate) ? '已逾期' : '在借中' }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import PageHeader from '@/components/common/PageHeader.vue'
import McButton from '@/components/common/McButton.vue'
import { borrowBook, returnBook, getCurrentBorrowsByReaderId } from '@/api/borrow'
import { getReaderByStudentId } from '@/api/reader'
import { formatDateTime, calculateOverdueDays } from '@/utils/format'

// 表单数据
const form = reactive({
  readerId: '',
  isbn: ''
})

const currentReader = ref(null)
const currentBorrows = ref([])
const borrowLoading = ref(false)
const returnLoading = ref(false)
const listLoading = ref(false)

// 1. 查询读者信息
const fetchReaderInfo = async () => {
  const studentNo = String(form.readerId || '').trim()
  if (!studentNo) {
    ElMessage.warning('请输入读者学号 / 工号')
    return
  }

  listLoading.value = true
  try {
    const res = await getReaderByStudentId(studentNo)
    if (res) {
      currentReader.value = res
      // 同时拉取该读者的在借列表
      await fetchBorrowList(res.id)
    } else {
      ElMessage.warning('未找到该读者，请核对学号')
      currentReader.value = null
      currentBorrows.value = []
    }
  } catch (error) {
    console.error(error)
  } finally {
    listLoading.value = false
  }
}

// 2. 获取读者当前在借列表
const fetchBorrowList = async (readerId) => {
  try {
    const res = await getCurrentBorrowsByReaderId(readerId)
    currentBorrows.value = res || []
  } catch (error) {
    console.error(error)
  }
}

// 3. 办理借书 (核心：状态机+事务)
const handleBorrow = async () => {
  if (!currentReader.value || !form.isbn) return

  // 前端预校验
  if (currentReader.value.status !== 1) {
    return ElMessage.error('该读者借阅证已停用，无法借书')
  }
  if (currentReader.value.borrowedCount >= 5) { // 假设上限为5本
    return ElMessage.error('该读者借阅数量已达上限')
  }

  borrowLoading.value = true
  try {
    await borrowBook({
      readerId: currentReader.value.id,
      isbn: String(form.isbn).trim()
    })
    ElMessage.success('借书成功')
    form.isbn = '' // 清空扫码框，方便下一次扫码
    await fetchReaderInfo() // 刷新状态和列表
  } catch (error) {
    // 错误提示已在 axios 拦截器处理，这里只需处理错误
    console.error('借书失败', error)
  } finally {
    borrowLoading.value = false
  }
}

// 4. 办理还书
const handleReturn = async () => {
  if (!currentReader.value || !form.isbn) return

  // 二次确认
  try {
    await ElMessageBox.confirm(
        `确认办理归还该图书吗？`,
        '还书确认',
        { confirmButtonText: '确认还书', cancelButtonText: '取消', type: 'warning' }
    )

    returnLoading.value = true
    await returnBook({
      readerId: currentReader.value.id,
      isbn: String(form.isbn).trim()
    })
    ElMessage.success('还书成功')
    form.isbn = ''
    await fetchReaderInfo() // 刷新状态
  } catch (error) {
    if (error !== 'cancel') {
      console.error('还书失败', error)
    }
  } finally {
    returnLoading.value = false
  }
}

// 判断是否逾期
const isOverdue = (dueDate) => {
  return calculateOverdueDays(dueDate) > 0
}
</script>

<style scoped>
.panel-title {
  font-family: var(--font-pixel);
  color: var(--mc-primary);
  margin-bottom: 20px;
  font-size: 16px;
  letter-spacing: 1px;
}
.mc-label {
  display: block;
  font-size: 14px;
  color: #ccc;
  margin-bottom: 8px;
  font-weight: bold;
}
.reader-info-box {
  background: rgba(255, 255, 255, 0.05);
  border: 2px dashed #444;
  padding: 15px;
  margin-bottom: 20px;
  color: #ddd;
}
.reader-info-box p {
  margin: 5px 0;
}
.input-hint {
  margin-top: 6px;
  font-size: 12px;
  color: #777;
  line-height: 1.5;
}
.action-buttons {
  margin-top: 30px;
}
.overdue-text {
  color: #e63b3b;
  font-weight: bold;
}

/* 深度修改 Element Plus 输入框样式 */
:deep(.el-input__wrapper) {
  background-color: #111;
  border: 2px solid #555;
  border-radius: 0;
  box-shadow: none;
}
:deep(.el-input__wrapper.is-focus) {
  border-color: var(--mc-primary);
}
:deep(.el-input__inner) {
  color: #fff;
}
:deep(.el-input-group__append) {
  background-color: #333;
  border: 2px solid #555;
  border-left: none;
  color: #fff;
  border-radius: 0;
}
</style>