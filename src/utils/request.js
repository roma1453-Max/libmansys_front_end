// src/utils/request.js
import axios from 'axios'
import { ElMessage } from 'element-plus'
import { clearAuth, getToken } from '@/utils/auth'
import { mockAdapter } from '@/mock'

// 是否启用内置 Mock（.env.development / .env.production 中配置）
const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

const service = axios.create({
  // 开发环境走 vite 代理（/api -> http://localhost:8080）
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 15000,
  // 没有后端时用内置 Mock 适配器，保证前端可以独立演示
  ...(USE_MOCK ? { adapter: mockAdapter } : {})
})

// ===== 请求拦截器 =====
service.interceptors.request.use(
  (config) => {
    const token = getToken()
    if (token) {
      config.headers = config.headers || {}
      // 后端使用 JWT 时约定 Authorization: Bearer <token>
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    console.error('[request] 请求发送失败:', error)
    return Promise.reject(error)
  }
)

// ===== 响应拦截器 =====
service.interceptors.response.use(
  (response) => {
    const config = response.config || {}

    // 文件下载（blob / arraybuffer）直接返回原始数据
    if (config.responseType === 'blob' || config.responseType === 'arraybuffer') {
      return response.data
    }

    const res = response.data

    // 兼容后端统一 Result 结构：{ code, message, data }
    if (res && typeof res === 'object' && 'code' in res) {
      if (res.code === 200 || res.code === 0) {
        return res.data
      }

      if (res.code === 401) {
        ElMessage.error(res.message || '登录状态已过期，请重新登录')
        clearAuth()
        redirectToLogin()
        return Promise.reject(new Error(res.message || 'Unauthorized'))
      }

      ElMessage.error(res.message || '操作失败')
      return Promise.reject(new Error(res.message || 'Error'))
    }

    // 后端直接返回业务数据（没有包装 Result）时原样返回
    return res
  },
  (error) => {
    // 网络层错误（超时、断网、5xx 等）
    let message = error?.message || '请求失败'
    if (message.includes('timeout')) {
      message = '请求超时，请稍后重试'
    } else if (message.includes('Network Error')) {
      message = '网络连接异常，请检查后端服务是否已启动'
    } else if (error?.response) {
      const status = error.response.status
      const map = {
        400: '请求参数有误',
        401: '登录状态已过期，请重新登录',
        403: '没有权限访问该资源',
        404: '请求的资源不存在',
        500: '服务器内部错误',
        502: '网关错误，后端服务不可用',
        503: '服务暂不可用'
      }
      message = error.response.data?.message || map[status] || `请求失败（${status}）`
      if (status === 401) {
        clearAuth()
        redirectToLogin()
      }
    }

    console.error('[request] 响应错误:', error)
    ElMessage.error(message)
    return Promise.reject(error)
  }
)

function redirectToLogin() {
  if (window.location.pathname === '/login') return
  const redirect = encodeURIComponent(window.location.pathname + window.location.search)
  window.location.href = `/login?redirect=${redirect}`
}

export default service
