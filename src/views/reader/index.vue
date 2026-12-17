<template>
  <div class="page-container">
    <!-- 顶部页头 -->
    <PageHeader title="读者管理" :breadcrumbs="['读者管理', '读者列表']">
      <template #action>
        <McButton @click="handleAdd">+ 新增读者</McButton>
      </template>
    </PageHeader>

    <!-- 搜索区域 -->
    <div class="search-bar mc-panel" style="padding: 15px 20px; margin-bottom: 20px;">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="学号/姓名">
          <el-input v-model="searchForm.keyword" placeholder="请输入学号或姓名" clearable @keyup.enter="handleSearch" />
        </el-form-item>
        <el-form-item label="借阅证状态">
          <el-select v-model="searchForm.status" placeholder="全部状态" clearable style="width: 150px">
            <el-option label="正常" :value="1" />
            <el-option label="停用" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <McButton @click="handleSearch">查询</McButton>
          <McButton type="default" style="margin-left: 10px; background: #555; border-color: #333;" @click="handleReset">重置</McButton>
        </el-form-item>
      </el-form>
    </div>

    <!-- 数据表格区域 -->
    <div class="table-container mc-panel" style="padding: 20px;">
      <el-table :data="tableData" v-loading="loading" border stripe style="width: 100%">
        <el-table-column label="学号/工号" width="150">
          <template #default="scope">{{ scope.row.studentId || scope.row.studentNo }}</template>
        </el-table-column>
        <el-table-column prop="name" label="姓名" width="120" />
        <el-table-column prop="phone" label="联系电话" width="150" />

        <!-- 借阅证状态列 -->
        <el-table-column label="借阅证状态" width="150" align="center">
          <template #default="scope">
            <el-switch
                v-model="scope.row.status"
                :active-value="1"
                :inactive-value="0"
                inline-prompt
                active-text="启用"
                inactive-text="停用"
                @change="handleStatusChange(scope.row)"
                style="--el-switch-on-color: var(--mc-primary);"
            />
          </template>
        </el-table-column>

        <el-table-column prop="createTime" label="注册时间" width="180">
          <template #default="scope">
            {{ formatDateTime(scope.row.createTime) }}
          </template>
        </el-table-column>

        <!-- 操作列 -->
        <el-table-column label="操作" width="200" fixed="right" align="center">
          <template #default="scope">
            <McButton
                size="small"
                style="padding: 6px 10px; font-size: 12px;"
                @click="handleEdit(scope.row)"
            >
              编辑
            </McButton>
            <McButton
                type="danger"
                size="small"
                style="padding: 6px 10px; font-size: 12px; margin-left: 8px;"
                @click="handleDelete(scope.row)"
            >
              删除
            </McButton>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页组件 -->
      <div class="pagination-container">
        <el-pagination
            v-model:current-page="pageInfo.page"
            v-model:page-size="pageInfo.size"
            :page-sizes="[10, 20, 50]"
            :total="pageInfo.total"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="fetchData"
        />
      </div>
    </div>

    <!-- 新增/编辑弹窗 -->
    <ReaderDialog
        v-model="dialogVisible"
        :edit-data="currentRow"
        @success="fetchData"
    />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import PageHeader from '@/components/common/PageHeader.vue'
import McButton from '@/components/common/McButton.vue'
import ReaderDialog from './components/ReaderDialog.vue'
// 假设你在 api/reader.js 中定义了这些接口
import { getReaderList, deleteReader, updateReaderStatus } from '@/api/reader'
import { formatDateTime } from '@/utils/format'

// ===== 状态定义 =====
const loading = ref(false)
const tableData = ref([])
const dialogVisible = ref(false)
const currentRow = ref(null)

// 搜索参数
const searchForm = reactive({
  keyword: '',
  status: null
})

// 分页参数
const pageInfo = reactive({
  page: 1,
  size: 10,
  total: 0
})

// ===== 方法定义 =====

// 获取列表数据
const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      ...searchForm,
      page: pageInfo.page,
      size: pageInfo.size
    }
    const res = await getReaderList(params)
    tableData.value = res?.records || res?.list || []
    pageInfo.total = res?.total || 0
  } catch (error) {
    console.error('获取读者列表失败', error)
  } finally {
    loading.value = false
  }
}

// 搜索与重置
const handleSearch = () => {
  pageInfo.page = 1
  fetchData()
}
const handleReset = () => {
  searchForm.keyword = ''
  searchForm.status = null
  handleSearch()
}
const handleSizeChange = () => {
  pageInfo.page = 1
  fetchData()
}

// 启用/停用状态切换
const handleStatusChange = async (row) => {
  const action = row.status === 1 ? '启用' : '停用'
  try {
    await updateReaderStatus(row.id, row.status)
    ElMessage.success(`${action}成功`)
  } catch (error) {
    // 如果接口报错，需要把状态改回去
    row.status = row.status === 1 ? 0 : 1
    ElMessage.error(`${action}失败，请重试`)
  }
}

// 新增
const handleAdd = () => {
  currentRow.value = null
  dialogVisible.value = true
}

// 编辑
const handleEdit = (row) => {
  currentRow.value = { ...row }
  dialogVisible.value = true
}

// 删除
const handleDelete = (row) => {
  ElMessageBox.confirm(
      `确定要删除读者【${row.name}】的账号信息吗？`,
      '警告',
      {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'warning',
      }
  ).then(async () => {
    try {
      await deleteReader(row.id)
      ElMessage.success('删除成功')
      if (tableData.value.length === 1 && pageInfo.page > 1) {
        pageInfo.page--
      }
      fetchData()
    } catch (error) {
      console.error(error)
    }
  }).catch(() => {})
}

// ===== 生命周期 =====
onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.search-form {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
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