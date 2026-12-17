<template>
  <div class="error-container">
    <div class="mc-panel error-box">
      <h1 class="error-code">404</h1>
      <h2 class="error-title">页面走丢了！</h2>
      <p class="error-desc">你似乎迷失在了方块世界的边缘...</p>

      <div class="error-actions">
        <McButton @click="goHome">返回首页</McButton>
        <McButton type="default" style="background: #555; border-color: #333;" @click="goBack">返回上一页</McButton>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import McButton from '@/components/common/McButton.vue'

const router = useRouter()

const goHome = () => router.push('/')
const goBack = () => router.back()
</script>

<style scoped>
.error-container {
  width: 100%;
  height: 100%;
  min-height: 80vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #181818;
}

.error-box {
  width: 500px;
  max-width: 90%;
  text-align: center;
  padding: 50px 30px;
  background-color: rgba(30, 30, 30, 0.9);
  border: 4px solid #555;
  box-shadow: 10px 10px 0 rgba(0, 0, 0, 0.6);
}

.error-code {
  font-family: var(--font-pixel);
  font-size: 80px;
  color: #e63b3b; /* 危险红 */
  margin: 0 0 20px 0;
  text-shadow: 4px 4px 0 #751414;
  animation: float 3s ease-in-out infinite;
}

.error-title {
  font-family: var(--font-pixel);
  font-size: 24px;
  color: #fff;
  margin-bottom: 15px;
}

.error-desc {
  color: #aaa;
  font-size: 14px;
  margin-bottom: 40px;
}

.error-actions {
  display: flex;
  justify-content: center;
  gap: 15px;
}

/* 简单的上下浮动动画 */
@keyframes float {
  0% { transform: translateY(0px); }
  50% { transform: translateY(-10px); }
  100% { transform: translateY(0px); }
}
</style>