<template>
  <div class="page-container">
    <!-- 顶部页头 -->
    <PageHeader title="图书管理" :breadcrumbs="['图书管理', '图书列表']">
      <template #action>
        <McButton @click="handleAdd">+ 新增图书</McButton>
      </template>
    </PageHeader>

    <!-- 搜索区域 -->
    <div class="search-bar mc-panel" style="padding: 15px 20px; margin-bottom: 20px;">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="书名/作者/ISBN">
          <el-input v-model="searchForm.keyword" placeholder="请输入关键词" clearable @keyup.enter="handleSearch" />
        </el-form-item>
        <el-form-item label="分类">
          <el-select v-model="searchForm.categoryId" placeholder="全部分类" clearable style="width: 170px">
            <el-option
                v-for="item in categoryList"
                :key="item.id"
                :label="item.name"
                :value="item.id"
            />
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
        <el-table-column prop="isbn" label="ISBN" width="140" />
        <el-table-column prop="title" label="书名" min-width="160" show-overflow-tooltip />
        <el-table-column prop="author" label="作者" width="110" show-overflow-tooltip />
        <el-table-column prop="publisher" label="出版社" width="150" show-overflow-tooltip />
        <el-table-column prop="categoryName" label="分类" width="100" show-overflow-tooltip />
        <el-table-column prop="location" label="馆藏位置" width="120" show-overflow-tooltip />

        <!-- 自定义列：库存状态 -->
        <el-table-column label="在借/总藏" width="110" align="center">
          <template #default="scope">
            <span class="stock-text">
              {{ scope.row.borrowCount ?? scope.row.borrowedCount }} / {{ scope.row.totalCount }}
            </span>
          </template>
        </el-table-column>

        <!-- 自定义列：可借状态 (对应你文档的借阅状态机) -->
        <el-table-column label="状态" width="90" align="center">
          <template #default="scope">
            <el-tag
                :type="scope.row.availableCount > 0 ? 'success' : 'danger'"
                effect="dark"
            >
              {{ scope.row.availableCount > 0 ? '可借' : '已借完' }}
            </el-tag>
          </template>
        </el-table-column>

        <!-- 操作列 -->
        <el-table-column label="操作" width="160" fixed="right" align="center">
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
              下架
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
    <BookDialog
        v-model="dialogVisible"
        :edit-data="currentRow"
        :category-list="categoryList"
        @success="fetchData"
    />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import PageHeader from '@/components/common/PageHeader.vue'
import McButton from '@/components/common/McButton.vue'
import BookDialog from './components/BookDialog.vue'
import { getBookList, deleteBook, getCategoryList } from '@/api/book'

// ===== 状态定义 =====
const loading = ref(false)
const tableData = ref([])
const categoryList = ref([])
const dialogVisible = ref(false)
const currentRow = ref(null) // 当前编辑的行数据，null 表示新增

// 搜索参数
const searchForm = reactive({
  keyword: '',
  categoryId: null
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
    // 合并搜索和分页参数
    const params = {
      ...searchForm,
      page: pageInfo.page,
      size: pageInfo.size
    }
    const res = await getBookList(params)
    tableData.value = res?.records || res?.list || []
    pageInfo.total = res?.total || 0
  } catch (error) {
    console.error('获取图书列表失败', error)
  } finally {
    loading.value = false
  }
}

// 获取分类下拉数据
const fetchCategories = async () => {
  try {
    const res = await getCategoryList()
    categoryList.value = Array.isArray(res) ? res : res?.records || []
  } catch (error) {
    console.error('获取分类失败', error)
  }
}

// 搜索与重置
const handleSearch = () => {
  pageInfo.page = 1
  fetchData()
}
const handleReset = () => {
  searchForm.keyword = ''
  searchForm.categoryId = null
  handleSearch()
}
const handleSizeChange = () => {
  pageInfo.page = 1
  fetchData()
}

// 新增图书
const handleAdd = () => {
  currentRow.value = null
  dialogVisible.value = true
}

// 编辑图书
const handleEdit = (row) => {
  currentRow.value = { ...row }
  dialogVisible.value = true
}

// 删除图书 (下架)
const handleDelete = (row) => {
  ElMessageBox.confirm(
      `确定要将《${row.title}》下架吗？下架后将无法借阅。`,
      '警告',
      {
        confirmButtonText: '确定下架',
        cancelButtonText: '取消',
        type: 'warning',
      }
  ).then(async () => {
    try {
      await deleteBook(row.id)
      ElMessage.success('下架成功')
      // 如果当前页只有一条数据，且不是第一页，删除后自动跳到上一页
      if (tableData.value.length === 1 && pageInfo.page > 1) {
        pageInfo.page--
      }
      fetchData()
    } catch (error) {
      console.error(error)
    }
  }).catch(() => {
    // 取消删除
  })
}

// ===== 生命周期 =====
onMounted(() => {
  fetchCategories()
  fetchData()
})
</script>

<style scoped>
.search-form {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
}
/* 强制 Element 表单 label 变成白色，适应暗色背景 */
:deep(.el-form-item__label) {
  color: #ccc;
}
.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
.stock-text {
  font-weight: bold;
  color: #ffaa00;
}
</style>