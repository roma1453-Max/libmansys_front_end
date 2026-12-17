import { createPinia } from 'pinia'

// 统一的 Pinia 实例。
// 说明：项目没有引入 pinia-plugin-persistedstate，
// 登录状态由 store/modules/user.js 手动写入 localStorage，刷新不会丢失。
const pinia = createPinia()

export default pinia
