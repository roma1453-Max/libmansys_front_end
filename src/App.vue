<!-- App.vue -->
<template>
  <div class="mc-layout">
    <!-- 登录页：全屏，不显示导航与侧边栏 -->
    <router-view v-if="isLoginPage" />

    <!-- 其余页面：顶部导航 + 左侧菜单 + 内容区 -->
    <template v-else>
      <Navbar />
      <div class="main-container">
        <Sidebar />
        <main class="content-area">
          <router-view v-slot="{ Component }">
            <transition name="fade-transform" mode="out-in">
              <component :is="Component" />
            </transition>
          </router-view>
        </main>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import Navbar from '@/components/layout/Navbar.vue'
import Sidebar from '@/components/layout/Sidebar.vue'

const route = useRoute()
const isLoginPage = computed(() => route.path === '/login')
</script>

<style>
.mc-layout {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: #111;
}

.main-container {
  flex: 1;
  min-height: 0;
  display: flex;
  overflow: hidden;
}

.content-area {
  flex: 1;
  min-width: 0;
  padding: 20px;
  overflow-y: auto;
  overflow-x: hidden;
  background-color: #181818;
}

/* 页面切换动画 */
.fade-transform-enter-active,
.fade-transform-leave-active {
  transition: opacity 0.2s, transform 0.2s;
}
.fade-transform-enter-from {
  opacity: 0;
  transform: translateX(-10px);
}
.fade-transform-leave-to {
  opacity: 0;
  transform: translateX(10px);
}
</style>
