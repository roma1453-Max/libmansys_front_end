/**
 * 内置 Mock 数据层（无后端也能完整演示前端）
 * ------------------------------------------------------------------
 * 工作原理：
 *   1. .env.* 中 VITE_USE_MOCK=true 时，utils/request.js 会给 axios
 *      挂上这里的 mockAdapter；
 *   2. 所有接口请求都会被本文件拦截，读写 localStorage 中的演示数据；
 *   3. 数据只保存在浏览器本地，不会影响真实后端；点击右上角
 *      “重置演示数据”可恢复初始状态。
 *
 * 如果要对接真实 Spring Boot 后端，只需把 VITE_USE_MOCK 改成 false。
 */
import dayjs from 'dayjs'

export const MOCK_DB_KEY = 'libmansys_mock_db_v1'
const TOKEN_PREFIX = 'mock-token.'

const ok = (data = null, message = 'success') => ({ code: 200, data, message })
const fail = (message, code = 500) => ({ code, data: null, message })

const fmt = (value) => dayjs(value).format('YYYY-MM-DD HH:mm:ss')
const nowStr = () => fmt(dayjs())

function nextId(list) {
  return list.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1
}

// ==================================================================
// 1. 种子数据
// ==================================================================
function seedDatabase() {
  const now = dayjs()
  const day = (offset) => now.add(offset, 'day').format('YYYY-MM-DD HH:mm:ss')

  const categories = [
    { id: 1, name: '计算机科学', code: 'TP', parentId: 0 },
    { id: 2, name: '文学', code: 'I', parentId: 0 },
    { id: 3, name: '历史地理', code: 'K', parentId: 0 },
    { id: 4, name: '经济管理', code: 'F', parentId: 0 },
    { id: 5, name: '数学', code: 'O1', parentId: 0 },
    { id: 6, name: '物理', code: 'O4', parentId: 0 },
    { id: 7, name: '艺术', code: 'J', parentId: 0 },
    { id: 8, name: '外语', code: 'H', parentId: 0 }
  ]

  const books = [
    { id: 1, isbn: '9787111213826', title: 'Java编程思想（第4版）', author: 'Bruce Eckel', publisher: '机械工业出版社', categoryId: 1, location: 'A区-1排-1列', totalCount: 6, createTime: day(-300) },
    { id: 2, isbn: '9787115546081', title: 'Java核心技术 卷I（第12版）', author: '凯·霍斯特曼', publisher: '人民邮电出版社', categoryId: 1, location: 'A区-1排-2列', totalCount: 5, createTime: day(-280) },
    { id: 3, isbn: '9787115461477', title: 'Spring Boot实战', author: 'Craig Walls', publisher: '人民邮电出版社', categoryId: 1, location: 'A区-1排-3列', totalCount: 3, createTime: day(-260) },
    { id: 4, isbn: '9787302511854', title: 'Vue.js设计与实现', author: '霍春阳', publisher: '清华大学出版社', categoryId: 1, location: 'A区-2排-1列', totalCount: 6, createTime: day(-240) },
    { id: 5, isbn: '9787115428028', title: 'MySQL必知必会', author: 'Ben Forta', publisher: '人民邮电出版社', categoryId: 1, location: 'A区-2排-2列', totalCount: 5, createTime: day(-230) },
    { id: 6, isbn: '9787111605133', title: '深入理解计算机系统（原书第3版）', author: 'Randal E. Bryant', publisher: '机械工业出版社', categoryId: 1, location: 'A区-2排-3列', totalCount: 4, createTime: day(-220) },
    { id: 7, isbn: '9787020002207', title: '红楼梦', author: '曹雪芹', publisher: '人民文学出版社', categoryId: 2, location: 'B区-1排-1列', totalCount: 8, createTime: day(-210) },
    { id: 8, isbn: '9787506365437', title: '活着', author: '余华', publisher: '作家出版社', categoryId: 2, location: 'B区-1排-2列', totalCount: 7, createTime: day(-200) },
    { id: 9, isbn: '9787544270878', title: '解忧杂货店', author: '东野圭吾', publisher: '南海出版公司', categoryId: 2, location: 'B区-1排-3列', totalCount: 5, createTime: day(-190) },
    { id: 10, isbn: '9787532776557', title: '百年孤独', author: '加西亚·马尔克斯', publisher: '南海出版公司', categoryId: 2, location: 'B区-2排-1列', totalCount: 4, createTime: day(-180) },
    { id: 11, isbn: '9787020024759', title: '三国演义', author: '罗贯中', publisher: '人民文学出版社', categoryId: 2, location: 'B区-2排-2列', totalCount: 6, createTime: day(-170) },
    { id: 12, isbn: '9787101003048', title: '史记（点校本）', author: '司马迁', publisher: '中华书局', categoryId: 3, location: 'C区-1排-1列', totalCount: 5, createTime: day(-160) },
    { id: 13, isbn: '9787108009821', title: '万历十五年', author: '黄仁宇', publisher: '生活·读书·新知三联书店', categoryId: 3, location: 'C区-1排-2列', totalCount: 4, createTime: day(-150) },
    { id: 14, isbn: '9787508676225', title: '人类简史', author: '尤瓦尔·赫拉利', publisher: '中信出版社', categoryId: 3, location: 'C区-1排-3列', totalCount: 6, createTime: day(-140) },
    { id: 15, isbn: '9787508676232', title: '国富论', author: '亚当·斯密', publisher: '中信出版社', categoryId: 4, location: 'D区-1排-1列', totalCount: 3, createTime: day(-130) },
    { id: 16, isbn: '9787301252475', title: '经济学原理（第8版）', author: '曼昆', publisher: '北京大学出版社', categoryId: 4, location: 'D区-1排-2列', totalCount: 4, createTime: day(-120) },
    { id: 17, isbn: '9787040396638', title: '高等数学（上册）', author: '同济大学数学系', publisher: '高等教育出版社', categoryId: 5, location: 'E区-1排-1列', totalCount: 10, createTime: day(-110) },
    { id: 18, isbn: '9787040396645', title: '线性代数（第6版）', author: '同济大学数学系', publisher: '高等教育出版社', categoryId: 5, location: 'E区-1排-2列', totalCount: 8, createTime: day(-100) },
    { id: 19, isbn: '9787040396652', title: '概率论与数理统计（第5版）', author: '浙江大学', publisher: '高等教育出版社', categoryId: 5, location: 'E区-1排-3列', totalCount: 7, createTime: day(-95) },
    { id: 20, isbn: '9787040396614', title: '大学物理学（第5版）', author: '马文蔚', publisher: '高等教育出版社', categoryId: 6, location: 'E区-2排-1列', totalCount: 5, createTime: day(-90) },
    { id: 21, isbn: '9787102078410', title: '艺术的故事', author: '贡布里希', publisher: '广西美术出版社', categoryId: 7, location: 'F区-1排-1列', totalCount: 3, createTime: day(-80) },
    { id: 22, isbn: '9787513590280', title: '新概念英语（1）', author: '亚历山大', publisher: '外语教学与研究出版社', categoryId: 8, location: 'F区-2排-1列', totalCount: 6, createTime: day(-70) },
    { id: 23, isbn: '9787513590297', title: '新概念英语（2）', author: '亚历山大', publisher: '外语教学与研究出版社', categoryId: 8, location: 'F区-2排-2列', totalCount: 5, createTime: day(-60) },
    { id: 24, isbn: '9787115476857', title: '图解HTTP', author: '上野宣', publisher: '人民邮电出版社', categoryId: 1, location: 'A区-3排-1列', totalCount: 4, createTime: day(-50) },
    { id: 25, isbn: '9787121362213', title: '代码整洁之道', author: 'Robert C. Martin', publisher: '人民邮电出版社', categoryId: 1, location: 'A区-3排-2列', totalCount: 4, createTime: day(-40) }
  ]

  const readerNames = ['刘振武', '张晓明', '李思远', '王雨桐', '陈子豪', '赵梦琪', '周子涵', '孙浩然', '吴静怡', '郑一鸣']
  const readers = readerNames.map((name, index) => ({
    id: index + 1,
    studentNo: String(20250001 + index),
    name,
    phone: `138000000${String(index + 1).padStart(2, '0')}`,
    status: index === 7 ? 0 : 1,
    role: 'reader',
    createTime: day(-200 + index * 5)
  }))

  let recordId = 0
  const records = []
  const addRecord = (readerId, bookId, borrowOffset, options = {}) => {
    const { returnOffset = null, renewCount = 0 } = options
    const borrowDate = now.add(borrowOffset, 'day')
    const dueDate = borrowDate.add(30, 'day')
    const returnDate = returnOffset === null ? null : now.add(returnOffset, 'day')

    let status
    if (returnDate) {
      status = returnDate.isAfter(dueDate) ? 'OVERDUE' : 'RETURNED'
    } else {
      status = renewCount > 0 ? 'RENEWED' : 'BORROWED'
    }

    records.push({
      id: ++recordId,
      readerId,
      bookId,
      borrowDate: fmt(borrowDate),
      dueDate: fmt(dueDate),
      returnDate: returnDate ? fmt(returnDate) : null,
      status,
      renewCount
    })
  }

  // ---- 当前在借（含 3 条已逾期）----
  addRecord(1, 1, -12)
  addRecord(1, 4, -35) // 逾期 5 天
  addRecord(1, 3, -40) // 逾期 10 天
  addRecord(2, 7, -8)
  addRecord(2, 8, -20, { renewCount: 1 })
  addRecord(3, 17, -5)
  addRecord(3, 18, -6)
  addRecord(4, 8, -18)
  addRecord(4, 9, -3)
  addRecord(5, 2, -9)
  addRecord(5, 22, -14)
  addRecord(5, 20, -6)
  addRecord(6, 24, -2)
  addRecord(6, 3, -10)
  addRecord(6, 25, -11)
  addRecord(7, 8, -22)
  addRecord(7, 10, -30)
  addRecord(8, 17, -11)
  addRecord(8, 19, -13)
  addRecord(8, 16, -19)
  addRecord(9, 5, -7)
  addRecord(9, 17, -15)
  addRecord(10, 13, -4)
  addRecord(10, 7, -9)

  // ---- 历史借阅 ----
  addRecord(1, 2, -100, { returnOffset: -60 }) // 逾期归还
  addRecord(1, 6, -80, { returnOffset: -55 })
  addRecord(2, 9, -95, { returnOffset: -70 })
  addRecord(3, 11, -75, { returnOffset: -50 })
  addRecord(4, 13, -120, { returnOffset: -85 }) // 逾期归还
  addRecord(5, 15, -90, { returnOffset: -65 })
  addRecord(6, 14, -110, { returnOffset: -80 })
  addRecord(7, 19, -60, { returnOffset: -35 })
  addRecord(8, 20, -70, { returnOffset: -45 })
  addRecord(9, 22, -130, { returnOffset: -100 })
  addRecord(10, 1, -85, { returnOffset: -60 })
  addRecord(2, 5, -45, { returnOffset: -20 })
  addRecord(3, 8, -55, { returnOffset: -25 })
  addRecord(4, 16, -65, { returnOffset: -30 })
  addRecord(5, 7, -50, { returnOffset: -18 })

  // 根据“未归还记录”反推图书在借量，保证库存一致
  const activeCount = new Map()
  records.forEach((record) => {
    if (!record.returnDate) {
      activeCount.set(record.bookId, (activeCount.get(record.bookId) || 0) + 1)
    }
  })
  books.forEach((book) => {
    book.borrowCount = activeCount.get(book.id) || 0
    if (book.borrowCount > book.totalCount) book.totalCount = book.borrowCount
  })

  // ---- 账号（读者账号密码统一 123456）----
  const users = [
    { id: 1, username: 'admin', password: '123456', name: '王管理员', role: 'admin', readerId: null, status: 1, createTime: day(-365), lastLogin: null },
    { id: 2, username: 'sysadmin', password: '123456', name: '系统管理员', role: 'sysadmin', readerId: null, status: 1, createTime: day(-365), lastLogin: null }
  ]
  readers.slice(0, 8).forEach((reader, index) => {
    users.push({
      id: 3 + index,
      username: reader.studentNo,
      password: '123456',
      name: reader.name,
      role: 'reader',
      readerId: reader.id,
      status: reader.status,
      createTime: reader.createTime,
      lastLogin: null
    })
  })

  const logs = [
    { module: '系统管理', action: '系统初始化完成，载入演示数据', operator: '系统管理员' },
    { module: '图书管理', action: '批量导入馆藏图书 25 册', operator: '王管理员' },
    { module: '读者管理', action: '导入 2025 级读者信息 10 条', operator: '王管理员' },
    { module: '借阅业务', action: '办理借书：刘振武《Java编程思想（第4版）》', operator: '王管理员' },
    { module: '借阅业务', action: '办理还书：张晓明《解忧杂货店》', operator: '王管理员' },
    { module: '借阅业务', action: '续借：张晓明《活着》', operator: '张晓明' },
    { module: '统计报表', action: '导出上周借阅统计报表', operator: '王管理员' },
    { module: '系统管理', action: '新增账号 20250008（孙浩然）', operator: '系统管理员' },
    { module: '系统管理', action: '停用读者 20250008 的借阅证', operator: '系统管理员' },
    { module: '借阅业务', action: '系统自动标记 3 条逾期记录', operator: '系统' }
  ].map((item, index) => ({
    id: index + 1,
    ...item,
    operation: item.action,
    ip: '127.0.0.1',
    ipAddress: '127.0.0.1',
    createTime: day(-(index + 1) * 0.5)
  }))

  return {
    version: 1,
    categories,
    books,
    readers,
    users,
    records,
    logs
  }
}

