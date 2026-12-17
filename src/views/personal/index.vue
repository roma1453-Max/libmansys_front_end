<template>
  <div class="page-container">
    <PageHeader title="个人借阅中心" :breadcrumbs="['个人中心', '我的借阅']" />

    <!-- 统计卡片区域 -->
    <el-row :gutter="20" style="margin-bottom: 20px;">
      <el-col :span="8">
        <div class="mc-panel stat-card">
          <div class="stat-icon">📚</div>
          <div class="stat-info">
            <div class="stat-num">{{ currentBorrows.length }}</div>
            <div class="stat-label">当前在借</div>
          </div>
        </div>
      </el-col>
      <el-col :span="8">
        <div class="mc-panel stat-card">
          <div class="stat-icon" style="color: #e63b3b;">⚠️</div>
          <div class="stat-info">
            <div class="stat-num" style="color: #e63b3b;">{{ overdueCount }}</div>
            <div class="stat-label">即将/已逾期</div>
          </div>
        </div>
      </el-col>
      <el-col :span="8">
        <div class="mc-panel stat-card">
          <div class="stat-icon">✅</div>
          <div class="stat-info">
            <div class="stat-num">{{ historyTotal }}</div>
            <div class="stat-label">历史借阅总数</div>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 标签页切换 -->
    <div class="mc-panel" style="padding: 20px;">
      <el-tabs v-model="activeTab" class="mc-tabs" @tab-change="handleTabChange">

        <!-- 当前在借 -->
        <el-tab-pane label="当前借阅" name="current">
          <el-table :data="currentBorrows" v-loading="loadingCurrent" border style="width: 100%">
            <el-table-column prop="bookTitle" label="书名" min-width="180" show-overflow-tooltip />
            <el-table-column prop="isbn" label="ISBN" width="150" />
            <el-table-column prop="borrowDate" label="借出日期" width="120">
              <template #default="scope">{{ formatDateTime(scope.row.borrowDate, 'YYYY-MM-DD') }}</template>
            </el-table-column>
            <el-table-column prop="dueDate" label="应还日期" width="120">
              <template #default="scope">
                <span :class="{ 'overdue-text': isOverdue(scope.row.dueDate) }">
                  {{ formatDateTime(scope.row.dueDate, 'YYYY-MM-DD') }}
                </span>
              </template>
            </el-table-column>

            <!-- 剩余天数/逾期天数提示 -->
            <el-table-column label="状态" width="120" align="center">
              <template #default="scope">
                <el-tag
                    :type="getStatusType(scope.row.dueDate)"
                    effect="dark"
                >
                  {{ getStatusText(scope.row.dueDate) }}
                </el-tag>
              </template>
            </el-table-column>

            <!-- 操作列 -->
            <el-table-column label="操作" width="150" align="center" fixed="right">
              <template #default="scope">
                <!-- 逾期图书不允许续借 -->
                <McButton
                    size="small"
                    :disabled="isOverdue(scope.row.dueDate) || scope.row.renewCount >= 2"
                    :loading="renewingId === scope.row.id"
                    @click="handleRenew(scope.row)"
                    style="padding: 6px 10px; font-size: 12px;"
                >
                  续借
                </McButton>
                <div v-if="scope.row.renewCount >= 2" style="font-size: 12px; color: #888; margin-top: 5px;">
                  已达续借上限
                </div>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <!-- 历史借阅 -->
        <el-tab-pane label="历史借阅" name="history">
          <el-table :data="historyBorrows" v-loading="loadingHistory" border style="width: 100%">
            <el-table-column prop="bookTitle" label="书名" min-width="180" show-overflow-tooltip />
            <el-table-column prop="isbn" label="ISBN" width="150" />
            <el-table-column prop="borrowDate" label="借出日期" width="120">
              <template #default="scope">{{ formatDateTime(scope.row.borrowDate, 'YYYY-MM-DD') }}</template>
            </el-table-column>
            <el-table-column prop="returnDate" label="实际归还日期" width="140">
              <template #default="scope">{{ scope.row.returnDate ? formatDateTime(scope.row.returnDate, 'YYYY-MM-DD') : '-' }}</template>
            </el-table-column>
            <el-table-column label="借阅结果" width="120" align="center">
              <template #default="scope">
                <el-tag
                    :type="scope.row.status === 'RETURNED' ? 'success' : 'danger'"
                    effect="plain"
                >
                  {{ scope.row.status === 'RETURNED' ? '正常归还' : '逾期归还' }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>

          <!-- 历史记录分页 -->
          <div class="pagination-container" style="margin-top: 20px; display: flex; justify-content: flex-end;">
            <el-pagination
                v-model:current-page="historyPage.page"
                v-model:page-size="historyPage.size"
                :total="historyTotal"
                layout="total, prev, pager, next"
                @current-change="fetchHistory"
            />
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import PageHeader from '@/components/common/PageHeader.vue'
import McButton from '@/components/common/McButton.vue'
import { getCurrentBorrows, getHistoryBorrows, renewBook } from '@/api/personal'
import { formatDateTime, calculateOverdueDays } from '@/utils/format'

// ===== 状态定义 =====
const activeTab = ref('current')
const loadingCurrent = ref(false)
const loadingHistory = ref(false)
const renewingId = ref(null)

const currentBorrows = ref([])
const historyBorrows = ref([])

const historyPage = reactive({
  page: 1,
  size: 10
})
const historyTotal = ref(0)

// ===== 计算属性 =====
// 逾期数量统计
const overdueCount = computed(() => {
  return currentBorrows.value.filter(item => isOverdue(item.dueDate)).length
})

// ===== 核心方法 =====

// 判断是否逾期
const isOverdue = (dueDate) => {
  return calculateOverdueDays(dueDate) > 0
}

// 获取状态文本
const getStatusText = (dueDate) => {
  const days = calculateOverdueDays(dueDate)
  if (days > 0) return `逾期 ${days} 天`

  // 计算距离逾期还有几天
  const now = new Date()
  const due = new Date(dueDate)
  const diffDays = Math.ceil((due - now) / (1000 * 60 * 60 * 24))
  return diffDays <= 3 ? `仅剩 ${diffDays} 天` : '在借中'
}

const getStatusType = (dueDate) => {
  const days = calculateOverdueDays(dueDate)
  if (days > 0) return 'danger'

  const now = new Date()
  const due = new Date(dueDate)
  const diffDays = Math.ceil((due - now) / (1000 * 60 * 60 * 24))
  return diffDays <= 3 ? 'warning' : 'success'
}

// 获取当前借阅
const fetchCurrent = async () => {
  loadingCurrent.value = true
  try {
    const res = await getCurrentBorrows()
    currentBorrows.value = res || []
  } catch (error) {
    console.error(error)
  } finally {
    loadingCurrent.value = false
  }
}

// 获取历史借阅
const fetchHistory = async () => {
  loadingHistory.value = true
  try {
    const res = await getHistoryBorrows({
      page: historyPage.page,
      size: historyPage.size
    })
    historyBorrows.value = res?.records || res?.list || []
    historyTotal.value = res?.total || 0
  } catch (error) {
    console.error(error)
  } finally {
    loadingHistory.value = false
  }
}

// 切换 Tab 时按需加载数据
const handleTabChange = (tabName) => {
  if (tabName === 'current' && currentBorrows.value.length === 0) {
    fetchCurrent()
  } else if (tabName === 'history' && historyBorrows.value.length === 0) {
    fetchHistory()
  }
}

// 续借操作
const handleRenew = async (row) => {
  if (isOverdue(row.dueDate)) {
    return ElMessage.warning('图书已逾期，无法办理续借，请先归还图书')
  }

  try {
    await ElMessageBox.confirm(
        `确认续借《${row.bookTitle}》吗？续借后将延长借阅期限 30 天。`,
        '续借确认',
        { confirmButtonText: '确认续借', cancelButtonText: '取消', type: 'info' }
    )

    renewingId.value = row.id
    await renewBook(row.id)
    ElMessage.success('续借成功，应还日期已更新')

    // 刷新当前在借列表
    fetchCurrent()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('续借失败', error)
    }
  } finally {
    renewingId.value = null
  }
}

