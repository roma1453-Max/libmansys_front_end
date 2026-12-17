<template>
  <div class="page-container">
    <PageHeader title="统计报表" :breadcrumbs="['数据统计', '统计报表']" />

    <!-- 筛选与操作区 -->
    <div class="mc-panel filter-panel" style="padding: 15px 20px; margin-bottom: 20px;">
      <div class="filter-row">
        <span class="filter-label">时间范围：</span>
        <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            @change="handleDateChange"
            class="mc-date-picker"
        />
        <div class="export-btn">
          <McButton type="default" @click="handleExport">📥 导出报表</McButton>
        </div>
      </div>
    </div>

    <!-- 报表标签页 -->
    <div class="mc-panel" style="padding: 20px;">
      <el-tabs v-model="activeTab" class="mc-tabs">

        <!-- 1. 借阅量趋势 (ECharts 折线图) -->
        <el-tab-pane label="借阅量趋势" name="trend">
          <div class="chart-container" v-loading="loadingTrend">
            <div ref="trendChartRef" style="width: 100%; height: 400px;"></div>
          </div>
        </el-tab-pane>

        <!-- 2. 热门图书排行 (ECharts 柱状图/列表) -->
        <el-tab-pane label="热门图书排行" name="hot">
          <div class="chart-container" v-loading="loadingHot">
            <div ref="hotChartRef" style="width: 100%; height: 400px;"></div>
          </div>
        </el-tab-pane>

        <!-- 3. 逾期名单 (表格) -->
        <el-tab-pane label="逾期名单" name="overdue">
          <el-table :data="overdueList" v-loading="loadingOverdue" border style="width: 100%">
            <el-table-column prop="readerName" label="读者姓名" width="120" />
            <el-table-column label="学号/工号" width="150">
              <template #default="scope">{{ scope.row.studentId || scope.row.studentNo }}</template>
            </el-table-column>
            <el-table-column prop="bookTitle" label="书名" min-width="180" show-overflow-tooltip />
            <el-table-column prop="dueDate" label="应还日期" width="120">
              <template #default="scope">
                <span style="color: #e63b3b;">{{ formatDateTime(scope.row.dueDate, 'YYYY-MM-DD') }}</span>
              </template>
            </el-table-column>
            <el-table-column label="逾期天数" width="120" align="center">
              <template #default="scope">
                <el-tag type="danger" effect="dark">
                  {{ getOverdueDays(scope.row.dueDate) }} 天
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="phone" label="联系电话" width="150" />
          </el-table>
        </el-tab-pane>

      </el-tabs>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick, watch } from 'vue'
import * as echarts from 'echarts'
import dayjs from 'dayjs'
import { ElMessage } from 'element-plus'
import PageHeader from '@/components/common/PageHeader.vue'
import McButton from '@/components/common/McButton.vue'
import { getBorrowStats, getHotBooks, getOverdueList } from '@/api/report'
import { formatDateTime, calculateOverdueDays } from '@/utils/format'

// ===== 状态 =====
const activeTab = ref('trend')
const dateRange = ref([]) // 默认空，后端通常默认查询近 30 天

// 加载状态
const loadingTrend = ref(false)
const loadingHot = ref(false)
const loadingOverdue = ref(false)

// 数据
const overdueList = ref([])

// 逾期天数至少显示 1 天（当天到期后也算逾期）
const getOverdueDays = (dueDate) => Math.max(1, calculateOverdueDays(dueDate))

// 图表 DOM 引用
const trendChartRef = ref(null)
const hotChartRef = ref(null)

// 图表实例
let trendChart = null
let hotChart = null

// ===== 核心方法 =====

// 1. 加载借阅量趋势数据并渲染折线图
const fetchTrendData = async () => {
  if (!trendChartRef.value) return
  loadingTrend.value = true

  try {
    const params = {
      startDate: dateRange.value?.[0] || '',
      endDate: dateRange.value?.[1] || ''
    }
    const res = await getBorrowStats(params)

    // 假设后端返回结构: { dates: ['10-01', '10-02'], counts: [12, 15] }
    if (!trendChart) {
      trendChart = echarts.init(trendChartRef.value)
    }

    // Minecraft 风格配色 (深色背景，绿色主调)
    const option = {
      backgroundColor: 'transparent',
      title: { text: '近期图书借阅量变化', textStyle: { color: '#fff', fontFamily: 'monospace' }, left: 'center' },
      tooltip: { trigger: 'axis', backgroundColor: '#333', borderColor: '#555', textStyle: { color: '#fff' } },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: res?.dates || [],
        axisLine: { lineStyle: { color: '#555' } },
        axisLabel: { color: '#aaa' }
      },
      yAxis: {
        type: 'value',
        axisLine: { lineStyle: { color: '#555' } },
        axisLabel: { color: '#aaa' },
        splitLine: { lineStyle: { color: '#333', type: 'dashed' } }
      },
      series: [
        {
          name: '借阅量',
          type: 'line',
          smooth: true,
          data: res?.counts || [],
          itemStyle: { color: '#3cb055' }, // 绿色
          lineStyle: { width: 4 },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(60, 176, 85, 0.5)' },
              { offset: 1, color: 'rgba(60, 176, 85, 0.1)' }
            ])
          }
        }
      ]
    }
    trendChart.setOption(option)
  } catch (error) {
    console.error('获取趋势数据失败', error)
  } finally {
    loadingTrend.value = false
  }
}