// ==================================================================
// 2. 本地持久化
// ==================================================================
function saveDatabase(database) {
  try {
    localStorage.setItem(MOCK_DB_KEY, JSON.stringify(database))
  } catch (error) {
    console.warn('[mock] 演示数据保存失败（localStorage 不可用）', error)
  }
}

function loadDatabase() {
  try {
    const raw = localStorage.getItem(MOCK_DB_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && parsed.version === 1 && Array.isArray(parsed.books)) return parsed
    }
  } catch (error) {
    console.warn('[mock] 演示数据读取失败，将重新初始化', error)
  }
  const seeded = seedDatabase()
  saveDatabase(seeded)
  return seeded
}

let db = null

const save = () => saveDatabase(db)

/** 清空并重置演示数据（页面会刷新） */
export function resetMockDatabase() {
  localStorage.removeItem(MOCK_DB_KEY)
  db = seedDatabase()
  saveDatabase(db)
}

// ==================================================================
// 3. 通用工具
// ==================================================================
function normalizeUrl(url) {
  const clean = String(url || '').replace(/^https?:\/\/[^/]+/i, '').split('?')[0]
  return clean.replace(/^\/api(?=\/)/, '')
}

function parseBody(data) {
  if (!data) return {}
  if (typeof data === 'string') {
    try {
      return JSON.parse(data)
    } catch (error) {
      return {}
    }
  }
  return data
}

