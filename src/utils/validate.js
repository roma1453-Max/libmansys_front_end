// src/utils/validate.js

/**
 * 校验学号/工号 (假设为 8-12 位数字或字母)
 */
export function isStudentId(id) {
    return /^[A-Za-z0-9]{8,12}$/.test(id)
}

/**
 * 校验手机号码
 */
export function isPhone(phone) {
    return /^1[3-9]\d{9}$/.test(phone)
}

/**
 * 校验密码强度 (至少8位，包含字母和数字)
 */
export function isStrongPassword(password) {
    return /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/.test(password)
}