import request from '@/utils/request'

// 借阅量统计（ECharts 折线图）
export function getBorrowStats(params) {
  return request({
    url: '/report/borrow-stats',
    method: 'get',
    params
  })
}

// 热门图书排行榜
export function getHotBooks() {
  return request({
    url: '/report/hot-books',
    method: 'get'
  })
}

// 逾期名单（统计报表页使用）
export function getOverdueList(params) {
  return request({
    url: '/report/overdue',
    method: 'get',
    params
  })
}
