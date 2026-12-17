<template>
  <div class="page-container">
    <PageHeader title="系统日志" :breadcrumbs="['系统管理', '操作日志']" />

    <div class="mc-panel" style="padding: 20px;">
      <el-table :data="tableData" v-loading="loading" border style="width: 100%">
        <el-table-column prop="operator" label="操作人" width="120" />
        <el-table-column prop="module" label="操作模块" width="150" />
        <el-table-column prop="action" label="操作内容" min-width="200" show-overflow-tooltip />
        <el-table-column prop="ip" label="IP 地址" width="150" />
        <el-table-column prop="createTime" label="操作时间" width="180">
          <template #default="scope">{{ formatDateTime(scope.row.createTime) }}</template>
        </el-table-column>
      </el-table>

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
import { ref, reactive, onMounted } from 'vue'
import PageHeader from '@/components/common/PageHeader.vue'
import { getSystemLogs } from '@/api/system'
import { formatDateTime } from '@/utils/format'

const loading = ref(false)
const tableData = ref([])
const pageInfo = reactive({ page: 1, size: 20, total: 0 })

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getSystemLogs({ page: pageInfo.page, size: pageInfo.size })
    tableData.value = res?.records || res?.list || []
    pageInfo.total = res?.total || 0
  } catch (error) { console.error(error) } finally { loading.value = false }
}

onMounted(() => fetchData())
</script>

<style scoped>
.pagination-container { margin-top: 20px; display: flex; justify-content: flex-end; }
</style>