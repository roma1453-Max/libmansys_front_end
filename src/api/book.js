import request from '@/utils/request'

// ===== 图书 =====

// 分页条件查询图书列表
export function getBookList(params) {
  return request({
    url: '/book/list',
    method: 'get',
    params
  })
}

// 新增图书
export function addBook(data) {
  return request({
    url: '/book',
    method: 'post',
    data
  })
}

// 修改图书信息
export function updateBook(data) {
  return request({
    url: '/book',
    method: 'put',
    data
  })
}

// 删除 / 下架图书
export function deleteBook(id) {
  return request({
    url: `/book/${id}`,
    method: 'delete'
  })
}

// ===== 图书分类 =====

// 获取所有图书分类（下拉框、分类字典共用）
export function getCategoryList() {
  return request({
    url: '/book/category/list',
    method: 'get'
  })
}

// 新增分类
export function addCategory(data) {
  return request({
    url: '/book/category',
    method: 'post',
    data
  })
}

// 修改分类
export function updateCategory(data) {
  return request({
    url: '/book/category',
    method: 'put',
    data
  })
}

// 删除分类
export function deleteCategory(id) {
  return request({
    url: `/book/category/${id}`,
    method: 'delete'
  })
}
