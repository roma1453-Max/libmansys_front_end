/**
 * 路由配置表
 * ------------------------------------------------------------------
 * 说明：
 * 1. constantRoutes：无需登录/权限的常驻路由（登录、403、404）。
 * 2. asyncRoutes：带 meta.roles 的业务路由，登录后按角色过滤并动态注册。
 *    这里的结构同时充当“侧边栏菜单配置”：
 *    - 带有 children 的节点只负责菜单分组，路由本身只做 redirect；
 *    - 真正的页面路由在 router/index.js 中会被扁平化注册（避免二级
 *      路由没有 <router-view> 导致页面空白）。
 */

const ALL_ROLES = ['reader', 'admin', 'sysadmin']
const ADMIN_ROLES = ['admin', 'sysadmin']

export const constantRoutes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/login.vue'),
    meta: { title: '登录', hidden: true }
  },
  {
    path: '/403',
    name: 'Forbidden',
    component: () => import('@/views/error/403.vue'),
    meta: { title: '无权访问', hidden: true }
  },
  {
    path: '/404',
    name: 'NotFound',
    component: () => import('@/views/error/404.vue'),
    meta: { title: '页面不存在', hidden: true }
  },
  {
    path: '/',
    redirect: '/home',
    meta: { hidden: true }
  }
]

export const asyncRoutes = [
  {
    path: '/home',
    name: 'Home',
    component: () => import('@/views/home/index.vue'),
    meta: { title: '首页看板', icon: 'HomeFilled', roles: ALL_ROLES }
  },
  {
    path: '/search',
    name: 'Search',
    component: () => import('@/views/search/index.vue'),
    meta: { title: '馆藏查询', icon: 'Search', roles: ALL_ROLES }
  },
  {
    path: '/personal',
    name: 'Personal',
    component: () => import('@/views/personal/index.vue'),
    meta: { title: '个人借阅中心', icon: 'User', roles: ALL_ROLES }
  },
  {
    path: '/book',
    name: 'BookGroup',
    redirect: '/book/list',
    meta: { title: '图书管理', icon: 'Reading', roles: ADMIN_ROLES },
    children: [
      {
        path: 'list',
        name: 'BookList',
        component: () => import('@/views/book/index.vue'),
        meta: { title: '图书列表' }
      },
      {
        path: 'category',
        name: 'CategoryList',
        component: () => import('@/views/book/Category.vue'),
        meta: { title: '分类字典' }
      }
    ]
  },
  {
    path: '/reader',
    name: 'Reader',
    component: () => import('@/views/reader/index.vue'),
    meta: { title: '读者管理', icon: 'UserFilled', roles: ADMIN_ROLES }
  },
  {
    path: '/borrow',
    name: 'BorrowGroup',
    redirect: '/borrow/manage',
    meta: { title: '借阅业务', icon: 'Tickets', roles: ADMIN_ROLES },
    children: [
      {
        path: 'manage',
        name: 'BorrowManage',
        component: () => import('@/views/borrow/Manage.vue'),
        meta: { title: '借还办理' }
      },
      {
        path: 'record',
        name: 'BorrowRecord',
        component: () => import('@/views/borrow/Record.vue'),
        meta: { title: '借阅流水' }
      }
    ]
  },
  {
    path: '/report',
    name: 'Report',
    component: () => import('@/views/report/index.vue'),
    meta: { title: '统计报表', icon: 'DataLine', roles: ADMIN_ROLES }
  },
  {
    path: '/system',
    name: 'SystemGroup',
    redirect: '/system/user',
    meta: { title: '系统管理', icon: 'Setting', roles: ['sysadmin'] },
    children: [
      {
        path: 'user',
        name: 'SystemUser',
        component: () => import('@/views/system/UserAccount.vue'),
        meta: { title: '账号权限' }
      },
      {
        path: 'log',
        name: 'SystemLog',
        component: () => import('@/views/system/Log.vue'),
        meta: { title: '系统日志' }
      },
      {
        path: 'dict',
        name: 'SystemDict',
        component: () => import('@/views/system/Dict.vue'),
        meta: { title: '基础数据' }
      }
    ]
  }
]

// 兜底路由：必须在动态路由注册完成后再 addRoute
export const fallbackRoute = {
  path: '/:pathMatch(.*)*',
  name: 'CatchAll',
  redirect: '/404',
  meta: { hidden: true }
}

/**
 * 拼接父子路径
 */
export function joinPath(base, child) {
  if (!child) return base
  if (child.startsWith('/')) return child
  return `${base.replace(/\/+$/, '')}/${child}`
}

/**
 * 按角色过滤路由树（父级无权限时整棵子树都会被移除）
 */
export function filterAsyncRoutes(routes, role) {
  const result = []
  routes.forEach((route) => {
    const tmp = { ...route }
    if (tmp.meta?.roles && !tmp.meta.roles.includes(role)) return
    if (tmp.children?.length) {
      tmp.children = filterAsyncRoutes(tmp.children, role)
    }
    result.push(tmp)
  })
  return result
}
