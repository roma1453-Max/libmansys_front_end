<template>
  <div class="page-header">
    <!-- 左侧：标题与面包屑 -->
    <div class="header-left">
      <McButton
          v-if="showBack"
          class="back-btn"
          style="padding: 8px 12px; margin-right: 15px;"
          @click="$router.back()"
      >
        <span style="font-family: monospace;">&lt;</span> 返回
      </McButton>

      <div class="title-area">
        <h2 class="page-title">{{ title }}</h2>
        <!-- 面包屑：如 图书管理 / 图书列表 -->
        <ul v-if="breadcrumbs && breadcrumbs.length" class="breadcrumbs">
          <li v-for="(item, index) in breadcrumbs" :key="index">
            <span v-if="index > 0" class="separator">/</span>
            <span :class="{ 'is-active': index === breadcrumbs.length - 1 }">
              {{ item }}
            </span>
          </li>
        </ul>
      </div>
    </div>

    <!-- 右侧：操作区 (插入按钮等) -->
    <div class="header-right">
      <slot name="action"></slot>
    </div>
  </div>
</template>

<script setup>
import McButton from './McButton.vue'

defineProps({
  // 页面主标题
  title: {
    type: String,
    required: true
  },
  // 面包屑数组，例如 ['图书管理', '图书列表']
  breadcrumbs: {
    type: Array,
    default: () => []
  },
  // 是否显示返回按钮
  showBack: {
    type: Boolean,
    default: false
  }
})
</script>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end; /* 底部对齐，让操作按钮和标题底部齐平 */
  padding-bottom: 15px;
  margin-bottom: 20px;
  border-bottom: 2px dashed #444; /* 用虚线分割，增加像素感 */
}

.header-left {
  display: flex;
  align-items: center;
}

.title-area {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.page-title {
  font-family: var(--font-pixel); /* 引用全局的像素字体 */
  font-size: 22px;
  color: #fff;
  margin: 0;
  text-shadow: 2px 2px 0 #000;
}

.breadcrumbs {
  display: flex;
  align-items: center;
  font-size: 13px;
  color: #888;
  list-style: none;
  padding: 0;
  margin: 0;
}

.breadcrumbs .separator {
  margin: 0 8px;
  color: #555;
}

.breadcrumbs .is-active {
  color: var(--mc-primary); /* 最后一级高亮显示绿色 */
}

.header-right {
  display: flex;
  gap: 10px; /* 按钮之间的间距 */
}
</style>