import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import dayjs from 'dayjs'
import 'dayjs/locale/zh-cn'

import 'element-plus/dist/index.css'
// Element Plus 暗色主题变量（配合 index.html 上 <html class="dark"> 使用）
import 'element-plus/theme-chalk/dark/css-vars.css'
import '@/assets/styles/index.css'
import '@/assets/styles/minecraft.css'

import App from './App.vue'
import router from './router'
import pinia from './store'
import McButton from '@/components/common/McButton.vue'

// 阻止 Element Plus 表单触发浏览器原生提交（原生提交会导致整页刷新）。
// 所有交互都通过 Vue 的点击 / 回车事件处理。
document.addEventListener('submit', (event) => event.preventDefault())

const app = createApp(App)

dayjs.locale('zh-cn')

// 注意顺序：先安装 Pinia，再安装 Router，避免路由守卫中 useUserStore 拿不到实例
app.use(pinia)
app.use(router)
app.use(ElementPlus, { locale: zhCn })

// 全局注册像素风按钮，页面内也可按需 import
app.component('McButton', McButton)

app.mount('#app')
