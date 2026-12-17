import { createRouter, createWebHistory } from 'vue-router'
import { constantRoutes, asyncRoutes, fallbackRoute, filterAsyncRoutes } from './routes'
import { useUserStore } from '@/store/modules/user'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  // 只注册常驻路由；业务路由由 setupDynamicRoutes 按角色动态注册。
  // 兜底路由必须等动态路由注册完后再 addRoute，否则重定向会在守卫之前生效。
  routes: constantRoutes,
  scrollBehavior: () => ({ left: 0, top: 0 })
})

const WHITE_LIST = ['/login', '/403', '/404']

// 当前已经按哪个角色注册过动态路由
let registeredRole = ''
let registeredNames = []

/**
 * 把“菜单树”拍平成真正的路由记录：
 * 父节点只保留 redirect，子节点使用完整路径注册，
 * 这样就不需要给每个父节点再套一层 <router-view>。
 */
function flattenRoutes(routes, parent = null) {
  const records = []
  routes.forEach((route) => {
    const fullPath = parent ? `${parent.path}/${route.path}`.replace(/\/+/g, '/') : route.path
    const inheritedRoles = route.meta?.roles || parent?.meta?.roles
    const meta = { ...(route.meta || {}), roles: inheritedRoles }

    if (route.children?.length) {
      records.push({
        path: fullPath,
        name: route.name,
        redirect: `${fullPath}/${route.children[0].path}`.replace(/\/+/g, '/'),
        meta
      })
      records.push(...flattenRoutes(route.children, { path: fullPath, meta }))
    } else {
      records.push({
        path: fullPath,
        name: route.name,
        component: route.component,
        meta
      })
    }
  })
  return records
}

function clearDynamicRoutes() {
  registeredNames.forEach((name) => {
    if (name && router.hasRoute(name)) router.removeRoute(name)
  })
  registeredNames = []
  if (router.hasRoute(fallbackRoute.name)) router.removeRoute(fallbackRoute.name)
  registeredRole = ''
}

/**
 * 按角色注册动态路由（幂等：同一个角色只注册一次）
 * @returns {boolean} 是否重新注册了路由
 */
export function setupDynamicRoutes(role) {
  if (!role) return false
  if (registeredRole === role) return false

  clearDynamicRoutes()

  const accessRoutes = filterAsyncRoutes(asyncRoutes, role)
  flattenRoutes(accessRoutes).forEach((record) => {
    router.addRoute(record)
    if (record.name) registeredNames.push(record.name)
  })
  // 兜底 404 必须最后注册
  router.addRoute(fallbackRoute)
  registeredRole = role
  return true
}

/**
 * 判断某个路径是否属于“存在但当前角色无权访问”的页面。
 * 用于把越权访问从 404 区分成 403。
 */
function isPathDenied(path, role) {
  const flattenForCheck = []
  const collect = (routes, base = '', inheritedRoles) => {
    routes.forEach((route) => {
      const full = `${base}/${route.path}`.replace(/\/+/g, '/')
      const roles = route.meta?.roles || inheritedRoles
      flattenForCheck.push({ path: full, roles })
      if (route.children?.length) collect(route.children, full, roles)
    })
  }
  collect(asyncRoutes)
  return flattenForCheck.some((item) => item.path === path && item.roles && !item.roles.includes(role))
}

/**
 * 全局前置守卫
 */
router.beforeEach(async (to) => {
  document.title = to.meta?.title ? `${to.meta.title} - 图书馆信息管理系统` : '图书馆信息管理系统'

  const userStore = useUserStore()

  // 1. 未登录
  if (!userStore.token) {
    if (WHITE_LIST.includes(to.path)) return true
    return {
      path: '/login',
      query: to.fullPath && to.fullPath !== '/' ? { redirect: to.fullPath } : {}
    }
  }

  // 2. 已登录还访问登录页 → 回首页
  if (to.path === '/login') return { path: '/' }

  // 3. 有 token 但没有用户信息（例如手动清空了 localStorage 的 userInfo）
  if (!userStore.role) {
    try {
      await userStore.getInfo()
    } catch (error) {
      await userStore.logout()
      return { path: '/login', query: { redirect: to.fullPath } }
    }
  }

  // 4. 按角色注册动态路由（首次进入或切换账号后）
  const changed = setupDynamicRoutes(userStore.role)

  // 5. 越权访问 → 403（而不是 404）
  if (isPathDenied(to.path, userStore.role)) return '/403'

  // 6. 路由是刚刚才注册的：当前 to 还是旧匹配结果，需要重新解析一次。
  // 注意不能用 { ...to }，因为它带着 name: 'CatchAll'，会再次按名称解析到兜底路由。
  if (changed && (!to.name || to.name === fallbackRoute.name)) {
    return { path: to.path, query: to.query, hash: to.hash, replace: true }
  }

  // 7. 路由级权限兜底
  if (to.meta?.roles && !to.meta.roles.includes(userStore.role)) return '/403'

  return true
})

export { filterAsyncRoutes }
export default router
