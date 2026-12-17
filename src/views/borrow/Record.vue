<template>
  <div class="page-container">
    <PageHeader title="借阅流水" :breadcrumbs="['借阅业务', '借阅流水']" />

    <!-- 搜索区域 -->
    <div class="search-bar mc-panel" style="padding: 15px 20px; margin-bottom: 20px;">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <!-- 读者角色隐藏读者ID搜索框 -->
        <el-form-item label="读者学号" v-if="isAdmin">
          <el-input v-model="searchForm.readerId" placeholder="请输入学号查询" clearable />
        </el-form-item>
        <el-form-item label="图书ISBN">
          <el-input v-model="searchForm.isbn" placeholder="请输入ISBN" clearable />
        </el-form-item>
        <el-form-item label="借阅状态">
          <el-select v-model="searchForm.status" placeholder="全部状态" clearable style="width: 150px">
            <el-option label="在借中" value="BORROWED" />
            <el-option label="续借中" value="RENEWED" />
            <el-option label="已归还" value="RETURNED" />
            <el-option label="已逾期" value="OVERDUE" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <McButton @click="handleSearch">查询</McButton>
        </el-form-item>
      </el-form>
    </div>

    <!-- 记录表格 -->
    <div class="table-container mc-panel" style="padding: 20px;">
      <el-table :data="tableData" v-loading="loading" border stripe style="width: 100%">
        <el-table-column prop="bookTitle" label="书名" min-width="150" show-overflow-tooltip />
        <el-table-column prop="isbn" label="ISBN" width="130" />
        <el-table-column v-if="isAdmin" prop="readerName" label="读者" width="100" />

        <el-table-column prop="borrowDate" label="借出日期" width="160">
          <template #default="scope">{{ formatDateTime(scope.row.borrowDate) }}</template>
        </el-table-column>
        <el-table-column prop="dueDate" label="应还日期" width="160">
          <template #default="scope">{{ formatDateTime(scope.row.dueDate) }}</template>
        </el-table-column>
        <el-table-column prop="returnDate" label="实际归还日期" width="160">
          <template #default="scope">{{ scope.row.returnDate ? formatDateTime(scope.row.returnDate) : '-' }}</template>
        </el-table-column>

        <!-- 状态显示 -->
        <el-table-column label="状态" width="120" align="center">
          <template #default="scope">
            <el-tag :type="getStatusTagType(scope.row.status)" effect="dark">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>

        <!-- 续借次数 -->
        <el-table-column prop="renewCount" label="续借次数" width="100" align="center" />
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
            v-model:current-page="pageInfo.page"
            v-model:page-size="pageInfo.size"
            :total="pageInfo.total"
            layout="total, prev, pager, next"
            @current-change="fetchData"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import PageHeader from '@/components/common/PageHeader.vue'
import McButton from '@/components/common/McButton.vue'
import { getBorrowRecords } from '@/api/borrow'
import { formatDateTime } from '@/utils/format'
import { useUserStore } from '@/store/modules/user'

const userStore = useUserStore()
const isAdmin = computed(() => ['admin', 'sysadmin'].includes(userStore.role))

const loading = ref(false)
const tableData = ref([])

const searchForm = reactive({
  readerId: '',
  isbn: '',
  status: ''
})

const pageInfo = reactive({
  page: 1,
  size: 10,
  total: 0
})

// 状态字典映射
const statusMap = {
  BORROWED: { text: '在借中', type: 'warning' },
  RENEWED: { text: '已续借', type: 'primary' },
  RETURNED: { text: '已归还', type: 'success' },
  OVERDUE: { text: '已逾期', type: 'danger' }
}

const getStatusText = (status) => statusMap[status]?.text || '未知'
const getStatusTagType = (status) => statusMap[status]?.type || 'info'

// 获取数据
const fetchData = async () => {
  loading.value = true
  try {
    // 如果是读者端，后端通常会从 Token 里解析用户ID，无需传 readerId
    // 如果是管理员，可以带 searchForm.readerId
    const params = {
      ...searchForm,
      page: pageInfo.page,
      size: pageInfo.size
    }
    const res = await getBorrowRecords(params)
    tableData.value = res?.records || res?.list || []
    pageInfo.total = res?.total || 0
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pageInfo.page = 1
  fetchData()
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.search-form {
  display: flex;
  flex-wrap: wrap;
}
:deep(.el-form-item__label) {
  color: #ccc;
}
.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>