function currentUser(config) {
  const headers = config?.headers || {}
  const raw = headers.Authorization || headers.authorization || headers.get?.('Authorization') || ''
  const token = String(raw).replace(/^Bearer\s+/i, '')
  if (!token.startsWith(TOKEN_PREFIX)) return null
  const username = decodeURIComponent(token.slice(TOKEN_PREFIX.length))
  return db.users.find((user) => user.username === username) || null
}

function bookById(id) {
  return db.books.find((book) => book.id === Number(id))
}

function readerById(id) {
  return db.readers.find((reader) => reader.id === Number(id))
}

function bookView(book) {
  const category = db.categories.find((item) => item.id === book.categoryId)
  const active = db.records.filter((record) => record.bookId === book.id && !record.returnDate).length
  const availableCount = Math.max(0, book.totalCount - active)
  return {
    ...book,
    borrowCount: active,
    borrowedCount: active,
    availableCount,
    categoryName: category?.name || '未分类',
    status: availableCount > 0 ? 'AVAILABLE' : 'BORROWED'
  }
}

function readerView(reader) {
  const borrowedCount = db.records.filter((record) => record.readerId === reader.id && !record.returnDate).length
  // 表单 / 表格统一使用 studentId 命名，同时保留 studentNo 兼容后端字段
  return { ...reader, studentId: reader.studentNo, borrowedCount }
}

