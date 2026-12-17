<template>
  <div class="error-container">
    <div class="mc-panel error-box">
      <h1 class="error-code" style="color: #ffaa00; text-shadow: 4px 4px 0 #b37700;">403</h1>
      <h2 class="error-title">无权访问！</h2>
      <p class="error-desc">抱歉，你当前的角色没有权限打开这扇门。</p>

      <div class="error-actions">
        <McButton @click="goHome">返回首页</McButton>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import McButton from '@/components/common/McButton.vue'

const router = useRouter()

const goHome = () => router.push('/')
</script>

<style scoped>
/* 样式基本与 404 一致，仅颜色不同 */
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
  margin: 0 0 20px 0;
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
</style>