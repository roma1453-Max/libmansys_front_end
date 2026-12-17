# 图书馆信息管理系统（前端）

基于 **Vue 3 + Vite 5 + Element Plus + Pinia + Vue Router + Axios + ECharts** 实现的图书馆信息管理系统前端，配合《JavaEE 企业级开发（课程设计）》使用。

系统面向 **读者 / 图书馆管理员 / 系统管理员** 三类角色，覆盖馆藏查询、图书管理、读者管理、借还办理、借阅流水、个人借阅中心、统计报表、账号权限、系统日志、基础数据等模块。

---

## 一、技术栈

| 分类 | 技术 |
| --- | --- |
| 前端框架 | Vue 3（`<script setup>`） |
| 构建工具 | Vite 5 |
| UI 组件库 | Element Plus（暗色主题 + Minecraft 像素风样式） |
| 状态管理 | Pinia |
| 路由 | Vue Router 4（动态路由 + RBAC 角色守卫） |
| 网络请求 | Axios（统一响应拦截、Token 注入、错误提示） |
| 图表 | ECharts 6 |
| 时间处理 | Day.js |

---

## 二、快速开始

### 1. 环境要求

- Node.js **18+**（推荐 20 LTS 或更高）
- npm 9+（随 Node.js 安装）

> 如果命令行提示 `'npm' 不是内部或外部命令`，说明 Node.js 未安装或未加入 PATH，请先安装 Node.js 并重新打开终端。

### 2. 安装依赖

```bash
npm install
```

### 3. 启动开发服务器

```bash
npm run dev
```

浏览器访问终端提示的地址（默认 <http://localhost:5173>）。

### 4. 生产构建

```bash
npm run build
npm run preview
```

构建产物位于 `dist/`。

---

## 三、演示账号

项目默认启用**内置 Mock 数据**，无需启动 Spring Boot 后端即可完整体验所有页面。

| 角色 | 账号 | 密码 | 说明 |
| --- | --- | --- | --- |
| 读者 | `20250001` | `123456` | 刘振武，已有 3 条在借记录（含逾期） |
| 图书馆管理员 | `admin` | `123456` | 图书、读者、借还、报表全部权限 |
| 系统管理员 | `sysadmin` | `123456` | 额外拥有账号权限、系统日志、基础数据权限 |

登录页提供「演示账号」快捷填充，点击即可自动填入账号密码。

演示数据保存在浏览器 `localStorage`（key：`libmansys_mock_db_v1`），修改图书、借还等操作会持久化。右上角用户菜单中的 **「重置演示数据」** 可恢复初始数据。

---

## 四、Mock 与真实后端切换

接口地址与 Mock 开关位于 `.env.development` / `.env.production`：

```ini
# 接口前缀（开发环境由 vite 代理转发）
VITE_API_BASE_URL=/api

# 后端服务地址（仅 vite 代理使用）
VITE_PROXY_TARGET=http://localhost:8080

# 是否启用内置 Mock
VITE_USE_MOCK=true
```

- **课程演示 / 没有后端**：保持 `VITE_USE_MOCK=true`，前端使用 `src/mock/index.js` 中的演示数据。
- **对接真实 Spring Boot**：将 `VITE_USE_MOCK` 改为 `false`，启动后端（默认 `http://localhost:8080`），开发环境由 Vite 将 `/api` 代理到后端。

后端接口统一约定返回：

```json
{ "code": 200, "message": "success", "data": {} }
```

`code` 为 `200` 或 `0` 时视为成功，`401` 会清除登录态并跳转登录页。

> 如果后端 Controller 已经自带 `/api` 前缀，请保持 `vite.config.js` 中代理**不重写**路径（当前配置即如此），避免出现 `/api/api/...`。

---

## 五、目录结构