// 初始化
onMounted(() => {
  fetchCurrent()
  fetchHistory()
})
</script>

<style scoped>
/* ===== 统计卡片 ===== */
.stat-card {
  display: flex;
  align-items: center;
  padding: 20px;
  background: rgba(30, 30, 30, 0.8);
}
.stat-icon {
  font-size: 40px;
  margin-right: 20px;
}
.stat-info {
  display: flex;
  flex-direction: column;
}
.stat-num {
  font-family: var(--font-pixel);
  font-size: 28px;
  color: #fff;
  text-shadow: 2px 2px 0 #000;
}
.stat-label {
  font-size: 14px;
  color: #888;
  margin-top: 5px;
}

/* ===== 标签页样式重写 (适配暗色) ===== */
:deep(.el-tabs__item) {
  color: #aaa;
  font-size: 16px;
  font-family: var(--font-pixel);
}
:deep(.el-tabs__item.is-active) {
  color: var(--mc-primary);
}
:deep(.el-tabs__active-bar) {
  background-color: var(--mc-primary);
}
:deep(.el-tabs__nav-wrap::after) {
  background-color: #444;
}

/* 逾期红字提醒 */
.overdue-text {
  color: #e63b3b;
  font-weight: bold;
}

/* 表格适配暗色 */
:deep(.el-table) {
  background-color: transparent;
  --el-table-border-color: #333;
  --el-table-header-bg-color: #1a1a1a;
  --el-table-row-hover-bg-color: rgba(255, 255, 255, 0.05);
  color: #ccc;
}
:deep(.el-table th.el-table__cell) {
  background-color: #1a1a1a;
  color: #fff;
}
:deep(.el-table tr) {
  background-color: transparent;
}
</style>