<template>
  <div class="page-container">
    <PageHeader title="首页看板" :breadcrumbs="['首页', '看板']" />

    <!-- 欢迎卡片 -->
    <div class="mc-panel welcome-panel">
      <div class="welcome-main">
        <div class="welcome-avatar">{{ avatarText }}</div>
        <div class="welcome-text">
          <h2>你好，{{ userStore.displayName }}！</h2>
          <p>
            当前身份：<span class="role-badge" :class="`role-${userStore.role}`">{{ roleName }}</span>
            <span class="divider">|</span>
            {{ today }}
          </p>
          <p class="welcome-tip">{{ welcomeTip }}</p>
        </div>
      </div>
      <div class="welcome-actions">
        <McButton @click="router.push('/search')">开始检索馆藏</McButton>
      </div>
    </div>

    <!-- 快捷入口 -->
    <h3 class="section-title">快捷入口</h3>
    <el-row :gutter="20">
      <el-col
        v-for="item in quickLinks"
        :key="item.path"
        :xs="24"
        :sm="12"
        :md="8"
        :lg="6"
      >
        <div class="mc-panel quick-card" @click="router.push(item.path)">
          <div class="quick-icon">{{ item.icon }}</div>
          <div class="quick-info">
            <h4>{{ item.title }}</h4>
            <p>{{ item.desc }}</p>
          </div>
          <span class="quick-arrow">→</span>
        </div>
      </el-col>
    </el-row>

    <!-- 系统说明 -->
    <el-row :gutter="20" class="bottom-row">
      <el-col :xs="24" :md="14">
        <div class="mc-panel notice-panel">
          <h3 class="panel-title">📢 系统公告</h3>
          <ul class="notice-list">
            <li v-for="(notice, index) in notices" :key="index">
              <span class="notice-dot"></span>{{ notice }}
            </li>
          </ul>
        </div>
      </el-col>
      <el-col :xs="24" :md="10">
        <div class="mc-panel notice-panel">
          <h3 class="panel-title">🏛️ 借阅规则</h3>
          <ul class="notice-list">
            <li><span class="notice-dot"></span>每位读者最多同时借阅 5 本图书</li>
            <li><span class="notice-dot"></span>借阅期限 30 天，可续借 2 次，每次 30 天</li>
            <li><span class="notice-dot"></span>逾期图书不可续借，请尽快归还</li>
            <li><span class="notice-dot"></span>借阅证停用期间无法办理借书业务</li>
          </ul>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import dayjs from 'dayjs'
import PageHeader from '@/components/common/PageHeader.vue'
import McButton from '@/components/common/McButton.vue'
import { useUserStore } from '@/store/modules/user'

const router = useRouter()
const userStore = useUserStore()

const roleName = computed(() => {
  const map = { reader: '读者', admin: '图书馆管理员', sysadmin: '系统管理员' }
  return map[userStore.role] || '未授权'
})
const avatarText = computed(() => (userStore.displayName || 'U').charAt(0))
const today = dayjs().format('YYYY年MM月DD日 dddd')

const welcomeTip = computed(() => {
  if (userStore.role === 'reader') return '在“馆藏查询”中检索图书，在“个人借阅中心”查看借阅状态与应还日期。'
  if (userStore.role === 'admin') return '今天也要记得及时处理借还业务、核对逾期名单哦。'
  return '请定期检查账号权限、系统日志与基础数据，保障系统安全稳定运行。'
})

const links = [
  { path: '/search', title: '馆藏查询', icon: '🔍', desc: '按书名 / 作者 / ISBN 检索馆藏', roles: ['reader', 'admin', 'sysadmin'] },
  { path: '/personal', title: '个人借阅中心', icon: '📖', desc: '当前在借、历史借阅与续借', roles: ['reader', 'admin', 'sysadmin'] },
  { path: '/book/list', title: '图书管理', icon: '📚', desc: '图书入库、信息编辑与下架', roles: ['admin', 'sysadmin'] },
  { path: '/reader', title: '读者管理', icon: '🧑‍🎓', desc: '读者档案与借阅证状态', roles: ['admin', 'sysadmin'] },
  { path: '/borrow/manage', title: '借还办理', icon: '🔄', desc: '输入学号与 ISBN 办理借还', roles: ['admin', 'sysadmin'] },
  { path: '/report', title: '统计报表', icon: '📊', desc: '借阅趋势、热门图书、逾期名单', roles: ['admin', 'sysadmin'] },
  { path: '/system/user', title: '账号权限', icon: '🛡️', desc: '账号、角色与密码管理', roles: ['sysadmin'] },
  { path: '/system/log', title: '系统日志', icon: '📝', desc: '查看系统操作日志', roles: ['sysadmin'] }
]

const quickLinks = computed(() => links.filter((item) => item.roles.includes(userStore.role)))

const notices = [
  '图书馆信息管理系统已完成本学期数据初始化，欢迎使用。',
  '借阅业务办理时间：周一至周五 08:30 - 17:30。',
  '逾期图书请尽快归还，逾期期间将暂停借阅权限。',
  '如忘记密码，请联系图书馆管理员重置（默认密码 123456）。'
]
</script>

<style scoped>
.welcome-panel {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  margin-bottom: 24px;
  background: linear-gradient(120deg, rgba(60, 176, 85, 0.18), rgba(30, 30, 30, 0.9) 55%);
}

.welcome-main {
  display: flex;
  align-items: center;
  gap: 20px;
}

.welcome-avatar {
  width: 64px;
  height: 64px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  font-weight: bold;
  color: #fff;
  background-color: var(--mc-primary);
  border: 3px solid var(--mc-primary-dark);
  box-shadow: inset -4px -4px 0 rgba(0, 0, 0, 0.25);
}

.welcome-text h2 {
  margin: 0 0 8px;
  font-size: 22px;
  color: #fff;
  text-shadow: 2px 2px 0 #000;
}

.welcome-text p {
  margin: 4px 0;
  color: #aaa;
  font-size: 14px;
}

.welcome-tip {
  color: #8bc79a !important;
}

.divider {
  margin: 0 10px;
  color: #444;
}

.role-badge {
  font-weight: bold;
}
.role-reader { color: #3cb055; }
.role-admin { color: #ffaa00; }
.role-sysadmin { color: #e63b3b; }

.section-title {
  font-size: 16px;
  color: #ddd;
  margin: 0 0 15px;
  padding-left: 10px;
  border-left: 4px solid var(--mc-primary);
}

.quick-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px;
  margin-bottom: 20px;
  cursor: pointer;
  transition: transform 0.2s, border-color 0.2s;
  position: relative;
}

.quick-card:hover {
  transform: translateY(-4px);
  border-color: var(--mc-primary);
}

.quick-icon {
  font-size: 30px;
}

.quick-info h4 {
  margin: 0 0 6px;
  color: #fff;
  font-size: 15px;
}

.quick-info p {
  margin: 0;
  color: #888;
  font-size: 12px;
}

.quick-arrow {
  margin-left: auto;
  color: #555;
  font-size: 18px;
}

.bottom-row {
  margin-top: 4px;
}

.notice-panel {
  padding: 20px;
  margin-bottom: 20px;
  height: 100%;
}

.panel-title {
  margin: 0 0 14px;
  font-size: 15px;
  color: #ffaa00;
}

.notice-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.notice-list li {
  color: #bbb;
  font-size: 13px;
  line-height: 1.9;
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.notice-dot {
  width: 6px;
  height: 6px;
  margin-top: 9px;
  flex-shrink: 0;
  background-color: var(--mc-primary);
}
</style>
