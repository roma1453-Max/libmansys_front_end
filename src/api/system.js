import request from '@/utils/request'

// 获取系统操作日志
export function getSystemLogs(params) {
  return request({
    url: '/system/logs',
    method: 'get',
    params
  })
}

// 获取用户账号列表（系统管理员）
export function getUserAccounts(params) {
  return request({
    url: '/system/users',
    method: 'get',
    params
  })
}

// 新增用户账号
export function saveUserAccount(data) {
  return request({
    url: '/system/users',
    method: 'post',
    data
  })
}

// 修改用户账号
export function updateUserAccount(data) {
  return request({
    url: '/system/users',
    method: 'put',
    data
  })
}

// 删除用户账号
export function deleteUserAccount(id) {
  return request({
    url: `/system/users/${id}`,
    method: 'delete'
  })
}

// 启用 / 停用账号
export function updateUserAccountStatus(id, status) {
  return request({
    url: `/system/users/${id}/status`,
    method: 'put',
    data: { status }
  })
}

// 重置密码为 123456
export function resetUserPassword(id) {
  return request({
    url: `/system/users/${id}/reset-password`,
    method: 'put'
  })
}

// 触发数据库备份（演示占位接口）
export function backupDatabase() {
  return request({
    url: '/system/backup',
    method: 'post'
  })
}
