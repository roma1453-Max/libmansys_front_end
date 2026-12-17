import request from '@/utils/request'

// 用户登录（返回 token 与 userInfo）
export function login(data) {
  return request({
    url: '/auth/login',
    method: 'post',
    data
  })
}

// 注销登录
export function logout() {
  return request({
    url: '/auth/logout',
    method: 'post'
  })
}

// 获取当前登录用户信息（刷新页面后恢复状态）
export function getUserInfo() {
  return request({
    url: '/auth/info',
    method: 'get'
  })
}

// 修改密码
export function updatePassword(data) {
  return request({
    url: '/auth/password',
    method: 'put',
    data
  })
}