function userView(user) {
  const reader = user.readerId ? readerById(user.readerId) : null
  const name = reader?.name || user.name || user.username
  return {
    id: user.id,
    username: user.username,
    name,
    realName: name,
    role: user.role,
    readerId: user.readerId,
    status: user.status,
    lastLogin: user.lastLogin,
    createTime: user.createTime
  }
}

function enrichRecord(record) {
  const book = bookById(record.bookId)
  const reader = readerById(record.readerId)
  const overdue = !record.returnDate && dayjs().isAfter(dayjs(record.dueDate))
  return {
    ...record,
    bookTitle: book?.title || '未知图书',
    isbn: book?.isbn || '',
    readerName: reader?.name || '未知读者',
    studentId: reader?.studentNo || '',
    studentNo: reader?.studentNo || '',
    phone: reader?.phone || '',
    overdue,
    overdueDays: overdue ? Math.max(1, dayjs().diff(dayjs(record.dueDate), 'day')) : 0
  }
}

function paginate(list, params = {}) {
  const page = Math.max(1, Number(params.page) || 1)
  const size = Math.max(1, Number(params.size) || 10)
  const start = (page - 1) * size
  return {
    records: list.slice(start, start + size),
    total: list.length,
    page,
    size
  }
}

function addLog(user, module, action) {
  const account = user || {}
  const reader = account.readerId ? readerById(account.readerId) : null
  const operator = reader?.name || account.name || account.username || '系统'
  db.logs.unshift({
    id: nextId(db.logs),
    operator,
    module,
    action,
    operation: action,
    ip: '127.0.0.1',
    ipAddress: '127.0.0.1',
    createTime: nowStr()
  })
  if (db.logs.length > 300) db.logs.length = 300
}

function activeRecordsOf(readerId) {
  return db.records.filter((record) => record.readerId === Number(readerId) && !record.returnDate)
}

function filterBooks(params) {
  const keyword = String(params.keyword || '').trim().toLowerCase()
  const categoryId = params.categoryId ? Number(params.categoryId) : null

  let list = db.books.map(bookView)
  if (keyword) {
    list = list.filter((book) =>
      [book.title, book.author, book.isbn, book.publisher]
        .some((value) => String(value || '').toLowerCase().includes(keyword))
    )
  }
  if (categoryId) list = list.filter((book) => Number(book.categoryId) === categoryId)
  return list.sort((a, b) => a.id - b.id)
}

function filterRecords(params) {
  let list = [...db.records].map(enrichRecord)

  if (params.readerId) list = list.filter((record) => record.readerId === Number(params.readerId))
  if (params.status) list = list.filter((record) => record.status === params.status)
  if (params.isbn) list = list.filter((record) => record.isbn.includes(String(params.isbn).trim()))
  if (params.keyword) {
    const keyword = String(params.keyword).trim()
    list = list.filter((record) =>
      record.bookTitle.includes(keyword) || record.readerName.includes(keyword) || record.studentNo.includes(keyword)
    )
  }

  return list.sort((a, b) => dayjs(b.borrowDate).valueOf() - dayjs(a.borrowDate).valueOf())
}

// ==================================================================
// 4. 登录 / 权限
// ==================================================================
function handleLogin(body) {
  const username = String(body.username || '').trim()
  const password = String(body.password || '')
  if (!username || !password) return fail('请输入账号和密码')

  const user = db.users.find((item) => item.username === username)
  if (!user || user.password !== password) return fail('账号或密码错误')
  if (Number(user.status) === 0) return fail('该账号已被停用，请联系系统管理员')

  const reader = user.readerId ? readerById(user.readerId) : null
  if (reader && Number(reader.status) === 0) return fail('该借阅证已停用，请联系图书馆管理员')

  user.lastLogin = nowStr()
  addLog(user, '登录认证', `账号 ${username} 登录系统`)
  save()

  return ok({
    token: TOKEN_PREFIX + encodeURIComponent(user.username),
    userInfo: userView(user)
  })
}

