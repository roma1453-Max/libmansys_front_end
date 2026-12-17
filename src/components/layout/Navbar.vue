<template>
  <header class="mc-navbar">
    <!-- 左侧：Logo 与系统名 -->
    <div class="nav-left">
      <div class="logo-cube">LIB</div>
      <span class="sys-title">图书馆信息管理系统</span>
    </div>

    <!-- 右侧：角色标签、用户信息 -->
    <div class="nav-right">
      <div class="role-tag" :class="roleClass">{{ roleName }}</div>

      <el-dropdown trigger="click" @command="handleCommand">
        <div class="user-info">
          <div class="avatar">{{ avatarText }}</div>
          <span class="username">{{ userStore.displayName }}</span>
          <el-icon class="el-icon--right"><arrow-down /></el-icon>
        </div>

        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="profile">个人中心</el-dropdown-item>
            <el-dropdown-item command="password">修改密码</el-dropdown-item>
            <el-dropdown-item v-if="useMock" divided command="reset">重置演示数据</el-dropdown-item>
            <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>

    <!-- 修改密码弹窗 -->
    <el-dialog v-model="passwordVisible" title="修改密码" width="460px" class="mc-dialog" @closed="resetPasswordForm">
      <el-form ref="passwordFormRef" :model="passwordForm" :rules="passwordRules" label-width="90px">
        <el-form-item label="原密码" prop="oldPassword">
          <el-input v-model="passwordForm.oldPassword" type="password" show-password placeholder="请输入原密码" />
        </el-form-item>
        <el-form-item label="新密码" prop="newPassword">
          <el-input v-model="passwordForm.newPassword" type="password" show-password placeholder="至少 6 位" />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input v-model="passwordForm.confirmPassword" type="password" show-password placeholder="请再次输入新密码" />
        </el-form-item>
      </el-form>
      <template #footer>
        <McButton :loading="passwordSubmitting" @click="submitPassword">确认修改</McButton>
        <McButton style="margin-left: 10px; background: #555; border-color: #333;" @click="passwordVisible = false">
          取消
        </McButton>
      </template>
    </el-dialog>
  </header>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ArrowDown } from '@element-plus/icons-vue'
import { useUserStore } from '@/store/modules/user'
import { resetMockDatabase } from '@/mock'

const router = useRouter()
const userStore = useUserStore()

const useMock = import.meta.env.VITE_USE_MOCK === 'true'

const roleName = computed(() => {
  const roles = { reader: '读者', admin: '图书馆管理员', sysadmin: '系统管理员' }
  return roles[userStore.role] || '未授权'
})
const roleClass = computed(() => `role-${userStore.role || 'none'}`)
const avatarText = computed(() => (userStore.displayName || 'U').charAt(0))

// ===== 修改密码 =====
const passwordVisible = ref(false)
const passwordSubmitting = ref(false)
const passwordFormRef = ref(null)
const passwordForm = reactive({ oldPassword: '', newPassword: '', confirmPassword: '' })

const passwordRules = {
  oldPassword: [{ required: true, message: '请输入原密码', trigger: 'blur' }],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码长度至少 6 位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请再次输入新密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== passwordForm.newPassword) callback(new Error('两次输入的密码不一致'))
        else callback()
      },
      trigger: 'blur'
    }
  ]
}

const resetPasswordForm = () => {
  passwordFormRef.value?.resetFields()
  passwordForm.oldPassword = ''
  passwordForm.newPassword = ''
  passwordForm.confirmPassword = ''
}

const submitPassword = async () => {
  if (!passwordFormRef.value) return
  try {
    await passwordFormRef.value.validate()
  } catch (error) {
    return
  }
  passwordSubmitting.value = true
  try {
    await userStore.changePassword({
      oldPassword: passwordForm.oldPassword,
      newPassword: passwordForm.newPassword
    })
    ElMessage.success('密码修改成功，请牢记新密码')
    passwordVisible.value = false
  } catch (error) {
    // 错误提示已由 axios 拦截器统一处理
  } finally {
    passwordSubmitting.value = false
  }
}

// ===== 下拉菜单 =====
const handleCommand = async (command) => {
  if (command === 'profile') {
    router.push('/personal')
    return
  }

  if (command === 'password') {
    passwordVisible.value = true
    return
  }

  if (command === 'reset') {
    try {
      await ElMessageBox.confirm(
        '将清空浏览器中保存的借阅、图书等演示数据，并恢复初始演示数据，是否继续？',
        '重置演示数据',
        { confirmButtonText: '确定重置', cancelButtonText: '取消', type: 'warning' }
      )
      resetMockDatabase()
      ElMessage.success('演示数据已重置，即将刷新页面')
      setTimeout(() => window.location.reload(), 500)
    } catch (error) {
      // 用户取消
    }
    return
  }

  if (command === 'logout') {
    try {
      await ElMessageBox.confirm('确定要退出系统吗？', '提示', {
        confirmButtonText: '退出登录',
        cancelButtonText: '取消',
        type: 'warning'
      })
      await userStore.logout()
      window.location.replace('/login')
    } catch (error) {
      // 用户取消
    }
  }
}
</script>

<style scoped>
.mc-navbar {
  height: 60px;
  flex-shrink: 0;
  background-color: rgba(20, 20, 20, 0.95);
  border-bottom: 3px solid #333;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  color: #fff;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);
  z-index: 10;
}

.nav-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo-cube {
  width: 38px;
  height: 38px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-pixel);
  font-size: 11px;
  color: #fff;
  background-color: var(--mc-primary);
  border: 3px solid var(--mc-primary-dark);
  box-shadow: inset -4px -4px 0 rgba(0, 0, 0, 0.25), inset 4px 4px 0 rgba(255, 255, 255, 0.2);
  letter-spacing: 1px;
}

.sys-title {
  font-size: 17px;
  color: #fff;
  text-shadow: 2px 2px 0 #000;
  letter-spacing: 1px;
  font-weight: bold;
}

.nav-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

/* 角色标签 */
.role-tag {
  font-size: 12px;
  padding: 4px 10px;
  border: 2px solid;
  font-weight: bold;
}
.role-reader { color: #3cb055; border-color: #3cb055; background: rgba(60, 176, 85, 0.1); }
.role-admin { color: #ffaa00; border-color: #ffaa00; background: rgba(255, 170, 0, 0.1); }
.role-sysadmin { color: #e63b3b; border-color: #e63b3b; background: rgba(230, 59, 59, 0.1); }
.role-none { color: #888; border-color: #555; }

/* 用户信息区 */
.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  padding: 5px 10px;
  border: 2px solid transparent;
  transition: all 0.2s;
  outline: none;
}

.user-info:hover {
  border-color: #555;
  background-color: rgba(255, 255, 255, 0.05);
}

.avatar {
  width: 32px;
  height: 32px;
  background-color: #3cb055;
  color: #fff;
  display: flex;
  justify-content: center;
  align-items: center;
  font-weight: bold;
  border: 2px solid #1a4d23;
}

.username {
  font-size: 14px;
  color: #ccc;
  max-width: 140px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