```
libmansys/
├── index.html
├── vite.config.js
├── .env.development
├── .env.production
├── package.json
└── src/
    ├── main.js                  # 应用入口（Pinia / Router / Element Plus）
    ├── App.vue                  # 整体布局（导航 + 侧边栏 + 内容区）
    ├── api/                     # 后端接口封装
    │   ├── auth.js              # 登录、登出、用户信息、修改密码
    │   ├── book.js              # 图书、分类 CRUD
    │   ├── borrow.js            # 借书、还书、续借、流水、逾期
    │   ├── personal.js          # 个人借阅中心
    │   ├── reader.js            # 读者管理
    │   ├── report.js            # 统计报表
    │   ├── search.js            # 馆藏检索
    │   └── system.js            # 账号、日志
    ├── assets/styles/           # 全局样式、Minecraft 像素风样式
    ├── components/
    │   ├── common/              # McButton、PageHeader
    │   └── layout/              # Navbar、Sidebar
    ├── mock/index.js            # 内置 Mock 数据层（axios 适配器）
    ├── router/
    │   ├── index.js             # 路由实例、动态路由注册、RBAC 守卫
    │   └── routes.js            # 常驻路由 + 业务路由（菜单配置）
    ├── store/
    │   ├── index.js             # Pinia 实例
    │   └── modules/user.js      # 登录态、角色、用户信息
    ├── utils/
    │   ├── auth.js              # Token / 用户信息读写
    │   ├── request.js           # Axios 实例与拦截器
    │   ├── format.js            # 日期格式化、逾期天数
    │   └── validate.js          # 常用校验
    └── views/
        ├── login/               # 登录
        ├── home/                # 首页看板
        ├── search/              # 馆藏查询
        ├── personal/            # 个人借阅中心
        ├── book/                # 图书列表、分类字典、图书弹窗
        ├── reader/              # 读者管理、读者弹窗
        ├── borrow/              # 借还办理、借阅流水
        ├── report/              # 统计报表（ECharts）
        ├── system/              # 账号权限、系统日志、基础数据
        └── error/               # 403 / 404
```

---

## 六、角色与功能

| 模块 | 读者 | 图书馆管理员 | 系统管理员 |
| --- | :---: | :---: | :---: |
| 首页看板 | ✓ | ✓ | ✓ |
| 馆藏查询 | ✓ | ✓ | ✓ |
| 个人借阅中心 | ✓ | ✓ | ✓ |
| 图书管理（图书列表 / 分类字典） | | ✓ | ✓ |
| 读者管理 | | ✓ | ✓ |
| 借阅业务（借还办理 / 借阅流水） | | ✓ | ✓ |
| 统计报表（趋势 / 热门 / 逾期 / 导出） | | ✓ | ✓ |
| 账号权限、系统日志、基础数据 | | | ✓ |

路由守卫逻辑：

1. 未登录访问业务页面 → 跳转 `/login?redirect=原路径`；
2. 登录后按 `userInfo.role` 过滤 `asyncRoutes` 并 `router.addRoute` 动态注册；
3. 越权访问 → `/403`，未知路径 → `/404`；
4. 刷新页面时从 `localStorage` 恢复 token / 用户信息，并重新注册动态路由。

---

## 七、部署说明

1. 执行 `npm run build` 生成 `dist/`。
2. 将 `dist/` 部署到 Nginx 等静态服务器。
3. 因为使用 HTML5 History 路由，需要配置回退：

```nginx
location / {
    root   /usr/share/nginx/html;
    index  index.html;
    try_files $uri $uri/ /index.html;
}

location /api/ {
    proxy_pass http://127.0.0.1:8080/api/;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
}
```

4. 生产环境如需关闭 Mock，将 `.env.production` 中 `VITE_USE_MOCK` 改为 `false` 后重新构建。

---

## 八、常见问题

| 问题 | 处理方式 |
| --- | --- |
| 启动时报 `'vite' 不是内部或外部命令` | 未安装依赖，执行 `npm install` |
| 页面刷新后 404 | 生产服务器未配置 `try_files ... /index.html` |
| 接口请求 404 / 跨域 | 检查 `VITE_USE_MOCK`、`VITE_API_BASE_URL` 与 `vite.config.js` 代理配置 |
| 登录提示“账号或密码错误” | 使用第三节的演示账号，注意密码为 `123456` |
| 想看初始演示数据 | 右上角用户菜单 →「重置演示数据」 |
| 修改了 Mock 数据想恢复 | 清除浏览器 `localStorage` 中的 `libmansys_mock_db_v1` |

---

## 九、开发约定

- 所有接口通过 `src/utils/request.js` 统一请求，业务代码不直接使用 axios；
- 页面权限只写在 `routes.js` 的 `meta.roles` 中，路由注册与侧边栏菜单共用同一份配置；
- 新增页面时：
  1. 在 `src/views/` 下创建页面；
  2. 在 `routes.js` 的 `asyncRoutes` 中注册（配置 `path / name / component / meta.title / meta.roles`）；
  3. 在 `src/api/` 中补充接口；
  4. 若使用 Mock，在 `src/mock/index.js` 的 `handlers` 中补充对应接口。