// ==================================================================
// 5. 接口处理函数
// ==================================================================
const handlers = [
  // ---------- 认证 ----------
  {
    method: 'POST',
    pattern: /^\/auth\/login$/,
    handler: ({ body }) => handleLogin(body)
  },
  {
    method: 'POST',
    pattern: /^\/auth\/logout$/,
    handler: ({ user }) => {
      if (user) addLog(user, '登录认证', `账号 ${user.username} 退出登录`)
      save()
      return ok(null)
    }
  },
  {
    method: 'GET',
    pattern: /^\/auth\/info$/,
    handler: ({ user }) => (user ? ok(userView(user)) : fail('登录状态已过期，请重新登录', 401))
  },
  {
    method: 'PUT',
    pattern: /^\/auth\/password$/,
    handler: ({ body, user }) => {
      if (!user) return fail('登录状态已过期，请重新登录', 401)
      const oldPassword = String(body.oldPassword || '')
      const newPassword = String(body.newPassword || '')
      if (!oldPassword || !newPassword) return fail('请填写原密码和新密码')
      if (newPassword.length < 6) return fail('新密码长度至少 6 位')
      if (user.password !== oldPassword) return fail('原密码不正确')
      user.password = newPassword
      addLog(user, '登录认证', '修改登录密码')
      save()
      return ok(null, '密码修改成功')
    }
  },

  // ---------- 图书 ----------
  {
    method: 'GET',
    pattern: /^\/book\/list$/,
    handler: ({ params }) => ok(paginate(filterBooks(params), params))
  },
  {
    method: 'POST',
    pattern: /^\/book$/,
    handler: ({ body, user }) => {
      const isbn = String(body.isbn || '').trim()
      const title = String(body.title || '').trim()
      if (!isbn || !title) return fail('ISBN 和书名不能为空')
      if (db.books.some((book) => book.isbn === isbn)) return fail('该 ISBN 已存在，请勿重复入库')

      const book = {
        id: nextId(db.books),
        isbn,
        title,
        author: String(body.author || '').trim(),
        publisher: String(body.publisher || '').trim(),
        categoryId: body.categoryId ? Number(body.categoryId) : null,
        location: String(body.location || '').trim(),
        totalCount: Math.max(1, Number(body.totalCount) || 1),
        borrowCount: 0,
        createTime: nowStr()
      }
      db.books.push(book)
      addLog(user, '图书管理', `新增图书《${title}》`)
      save()
      return ok(bookView(book), '入库成功')
    }
  },
  {
    method: 'PUT',
    pattern: /^\/book$/,
    handler: ({ body, user }) => {
      const book = bookById(body.id)
      if (!book) return fail('图书不存在')
      const totalCount = Math.max(1, Number(body.totalCount) || book.totalCount)
      if (totalCount < book.borrowCount) return fail(`总藏量不能小于当前在借量（${book.borrowCount}）`)

      book.isbn = String(body.isbn ?? book.isbn).trim()
      book.title = String(body.title ?? book.title).trim()
      book.author = String(body.author ?? book.author).trim()
      book.publisher = String(body.publisher ?? book.publisher).trim()
      book.categoryId = body.categoryId ? Number(body.categoryId) : book.categoryId
      book.location = String(body.location ?? book.location).trim()
      book.totalCount = totalCount

      addLog(user, '图书管理', `修改图书《${book.title}》`)
      save()
      return ok(bookView(book), '修改成功')
    }
  },
  {
    method: 'DELETE',
    pattern: /^\/book\/(\d+)$/,
    handler: ({ match, user }) => {
      const id = Number(match[1])
      const book = bookById(id)
      if (!book) return fail('图书不存在')
      if (db.records.some((record) => record.bookId === id && !record.returnDate)) {
        return fail('该图书仍有未归还的借阅记录，无法下架')
      }
      db.books = db.books.filter((item) => item.id !== id)
      addLog(user, '图书管理', `下架图书《${book.title}》`)
      save()
      return ok(null, '下架成功')
    }
  },

  // ---------- 分类 ----------
  {
    method: 'GET',
    pattern: /^\/book\/category\/list$/,
    handler: () =>
      ok(
        db.categories
          .map((category) => ({
            ...category,
            bookCount: db.books.filter((book) => book.categoryId === category.id).length
          }))
          .sort((a, b) => a.id - b.id)
      )
  },
  {
    method: 'POST',
    pattern: /^\/book\/category$/,
    handler: ({ body, user }) => {
      const name = String(body.name || '').trim()
      if (!name) return fail('分类名称不能为空')
      if (db.categories.some((category) => category.name === name)) return fail('该分类已存在')
      const category = {
        id: nextId(db.categories),
        name,
        code: String(body.code || '').trim(),
        parentId: Number(body.parentId) || 0
      }
      db.categories.push(category)
      addLog(user, '基础数据', `新增图书分类「${name}」`)
      save()
      return ok(category, '新增成功')
    }
  },
  {
    method: 'PUT',
    pattern: /^\/book\/category$/,
    handler: ({ body, user }) => {
      const category = db.categories.find((item) => item.id === Number(body.id))
      if (!category) return fail('分类不存在')
      const name = String(body.name || '').trim()
      if (!name) return fail('分类名称不能为空')
      category.name = name
      category.code = String(body.code || '').trim()
      addLog(user, '基础数据', `修改图书分类「${name}」`)
      save()
      return ok(category, '修改成功')
    }
  },
  {
    method: 'DELETE',
    pattern: /^\/book\/category\/(\d+)$/,
    handler: ({ match, user }) => {
      const id = Number(match[1])
      const category = db.categories.find((item) => item.id === id)
      if (!category) return fail('分类不存在')
      if (db.books.some((book) => book.categoryId === id)) return fail('该分类下仍有图书，无法删除')
      db.categories = db.categories.filter((item) => item.id !== id)
      addLog(user, '基础数据', `删除图书分类「${category.name}」`)
      save()
      return ok(null, '删除成功')
    }
  },

  // ---------- 读者 ----------
  {
    method: 'GET',
    pattern: /^\/reader\/list$/,
    handler: ({ params }) => {
      let list = db.readers.map(readerView)
      if (params.keyword) {
        const keyword = String(params.keyword).trim()
        list = list.filter((reader) => reader.studentNo.includes(keyword) || reader.name.includes(keyword))
      }
      if (params.status !== undefined && params.status !== null && params.status !== '') {
        list = list.filter((reader) => Number(reader.status) === Number(params.status))
      }
      list.sort((a, b) => a.id - b.id)
      return ok(paginate(list, params))
    }
  },
  {
    method: 'GET',
    pattern: /^\/reader\/student\/(.+)$/,
    handler: ({ match }) => {
      const studentNo = decodeURIComponent(match[1])
      const reader = db.readers.find((item) => item.studentNo === studentNo)
      return ok(reader ? readerView(reader) : null)
    }
  },
  {
    method: 'POST',
    pattern: /^\/reader$/,
    handler: ({ body, user }) => {
      const studentNo = String(body.studentId || body.studentNo || '').trim()
      const name = String(body.name || '').trim()
      if (!studentNo || !name) return fail('学号和姓名不能为空')
      if (db.readers.some((reader) => reader.studentNo === studentNo)) return fail('该学号已存在')
      if (db.users.some((account) => account.username === studentNo)) return fail('该登录名已被占用')

      const reader = {
        id: nextId(db.readers),
        studentNo,
        name,
        phone: String(body.phone || '').trim(),
        status: Number(body.status) === 0 ? 0 : 1,
        role: 'reader',
        createTime: nowStr()
      }
      db.readers.push(reader)
      db.users.push({
        id: nextId(db.users),
        username: studentNo,
        password: '123456',
        name,
        role: 'reader',
        readerId: reader.id,
        status: reader.status,
        createTime: nowStr(),
        lastLogin: null
      })
      addLog(user, '读者管理', `新增读者 ${name}（${studentNo}）`)
      save()
      return ok(readerView(reader), '新增成功')
    }
  },
  {
    method: 'PUT',
    pattern: /^\/reader$/,
    handler: ({ body, user }) => {
      const reader = readerById(body.id)
      if (!reader) return fail('读者不存在')
      reader.name = String(body.name ?? reader.name).trim()
      reader.phone = String(body.phone ?? reader.phone).trim()
      if (body.status !== undefined) reader.status = Number(body.status) === 0 ? 0 : 1

      const account = db.users.find((item) => item.readerId === reader.id)
      if (account) {
        account.name = reader.name
        account.status = reader.status
      }
      addLog(user, '读者管理', `修改读者信息 ${reader.name}（${reader.studentNo}）`)
      save()
      return ok(readerView(reader), '修改成功')
    }
  },
  {
    method: 'PUT',
    pattern: /^\/reader\/(\d+)\/status$/,
    handler: ({ match, body, user }) => {
      const reader = readerById(match[1])
      if (!reader) return fail('读者不存在')
      reader.status = Number(body.status) === 0 ? 0 : 1
      const account = db.users.find((item) => item.readerId === reader.id)
      if (account) account.status = reader.status
      addLog(user, '读者管理', `${reader.status === 1 ? '启用' : '停用'}借阅证：${reader.name}`)
      save()
      return ok(readerView(reader), '状态更新成功')
    }
  },
  {
    method: 'DELETE',
    pattern: /^\/reader\/(\d+)$/,
    handler: ({ match, user }) => {
      const id = Number(match[1])
      const reader = readerById(id)
      if (!reader) return fail('读者不存在')
      if (activeRecordsOf(id).length > 0) return fail('该读者仍有未归还图书，无法删除')
      db.readers = db.readers.filter((item) => item.id !== id)
      db.users = db.users.filter((item) => item.readerId !== id)
      db.records = db.records.filter((item) => item.readerId !== id)
      addLog(user, '读者管理', `删除读者 ${reader.name}（${reader.studentNo}）`)
      save()
      return ok(null, '删除成功')
    }
  },

  // ---------- 借阅 ----------
  {
    method: 'GET',
    pattern: /^\/borrow\/records$/,
    handler: ({ params, user }) => {
      const query = { ...params }
      // 读者只能看自己的流水
      if (user?.role === 'reader') query.readerId = user.readerId
      return ok(paginate(filterRecords(query), params))
    }
  },
  {
    method: 'GET',
    pattern: /^\/borrow\/current\/(\d+)$/,
    handler: ({ match }) => {
      const readerId = Number(match[1])
      const list = db.records
        .filter((record) => record.readerId === readerId && !record.returnDate)
        .map(enrichRecord)
      return ok(list)
    }
  },
  {
    method: 'GET',
    pattern: /^\/borrow\/overdue$/,
    handler: () => {
      const list = db.records
        .filter((record) => !record.returnDate && dayjs().isAfter(dayjs(record.dueDate)))
        .map(enrichRecord)
      return ok(list)
    }
  },
  {
    method: 'POST',
    pattern: /^\/borrow\/borrow$/,
    handler: ({ body, user }) => {
      const reader = readerById(body.readerId)
      if (!reader) return fail('读者不存在，请先核对学号')
      if (Number(reader.status) !== 1) return fail('该读者借阅证已停用，无法借书')

      const active = activeRecordsOf(reader.id)
      if (active.length >= 5) return fail('该读者已达最大借阅数量（5 本）')

      const book = body.bookId
        ? bookById(body.bookId)
        : db.books.find((item) => item.isbn === String(body.isbn || '').trim())
      if (!book) return fail('未找到该图书，请检查 ISBN 是否正确')
      if (book.borrowCount >= book.totalCount) return fail('该图书已全部借出')
      if (active.some((record) => record.bookId === book.id)) return fail('该读者已借阅此书且尚未归还')

      const record = {
        id: nextId(db.records),
        readerId: reader.id,
        bookId: book.id,
        borrowDate: nowStr(),
        dueDate: fmt(dayjs().add(30, 'day')),
        returnDate: null,
        status: 'BORROWED',
        renewCount: 0
      }
      db.records.push(record)
      book.borrowCount += 1
      addLog(user, '借阅业务', `办理借书：${reader.name}《${book.title}》`)
      save()
      return ok(enrichRecord(record), '借书成功')
    }
  },
  {
    method: 'POST',
    pattern: /^\/borrow\/return$/,
    handler: ({ body, user }) => {
      let record = null
      if (body.recordId) {
        record = db.records.find((item) => item.id === Number(body.recordId) && !item.returnDate)
      } else {
        const book = body.bookId
          ? bookById(body.bookId)
          : db.books.find((item) => item.isbn === String(body.isbn || '').trim())
        if (book) {
          record = db.records.find(
            (item) => item.readerId === Number(body.readerId) && item.bookId === book.id && !item.returnDate
          )
        }
      }
      if (!record) return fail('未找到对应的在借记录，请核对读者与图书信息')

      const book = bookById(record.bookId)
      const overdue = dayjs().isAfter(dayjs(record.dueDate))
      record.returnDate = nowStr()
      record.status = overdue ? 'OVERDUE' : 'RETURNED'
      if (book) book.borrowCount = Math.max(0, book.borrowCount - 1)

      addLog(
        user,
        '借阅业务',
        `办理还书：${readerById(record.readerId)?.name || ''}《${book?.title || ''}》${overdue ? '（逾期归还）' : ''}`
      )
      save()
      return ok(enrichRecord(record), overdue ? '还书成功，该书已逾期' : '还书成功')
    }
  },
  {
    method: 'PUT',
    pattern: /^\/borrow\/renew\/(\d+)$/,
    handler: ({ match, user }) => {
      const record = db.records.find((item) => item.id === Number(match[1]))
      if (!record) return fail('借阅记录不存在')
      if (record.returnDate) return fail('该记录已归还，无法续借')
      if (Number(record.renewCount) >= 2) return fail('已达到最大续借次数（2 次）')
      if (dayjs().isAfter(dayjs(record.dueDate))) return fail('图书已逾期，无法续借，请先归还')

      record.dueDate = fmt(dayjs(record.dueDate).add(30, 'day'))
      record.renewCount = Number(record.renewCount) + 1
      record.status = 'RENEWED'
      addLog(user, '借阅业务', `续借：${readerById(record.readerId)?.name || ''}《${bookById(record.bookId)?.title || ''}》`)
      save()
      return ok(enrichRecord(record), `续借成功，新应还日期：${record.dueDate.slice(0, 10)}`)
    }
  },
  {
    method: 'POST',
    pattern: /^\/borrow\/reserve$/,
    handler: () => ok(null, '预约申请已提交（演示）')
  },

  // ---------- 个人中心 ----------
  {
    method: 'GET',
    pattern: /^\/personal\/current$/,
    handler: ({ user }) => {
      if (!user?.readerId) return ok([])
      return ok(
        db.records
          .filter((record) => record.readerId === user.readerId && !record.returnDate)
          .map(enrichRecord)
      )
    }
  },
  {
    method: 'GET',
    pattern: /^\/personal\/history$/,
    handler: ({ params, user }) => {
      if (!user?.readerId) return ok({ records: [], total: 0, page: 1, size: 10 })
      const list = db.records
        .filter((record) => record.readerId === user.readerId && record.returnDate)
        .map(enrichRecord)
        .sort((a, b) => dayjs(b.returnDate).valueOf() - dayjs(a.returnDate).valueOf())
      return ok(paginate(list, params))
    }
  },
  {
    method: 'GET',
    pattern: /^\/personal\/reservations$/,
    handler: () => ok({ records: [], total: 0, page: 1, size: 10 })
  },

  // ---------- 统计报表 ----------
  {
    method: 'GET',
    pattern: /^\/report\/borrow-stats$/,
    handler: () => {
      const days = 14
      const dates = []
      const counts = []
      for (let i = days - 1; i >= 0; i -= 1) {
        const day = dayjs().subtract(i, 'day')
        dates.push(day.format('MM-DD'))
        counts.push(db.records.filter((record) => dayjs(record.borrowDate).isSame(day, 'day')).length)
      }
      return ok({ dates, counts })
    }
  },
  {
    method: 'GET',
    pattern: /^\/report\/hot-books$/,
    handler: () => {
      const counter = new Map()
      db.records.forEach((record) => {
        const book = bookById(record.bookId)
        if (!book) return
        counter.set(book.title, (counter.get(book.title) || 0) + 1)
      })
      const list = [...counter.entries()]
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10)
      return ok(list)
    }
  },
  {
    method: 'GET',
    pattern: /^\/report\/overdue$/,
    handler: () => {
      const list = db.records
        .filter((record) => !record.returnDate && dayjs().isAfter(dayjs(record.dueDate)))
        .map(enrichRecord)
      return ok(list)
    }
  },

  // ---------- 馆藏检索 ----------
  {
    method: 'GET',
    pattern: /^\/search$/,
    handler: ({ params }) => ok(paginate(filterBooks(params), params))
  },

  // ---------- 系统管理 ----------
  {
    method: 'GET',
    pattern: /^\/system\/logs$/,
    handler: ({ params }) => ok(paginate([...db.logs].sort((a, b) => b.id - a.id), params))
  },
  {
    method: 'GET',
    pattern: /^\/system\/users$/,
    handler: ({ params }) => {
      let list = db.users.map(userView)
      if (params.keyword) {
        const keyword = String(params.keyword).trim().toLowerCase()
        list = list.filter(
          (item) => item.username.toLowerCase().includes(keyword) || item.name.toLowerCase().includes(keyword)
        )
      }
      if (params.role) list = list.filter((item) => item.role === params.role)
      list.sort((a, b) => a.id - b.id)
      return ok(paginate(list, params))
    }
  },
  {
    method: 'POST',
    pattern: /^\/system\/users$/,
    handler: ({ body, user }) => {
      const username = String(body.username || '').trim()
      if (!username) return fail('登录名不能为空')
      if (db.users.some((item) => item.username === username)) return fail('该登录名已存在')
      const role = ['reader', 'admin', 'sysadmin'].includes(body.role) ? body.role : 'reader'
      const account = {
        id: nextId(db.users),
        username,
        password: String(body.password || '123456'),
        name: String(body.realName || body.name || username).trim(),
        role,
        readerId: body.readerId ? Number(body.readerId) : null,
        status: 1,
        createTime: nowStr(),
        lastLogin: null
      }
      db.users.push(account)
      addLog(user, '系统管理', `新增账号 ${username}（${role}）`)
      save()
      return ok(userView(account), '新增成功')
    }
  },
  {
    method: 'PUT',
    pattern: /^\/system\/users$/,
    handler: ({ body, user }) => {
      const account = db.users.find((item) => item.id === Number(body.id))
      if (!account) return fail('账号不存在')
      if (body.realName || body.name) account.name = String(body.realName || body.name).trim()
      if (body.role) account.role = body.role
      if (body.password) account.password = String(body.password)
      if (body.status !== undefined) account.status = Number(body.status) === 0 ? 0 : 1
      addLog(user, '系统管理', `修改账号 ${account.username}`)
      save()
      return ok(userView(account), '修改成功')
    }
  },
  {
    method: 'DELETE',
    pattern: /^\/system\/users\/(\d+)$/,
    handler: ({ match, user }) => {
      const id = Number(match[1])
      const account = db.users.find((item) => item.id === id)
      if (!account) return fail('账号不存在')
      if (id === 1 || id === 2) return fail('内置管理员账号不允许删除')
      if (user?.id === id) return fail('不能删除当前登录的账号')
      db.users = db.users.filter((item) => item.id !== id)
      addLog(user, '系统管理', `删除账号 ${account.username}`)
      save()
      return ok(null, '删除成功')
    }
  },
  {
    method: 'PUT',
    pattern: /^\/system\/users\/(\d+)\/status$/,
    handler: ({ match, body, user }) => {
      const account = db.users.find((item) => item.id === Number(match[1]))
      if (!account) return fail('账号不存在')
      account.status = Number(body.status) === 0 ? 0 : 1
      if (account.readerId) {
        const reader = readerById(account.readerId)
        if (reader) reader.status = account.status
      }
      addLog(user, '系统管理', `${account.status === 1 ? '启用' : '停用'}账号 ${account.username}`)
      save()
      return ok(userView(account), '状态更新成功')
    }
  },
  {
    method: 'PUT',
    pattern: /^\/system\/users\/(\d+)\/reset-password$/,
    handler: ({ match, user }) => {
      const account = db.users.find((item) => item.id === Number(match[1]))
      if (!account) return fail('账号不存在')
      account.password = '123456'
      addLog(user, '系统管理', `重置账号 ${account.username} 的密码`)
      save()
      return ok(null, '密码已重置为 123456')
    }
  },
  {
    method: 'POST',
    pattern: /^\/system\/backup$/,
    handler: ({ user }) => {
      addLog(user, '系统管理', '执行数据库备份（演示）')
      save()
      return ok(null, '备份成功（演示）')
    }
  }
]

