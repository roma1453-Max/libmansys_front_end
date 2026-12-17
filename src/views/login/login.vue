<template>
  <div class="mc-bg-container">
    <div class="mc-bg-overlay"></div>

    <div class="mc-content-wrapper login-wrapper">
      <div class="mc-panel login-panel">
        <h1 class="mc-panel-title">图书馆管理系统</h1>
        <p class="subtitle">LIBRARY MANAGEMENT SYSTEM</p>

        <el-form
          ref="loginFormRef"
          :model="loginForm"
          :rules="rules"
          label-position="top"
          @keyup.enter="handleLogin"
        >
          <el-form-item prop="username">
            <label class="mc-label">学号 / 工号</label>
            <el-input
              v-model="loginForm.username"
              placeholder="请输入您的学号或工号"
              size="large"
              clearable
            />
          </el-form-item>

          <el-form-item prop="password">
            <label class="mc-label">密码</label>
            <el-input
              v-model="loginForm.password"
              type="password"
              placeholder="请输入密码"
              size="large"
              show-password
              @keyup="checkCapsLock"
            />
            <div v-if="isCapsLock" class="caps-lock-tip">⚠️ 大写锁定已开启</div>
          </el-form-item>

          <div class="btn-container">
            <McButton block :loading="loading" @click="handleLogin">
              {{ loading ? '登录中' : '进入图书馆' }}
            </McButton>
          </div>
        </el-form>

        <!-- 演示账号（启用 Mock 时显示，点击可自动填充） -->
        <div v-if="useMock" class="demo-accounts">
          <div class="demo-title">演示账号（点击填充，密码均为 123456）</div>
          <div class="demo-list">
            <button
              v-for="account in demoAccounts"
              :key="account.username"
              type="button"
              class="demo-item"
              @click="fillAccount(account)"
            >
              <span class="demo-role">{{ account.label }}</span>
              <span class="demo-name">{{ account.username }}</span>
            </button>
          </div>
        </div>

        <div class="footer-tips">
          <span>遇到问题？请联系图书馆管理员</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/store/modules/user'
import McButton from '@/components/common/McButton.vue'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const useMock = import.meta.env.VITE_USE_MOCK === 'true'

const loginFormRef = ref(null)
const loading = ref(false)
const isCapsLock = ref(false)

const loginForm = reactive({ username: '', password: '' })

const rules = {
  username: [
    { required: true, message: '请输入学号或工号', trigger: 'blur' },
    { min: 3, max: 20, message: '长度在 3 到 20 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于 6 位', trigger: 'blur' }
  ]
}

const demoAccounts = [
  { label: '读者', username: '20250001', password: '123456' },
  { label: '管理员', username: 'admin', password: '123456' },
  { label: '系统管理员', username: 'sysadmin', password: '123456' }
]

const fillAccount = (account) => {
  loginForm.username = account.username
  loginForm.password = account.password
  isCapsLock.value = false
}

const checkCapsLock = (event) => {
  if (typeof event.getModifierState === 'function') {
    isCapsLock.value = event.getModifierState('CapsLock')
  }
}

const handleLogin = async () => {
  if (!loginFormRef.value || loading.value) return

  try {
    await loginFormRef.value.validate()
  } catch (error) {
    return
  }

  loading.value = true
  try {
    await userStore.login({
      username: loginForm.username.trim(),
      password: loginForm.password
    })
    ElMessage.success(`登录成功，欢迎 ${userStore.displayName}`)

    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/'
    // 只允许站内跳转，避免 ?redirect=https://... 的开放重定向
    const target = redirect.startsWith('/') && !redirect.startsWith('//') ? redirect : '/'
    await router.replace(target === '/login' ? '/' : target)
  } catch (error) {
    // 账号密码错误等提示已由 axios 拦截器统一弹出
    console.error('[login] 登录失败:', error)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
/* ===== 登录页布局 ===== */
.login-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
  overflow-y: auto;
}

.login-panel {
  width: 440px;
  max-width: 100%;
  background-color: rgba(30, 30, 30, 0.88);
  border: 3px solid #555;
  padding: 34px 32px;
  animation: slideUp 0.5s ease-out;
}

.subtitle {
  text-align: center;
  color: #aaa;
  font-family: var(--font-pixel);
  font-size: 10px;
  letter-spacing: 1.5px;
  margin: -10px 0 28px;
}

.mc-label {
  display: block;
  width: 100%;
  font-size: 13px;
  color: #aaa;
  font-weight: bold;
  margin-bottom: 8px;
}

/* 输入框像素风 */
:deep(.el-input__wrapper) {
  background-color: #111;
  box-shadow: none !important;
  border: 2px solid #555;
  border-radius: 0;
  transition: border-color 0.2s;
}

:deep(.el-input__wrapper.is-focus) {
  border-color: var(--mc-primary);
}

:deep(.el-input__inner) {
  color: #fff;
}

.btn-container {
  margin-top: 26px;
}

.caps-lock-tip {
  color: #ffaa00;
  font-size: 12px;
  margin-top: 5px;
  font-weight: bold;
}

/* ===== 演示账号 ===== */
.demo-accounts {
  margin-top: 24px;
  padding-top: 18px;
  border-top: 1px dashed #444;
}

.demo-title {
  font-size: 12px;
  color: #888;
  margin-bottom: 10px;
}

.demo-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.demo-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  background-color: #1a1a1a;
  border: 2px solid #444;
  color: #ccc;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.15s;
}

.demo-item:hover {
  border-color: var(--mc-primary);
  color: #fff;
}

.demo-role {
  color: #ffaa00;
}

.demo-name {
  font-family: monospace;
}

.footer-tips {
  margin-top: 22px;
  text-align: center;
  font-size: 12px;
  color: #666;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
