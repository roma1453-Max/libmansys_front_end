import request from '@/utils/request'

// 检索馆藏 (读者/管理员可用)
export function searchBooks(params) {
    return request({
        url: '/search',
        method: 'get',
        params // { keyword, type (书名/作者等), categoryId }
    })
}