import request from '@/utils/request'

// 当前读者的在借图书（含应还日期）
export function getCurrentBorrows(params) {
  return request({
    url: '/personal/current',
    method: 'get',
    params
  })
}

// 当前读者的历史借阅记录
export function getHistoryBorrows(params) {
  return request({
    url: '/personal/history',
    method: 'get',
    params
  })
}

// 当前读者的预约记录
export function getReservations(params) {
  return request({
    url: '/personal/reservations',
    method: 'get',
    params
  })
}

// 续借（个人中心调用）
export function renewBook(recordId) {
  return request({
    url: `/borrow/renew/${recordId}`,
    method: 'put'
  })
}
