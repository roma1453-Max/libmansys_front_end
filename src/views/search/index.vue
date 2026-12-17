<template>
  <div class="page-container">
    <PageHeader title="馆藏查询" :breadcrumbs="['馆藏查询']" />

    <!-- 搜索面板 -->
    <div class="mc-panel search-panel">
      <div class="search-input-wrapper">
        <el-input
            v-model="searchForm.keyword"
            placeholder="输入书名、作者或 ISBN 搜索..."
            size="large"
            clearable
            @keyup.enter="handleSearch"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        <McButton @click="handleSearch" size="large" style="margin-left: 15px;">
          搜索
        </McButton>
      </div>

      <!-- 分类快捷筛选 -->
      <div class="category-filters">
        <span class="filter-label">分类：</span>
        <el-tag
            :effect="searchForm.categoryId === null ? 'dark' : 'plain'"
            :type="searchForm.categoryId === null ? 'success' : 'info'"
            class="filter-tag"
            @click="selectCategory(null)"
        >
          全部
        </el-tag>
        <el-tag
            v-for="cat in categoryList"
            :key="cat.id"
            :effect="searchForm.categoryId === cat.id ? 'dark' : 'plain'"
            :type="searchForm.categoryId === cat.id ? 'success' : 'info'"
            class="filter-tag"
            @click="selectCategory(cat.id)"
        >
          {{ cat.name }}
        </el-tag>
      </div>
    </div>

    <!-- 结果展示区 -->
    <div v-loading="loading" class="result-container">
      <el-empty v-if="!loading && bookList.length === 0" description="没有找到相关图书" />

      <el-row :gutter="20" v-else>
        <el-col :xs="24" :sm="12" :md="8" :lg="6" v-for="book in bookList" :key="book.id">
          <div class="book-card mc-panel">
            <!-- 书本封面占位 (如果有真实封面可用 el-image 替换) -->
            <div class="book-cover">
              <el-icon :size="50" color="#555"><Reading /></el-icon>
            </div>

            <div class="book-info">
              <h3 class="book-title" :title="book.title">{{ book.title }}</h3>
              <p class="book-meta">作者：{{ book.author }}</p>
              <p class="book-meta">出版社：{{ book.publisher }}</p>
              <p class="book-meta">馆藏位置：<span style="color: #ffaa00;">{{ book.location }}</span></p>

              <!-- 库存状态展示 -->
              <div class="book-status">
                <el-tag
                    :type="book.availableCount > 0 ? 'success' : 'danger'"
                    effect="dark"
                    size="large"
                >
                  {{ book.availableCount > 0 ? '可借' : '已借完' }}
                </el-tag>
                <span class="stock-num">
                  在馆: {{ book.availableCount }} / 总藏: {{ book.totalCount }}
                </span>
              </div>
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- 分页 -->
      <div class="pagination-container" v-if="pageInfo.total > 0">
        <el-pagination
            v-model:current-page="pageInfo.page"
            v-model:page-size="pageInfo.size"
            :page-sizes="[12, 24, 48]"
            :total="pageInfo.total"
            layout="total, sizes, prev, pager, next"
            @size-change="handleSearch"
            @current-change="fetchData"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { Search, Reading } from '@element-plus/icons-vue'
import PageHeader from '@/components/common/PageHeader.vue'
import McButton from '@/components/common/McButton.vue'
import { searchBooks } from '@/api/search'
import { getCategoryList } from '@/api/book'

// ===== 状态定义 =====
const loading = ref(false)
const bookList = ref([])
const categoryList = ref([])

const searchForm = reactive({
  keyword: '',
  categoryId: null
})

const pageInfo = reactive({
  page: 1,
  size: 12, // 网格布局，一页展示 12 个
  total: 0
})

// ===== 方法 =====

// 拉取数据
const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      ...searchForm,
      page: pageInfo.page,
      size: pageInfo.size
    }
    const res = await searchBooks(params)
    bookList.value = res?.records || res?.list || []
    pageInfo.total = res?.total || 0
  } catch (error) {
    console.error('检索失败', error)
  } finally {
    loading.value = false
  }
}

// 点击搜索
const handleSearch = () => {
  pageInfo.page = 1
  fetchData()
}

// 选择分类
const selectCategory = (id) => {
  searchForm.categoryId = id
  handleSearch()
}

// 初始化
onMounted(async () => {
  // 获取分类列表
  try {
    const res = await getCategoryList()
    categoryList.value = res || []
  } catch (error) {
    console.error('获取分类失败', error)
  }
  // 初始查一次全量数据
  fetchData()
})
</script>

<style scoped>
/* ===== 搜索面板样式 ===== */
.search-panel {
  padding: 25px;
  margin-bottom: 20px;
}

.search-input-wrapper {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
}

/* 覆盖 Element Plus 大号搜索框样式 */
:deep(.el-input--large .el-input__wrapper) {
  background-color: #111;
  border: 2px solid #555;
  border-radius: 0;
  box-shadow: none;
}
:deep(.el-input--large .el-input__wrapper.is-focus) {
  border-color: var(--mc-primary);
}
:deep(.el-input--large .el-input__inner) {
  color: #fff;
  font-size: 16px;
  height: 50px;
}

.category-filters {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.filter-label {
  color: #ccc;
  font-size: 14px;
  font-weight: bold;
}

.filter-tag {
  cursor: pointer;
  border-radius: 0; /* 像素风直角 */
  border-width: 2px;
  transition: all 0.2s;
}
.filter-tag:hover {
  transform: translateY(-2px);
}

/* ===== 图书卡片样式 ===== */
.result-container {
  min-height: 400px;
}

.book-card {
  display: flex;
  flex-direction: column;
  padding: 15px;
  margin-bottom: 20px;
  transition: transform 0.2s, border-color 0.2s;
  height: 100%;
}

.book-card:hover {
  transform: translateY(-5px); /* 悬停上浮效果 */
  border-color: var(--mc-primary);
  box-shadow: 8px 8px 0 rgba(60, 176, 85, 0.2);
}

.book-cover {
  height: 120px;
  background-color: #2a2a2a;
  border: 2px solid #444;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 15px;
}

.book-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.book-title {
  font-size: 16px;
  color: #fff;
  margin-bottom: 10px;
  font-weight: bold;
  /* 限制两行，超出省略 */
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.book-meta {
  font-size: 13px;
  color: #aaa;
  margin-bottom: 6px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.book-status {
  margin-top: auto; /* 推到最底部 */
  padding-top: 15px;
  border-top: 1px dashed #444;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stock-num {
  font-size: 12px;
  color: #888;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}
</style>