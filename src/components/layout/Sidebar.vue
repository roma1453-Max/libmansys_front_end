<template>
  <aside class="mc-sidebar">
    <el-menu
      :default-active="activeMenu"
      class="mc-menu"
      :router="true"
      background-color="#1e1e1e"
      text-color="#aaaaaa"
      active-text-color="#3cb055"
    >
      <template v-for="route in menuRoutes" :key="route.path">
        <!-- 多个子菜单：折叠菜单 -->
        <el-sub-menu v-if="route.children && route.children.length > 1" :index="route.path">
          <template #title>
            <span class="menu-title">{{ route.meta.title }}</span>
          </template>
          <el-menu-item
            v-for="child in route.children"
            :key="child.path"
            :index="joinPath(route.path, child.path)"
          >
            {{ child.meta.title }}
          </el-menu-item>
        </el-sub-menu>

        <!-- 无子菜单 / 只有一个子菜单：直接作为菜单项 -->
        <el-menu-item v-else :index="firstPath(route)">
          <span class="menu-title">{{ route.meta.title }}</span>
        </el-menu-item>
      </template>
    </el-menu>

    <div class="sidebar-footer">
      <span>LIBRARY SYS</span>
      <span>v1.0</span>
    </div>
  </aside>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useUserStore } from '@/store/modules/user'
import { asyncRoutes, filterAsyncRoutes, joinPath } from '@/router/routes'

const route = useRoute()
const userStore = useUserStore()

// 当前高亮菜单（详情页可通过 meta.activeMenu 指定父级菜单）
const activeMenu = computed(() => route.meta?.activeMenu || route.path)

// 根据角色过滤路由，生成菜单（父级无权限时整棵子树不显示）
const menuRoutes = computed(() => filterAsyncRoutes(asyncRoutes, userStore.role))

const firstPath = (item) => {
  if (item.children && item.children.length === 1) {
    return joinPath(item.path, item.children[0].path)
  }
  return item.path
}
</script>

<style scoped>
.mc-sidebar {
  width: 220px;
  flex-shrink: 0;
  height: 100%;
  background-color: #1e1e1e;
  border-right: 3px solid #333;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
}

.mc-menu {
  border-right: none;
  flex: 1;
}

:deep(.el-menu-item),
:deep(.el-sub-menu__title) {
  height: 50px;
  line-height: 50px;
  border-bottom: 1px solid #2a2a2a;
}

:deep(.el-menu-item.is-active) {
  background-color: rgba(60, 176, 85, 0.12) !important;
  border-left: 4px solid #3cb055;
  color: #fff !important;
}

:deep(.el-menu-item:hover),
:deep(.el-sub-menu__title:hover) {
  background-color: rgba(255, 255, 255, 0.05) !important;
}

.menu-title {
  font-size: 14px;
  letter-spacing: 1px;
}

.sidebar-footer {
  padding: 10px 16px;
  font-size: 11px;
  color: #555;
  border-top: 1px solid #2a2a2a;
  display: flex;
  justify-content: space-between;
  font-family: var(--font-pixel);
}
</style>
