import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import {
  login as loginApi,
  getUserInfo as getUserInfoApi,
  logout as logoutApi,
  updatePassword as updatePasswordApi
} from '@/api/auth'
import {
  getToken,
  setToken,
  removeToken,
  getUserInfo as getStoredUserInfo,
  setUserInfo,
  removeUserInfo
} from '@/utils/auth'

/**
 * 用户状态（setup store）
 * - token / userInfo 初始化时从 localStorage 读取，刷新页面不丢登录态
 * - 角色 role 由 userInfo.role 派生，路由守卫与侧边栏都依赖它
 */
export const useUserStore = defineStore('user', () => {
  const token = ref(getToken() || '')
  const userInfo = ref(getStoredUserInfo() || {})

  const role = computed(() => userInfo.value?.role || '')
  const isLoggedIn = computed(() => !!token.value)
  const displayName = computed(
    () => userInfo.value?.name || userInfo.value?.realName || userInfo.value?.username || '未登录'
  )

  const persist = () => {
    if (token.value) setToken(token.value)
    else removeToken()
    if (userInfo.value && Object.keys(userInfo.value).length) setUserInfo(userInfo.value)
    else removeUserInfo()
  }

  /**
   * 登录
   * 后端 / Mock 约定返回：{ token, userInfo: { id, username, name, role, readerId } }
   */
  const login = async (loginForm) => {
    const res = await loginApi(loginForm)
    token.value = res?.token || ''
    userInfo.value = res?.userInfo || res || {}
    if (!token.value) {
      throw new Error('登录接口未返回 token')
    }
    persist()
    return res
  }

  /**
   * 获取当前登录用户信息（刷新页面后补全用户信息时使用）
   */
  const getInfo = async () => {
    const res = await getUserInfoApi()
    userInfo.value = res?.userInfo || res || {}
    persist()
    return userInfo.value
  }

  /**
   * 退出登录：无论后端接口是否成功，都必须清空本地状态
   */
  const logout = async () => {
    try {
      if (token.value) await logoutApi()
    } catch (error) {
      console.warn('[user] 调用登出接口失败，已强制清除本地登录状态', error)
    } finally {
      token.value = ''
      userInfo.value = {}
      removeToken()
      removeUserInfo()
    }
  }

  /**
   * 修改密码
   */
  const changePassword = (data) => updatePasswordApi(data)

  return {
    token,
    userInfo,
    role,
    isLoggedIn,
    displayName,
    login,
    getInfo,
    logout,
    changePassword
  }
})