// 2. 加载热门图书数据并渲染柱状图
const fetchHotBooksData = async () => {
  if (!hotChartRef.value) return
  loadingHot.value = true

  try {
    const res = await getHotBooks()

    // 假设后端返回结构: [{ name: '三体', count: 120 }, ...]
    const list = Array.isArray(res) ? res : []
    const bookNames = list.map(item => item.name).reverse() // 倒序，让排名第一的在最上面
    const counts = list.map(item => item.count).reverse()

    if (!hotChart) {
      hotChart = echarts.init(hotChartRef.value)
    }

    const option = {
      backgroundColor: 'transparent',
      title: { text: '最受欢迎图书 Top 10', textStyle: { color: '#fff', fontFamily: 'monospace' }, left: 'center' },
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: {
        type: 'value',
        axisLine: { lineStyle: { color: '#555' } },
        axisLabel: { color: '#aaa' },
        splitLine: { lineStyle: { color: '#333', type: 'dashed' } }
      },
      yAxis: {
        type: 'category',
        data: bookNames,
        axisLine: { lineStyle: { color: '#555' } },
        axisLabel: { color: '#aaa', width: 120, overflow: 'truncate' }
      },
      series: [
        {
          name: '借阅次数',
          type: 'bar',
          data: counts,
          itemStyle: { color: '#ffaa00' }, // 金色
          barWidth: '50%',
          label: { show: true, position: 'right', color: '#fff' }
        }
      ]
    }
    hotChart.setOption(option)
  } catch (error) {
    console.error('获取热门图书失败', error)
  } finally {
    loadingHot.value = false
  }
}

// 3. 加载逾期名单
const fetchOverdueData = async () => {
  loadingOverdue.value = true
  try {
    const res = await getOverdueList()
    overdueList.value = Array.isArray(res) ? res : res?.records || []
  } catch (error) {
    console.error('获取逾期名单失败', error)
  } finally {
    loadingOverdue.value = false
  }
}

// 处理 Tab 切换
const handleTabChange = (tabName) => {
  if (tabName === 'trend' && !trendChart) {
    // 需要等待 DOM 渲染完成，否则获取不到宽度
    nextTick(fetchTrendData)
  } else if (tabName === 'hot' && !hotChart) {
    nextTick(fetchHotBooksData)
  } else if (tabName === 'overdue' && overdueList.value.length === 0) {
    fetchOverdueData()
  }
}

// 日期范围变化
const handleDateChange = () => {
  if (activeTab.value === 'trend') {
    fetchTrendData()
  }
}

// 导出逾期名单（前端生成 CSV，无需后端导出接口）
const handleExport = async () => {
  try {
    const res = await getOverdueList()
    const rows = Array.isArray(res) ? res : res?.records || []
    if (!rows.length) {
      ElMessage.warning('暂无逾期记录，无需导出')
      return
    }

    const header = ['读者姓名', '学号/工号', '书名', '应还日期', '逾期天数', '联系电话']
    const lines = rows.map((row) => [
      row.readerName,
      row.studentNo,
      row.bookTitle,
      formatDateTime(row.dueDate, 'YYYY-MM-DD'),
      calculateOverdueDays(row.dueDate),
      row.phone || ''
    ])
    const csv = '\ufeff' + [header, ...lines]
      .map((line) => line.map((value) => `"${String(value ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\r\n')

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `逾期名单_${dayjs().format('YYYYMMDD_HHmm')}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    ElMessage.success(`已导出 ${rows.length} 条逾期记录`)
  } catch (error) {
    console.error('导出逾期名单失败', error)
  }
}

// 监听窗口大小变化，自适应图表
const handleResize = () => {
  trendChart?.resize()
  hotChart?.resize()
}

// ===== 生命周期 =====
onMounted(() => {
  // 默认加载第一个 Tab
  nextTick(fetchTrendData)

  // 监听窗口缩放
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  // 销毁图表实例，防止内存泄漏
  trendChart?.dispose()
  hotChart?.dispose()
})

// 监听 Tab 切换
watch(activeTab, handleTabChange)
</script>

<style scoped>
.filter-panel {
  display: flex;
  align-items: center;
}

.filter-row {
  display: flex;
  align-items: center;
  width: 100%;
  gap: 15px;
}

.filter-label {
  color: #ccc;
  font-weight: bold;
}

.export-btn {
  margin-left: auto; /* 导出按钮靠右 */
}

.chart-container {
  width: 100%;
  min-height: 400px;
  padding: 10px 0;
}

/* ===== 标签页样式重写 ===== */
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

/* 日期选择器样式重写 */
:deep(.el-date-editor) {
  --el-date-editor-width: 300px;
  background-color: #111;
  border: 2px solid #555;
  border-radius: 0;
  box-shadow: none;
}
:deep(.el-date-editor .el-range-input) {
  color: #fff;
}
:deep(.el-date-editor .el-range-separator) {
  color: #aaa;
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
</style>