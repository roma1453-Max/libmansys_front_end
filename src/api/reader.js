import request from '@/utils/request'

// 分页查询读者列表
export function getReaderList(params) {
  return request({
    url: '/reader/list',
    method: 'get',
    params
  })
}

// 按学号 / 工号查询读者（借还办理页面使用）
export function getReaderByStudentId(studentId) {
  return request({
    url: `/reader/student/${encodeURIComponent(studentId)}`,
    method: 'get'
  })
}

// 新增读者（后端通常会同时创建登录账号）
export function addReader(data) {
  return request({
    url: '/reader',
    method: 'post',
    data
  })
}

// 修改读者信息
export function updateReader(data) {
  return request({
    url: '/reader',
    method: 'put',
    data
  })
}

// 启用 / 停用借阅证
export function updateReaderStatus(id, status) {
  return request({
    url: `/reader/${id}/status`,
    method: 'put',
    data: { status }
  })
}

// 删除读者
export function deleteReader(id) {
  return request({
    url: `/reader/${id}`,
    method: 'delete'
  })
}
