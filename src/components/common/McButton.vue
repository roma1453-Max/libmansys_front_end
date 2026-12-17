<template>
  <button
      type="button"
      class="mc-btn"
      :class="[
      `mc-btn-${type}`,
      { 'mc-btn-block': block, 'mc-btn-large': size === 'large' }
    ]"
      :disabled="disabled || loading"
      @click="$emit('click', $event)"
  >
    <!-- 加载状态图标 (简单的像素风三点动画) -->
    <span v-if="loading" class="loading-dots">
      <i></i><i></i><i></i>
    </span>

    <!-- 按钮文字内容 -->
    <span v-else class="btn-content">
      <slot></slot>
    </span>
  </button>
</template>

<script setup>
// 定义接收的属性
defineProps({
  // 按钮类型：default(绿), danger(红)
  type: {
    type: String,
    default: 'default',
    validator: (val) => ['default', 'danger'].includes(val)
  },
  // 尺寸：default, large
  size: {
    type: String,
    default: 'default'
  },
  // 是否占满整行
  block: {
    type: Boolean,
    default: false
  },
  // 是否禁用
  disabled: {
    type: Boolean,
    default: false
  },
  // 是否处于加载中
  loading: {
    type: Boolean,
    default: false
  }
})

// 定义向外抛出的事件
defineEmits(['click'])
</script>

<style scoped>
/* 组件内部特定的样式 */
.btn-content {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

/* 简单的像素风加载动画 */
.loading-dots {
  display: inline-flex;
  gap: 4px;
}

.loading-dots i {
  width: 6px;
  height: 6px;
  background-color: #fff;
  animation: bounce 1.4s infinite ease-in-out both;
}

.loading-dots i:nth-child(1) { animation-delay: -0.32s; }
.loading-dots i:nth-child(2) { animation-delay: -0.16s; }

@keyframes bounce {
  0%, 80%, 100% { transform: scale(0); }
  40% { transform: scale(1); }
}
</style>