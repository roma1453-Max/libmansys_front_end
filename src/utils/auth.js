// src/utils/auth.js
// 登录凭证统一读写入口（token 与 userInfo 使用同一套 localStorage key）

const TOKEN_KEY = 'libmansys_token'
const USER_INFO_KEY = 'libmansys_user_info'

// ===== Token 相关 =====

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token) {
  return localStorage.setItem(TOKEN_KEY, token)
}

export function removeToken() {
  return localStorage.removeItem(TOKEN_KEY)
}

// ===== 用户信息相关 =====

export function getUserInfo() {
  try {
    const info = localStorage.getItem(USER_INFO_KEY)
    return info ? JSON.parse(info) : null
  } catch (error) {
    return null
  }
}

export function setUserInfo(info) {
  return localStorage.setItem(USER_INFO_KEY, JSON.stringify(info || {}))
}

export function removeUserInfo() {
  return localStorage.removeItem(USER_INFO_KEY)
}

// ===== 统一清理 =====

export function clearAuth() {
  removeToken()
  removeUserInfo()
}
