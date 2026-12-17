import request from '@/utils/request'

// 借书：data = { readerId, isbn }，后端也可按 bookId 接收
export function borrowBook(data) {
  return request({
    url: '/borrow/borrow',
    method: 'post',
    data
  })
}

// 还书：data = { readerId, isbn } 或 { recordId }
export function returnBook(data) {
  return request({
    url: '/borrow/return',
    method: 'post',
    data
  })
}

// 续借（读者在个人中心发起）
export function renewBook(recordId) {
  return request({
    url: `/borrow/renew/${recordId}`,
    method: 'put'
  })
}

// 预约图书
export function reserveBook(data) {
  return request({
    url: '/borrow/reserve',
    method: 'post',
    data
  })
}

// 查询逾期名单（管理员）
export function getOverdueList(params) {
  return request({
    url: '/borrow/overdue',
    method: 'get',
    params
  })
}

// 借阅流水（管理员 / 读者）
export function getBorrowRecords(params) {
  return request({
    url: '/borrow/records',
    method: 'get',
    params
  })
}

// 查询某位读者当前在借图书（借还办理页面使用）
export function getCurrentBorrowsByReaderId(readerId) {
  return request({
    url: `/borrow/current/${readerId}`,
    method: 'get'
  })
}
