// src/utils/format.js
import dayjs from 'dayjs'

/**
 * 格式化日期时间
 * @param {string|Date} date - 日期
 * @param {string} format - 格式 (默认 YYYY-MM-DD HH:mm:ss)
 */
export function formatDateTime(date, format = 'YYYY-MM-DD HH:mm:ss') {
    if (!date) return '-'
    return dayjs(date).format(format)
}

/**
 * 计算逾期天数
 * @param {string|Date} dueDate - 应还日期
 * @returns {number} 逾期天数 (如果大于0表示逾期，小于等于0表示未逾期)
 */
export function calculateOverdueDays(dueDate) {
    if (!dueDate) return 0
    // 使用 dayjs 比较当前时间与应还日期
    const now = dayjs()
    const due = dayjs(dueDate)
    // 如果当前时间晚于应还日期，计算差值
    if (now.isAfter(due)) {
        return now.diff(due, 'day')
    }
    return 0
}