// ==================================================================
// 6. 请求分发
// ==================================================================
function dispatch(config) {
  // 只有真正走到 Mock 适配器时才初始化演示数据，
  // 这样 VITE_USE_MOCK=false 时不会往 localStorage 写入演示数据。
  if (!db) db = loadDatabase()

  const method = String(config.method || 'get').toUpperCase()
  const path = normalizeUrl(config.url)
  const params = config.params || {}
  const body = parseBody(config.data)
  const user = currentUser(config)

  // 登录接口不需要 token
  if (method === 'POST' && path === '/auth/login') {
    return handleLogin(body)
  }

  // 其他接口统一鉴权
  if (!user) {
    return fail('登录状态已过期，请重新登录', 401)
  }

  for (const route of handlers) {
    if (route.method !== method) continue
    const match = path.match(route.pattern)
    if (match) return route.handler({ match, body, params, user, config })
  }

  return fail(`Mock 未实现的接口：${method} ${path}`, 404)
}

/**
 * axios 自定义适配器
 */
export function mockAdapter(config) {
  return new Promise((resolve) => {
    // 模拟一点网络延迟，方便看到 loading 效果
    setTimeout(() => {
      let payload
      try {
        payload = dispatch(config)
      } catch (error) {
        console.error('[mock] 处理异常:', error)
        payload = fail(`演示数据层异常：${error.message}`)
      }

      resolve({
        data: payload,
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
        request: {}
      })
    }, 120)
  })
}
