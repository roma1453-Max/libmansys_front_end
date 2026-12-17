<template>
  <div class="page-container">
    <PageHeader title="账号管理" :breadcrumbs="['系统管理', '账号与角色']">
      <template #action>
        <McButton @click="handleAdd">+ 新增账号</McButton>
      </template>
    </PageHeader>

    <!-- 搜索区 -->
    <div class="mc-panel" style="padding: 15px 20px; margin-bottom: 20px;">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="登录名">
          <el-input v-model="searchForm.keyword" placeholder="请输入登录名" clearable @keyup.enter="handleSearch" />
        </el-form-item>
        <el-form-item label="角色">
          <el-select v-model="searchForm.role" placeholder="全部角色" clearable style="width: 170px">
            <el-option label="读者" value="reader" />
            <el-option label="图书馆管理员" value="admin" />
            <el-option label="系统管理员" value="sysadmin" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <McButton @click="handleSearch">查询</McButton>
        </el-form-item>
      </el-form>
    </div>

    <!-- 表格区 -->
    <div class="mc-panel" style="padding: 20px;">
      <el-table :data="tableData" v-loading="loading" border style="width: 100%">
        <el-table-column prop="username" label="登录名" width="150" />
        <el-table-column prop="realName" label="真实姓名" width="120" />
        <el-table-column label="角色" width="150">
          <template #default="scope">
            <el-tag :type="getRoleTagType(scope.row.role)" effect="dark">
              {{ getRoleName(scope.row.role) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180">
          <template #default="scope">{{ formatDateTime(scope.row.createTime) }}</template>
        </el-table-column>
        <el-table-column label="状态" width="100" align="center">
          <template #default="scope">
            <el-switch
                v-model="scope.row.status"
                :active-value="1"
                :inactive-value="0"
                @change="handleStatusChange(scope.row)"
                style="--el-switch-on-color: var(--mc-primary);"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right" align="center">
          <template #default="scope">
            <McButton size="small" style="padding: 6px 10px; font-size: 12px;" @click="handleEdit(scope.row)">编辑</McButton>
            <McButton size="small" style="padding: 6px 10px; font-size: 12px; margin-left: 8px; background: #ffaa00; border-color: #b37700;" @click="handleResetPwd(scope.row)">重置密码</McButton>
            <McButton type="danger" size="small" style="padding: 6px 10px; font-size: 12px; margin-left: 8px;" @click="handleDelete(scope.row)">删除</McButton>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
            v-model:current-page="pageInfo.page"
            v-model:page-size="pageInfo.size"
            :total="pageInfo.total"
            layout="total, prev, pager, next"
            @current-change="fetchData"
        />
      </div>
    </div>

    <!-- 新增/编辑弹窗 (可自行抽取为组件) -->
    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑账号' : '新增账号'" width="500px" class="mc-dialog" @close="resetForm">
      <el-form ref="formRef" :model="formData" :rules="rules" label-width="100px">
        <el-form-item label="登录名" prop="username">
          <el-input v-model="formData.username" :disabled="isEdit" placeholder="请输入登录名" />
        </el-form-item>
        <el-form-item label="真实姓名" prop="realName">
          <el-input v-model="formData.realName" placeholder="请输入真实姓名" />
        </el-form-item>
        <el-form-item label="角色" prop="role">
          <el-select v-model="formData.role" placeholder="请选择角色" style="width: 100%">
            <el-option label="读者" value="reader" />
            <el-option label="图书馆管理员" value="admin" />
            <el-option label="系统管理员" value="sysadmin" />
          </el-select>
        </el-form-item>
        <el-form-item label="密码" prop="password" v-if="!isEdit">
          <el-input v-model="formData.password" type="password" placeholder="请输入初始密码" show-password />
        </el-form-item>
      </el-form>
      <template #footer>
        <McButton @click="submitForm" :loading="submitLoading">保存</McButton>
        <McButton style="margin-left: 10px; background: #555; border-color: #333;" @click="dialogVisible = false">取消</McButton>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import PageHeader from '@/components/common/PageHeader.vue'
import McButton from '@/components/common/McButton.vue'
import { formatDateTime } from '@/utils/format'
// 假设 api/system.js 已经写好了对应接口
import { getUserAccounts, saveUserAccount, updateUserAccount, deleteUserAccount, updateUserAccountStatus, resetUserPassword } from '@/api/system'

const loading = ref(false)
const tableData = ref([])
const searchForm = reactive({ keyword: '', role: '' })
const pageInfo = reactive({ page: 1, size: 10, total: 0 })

// 弹窗控制
const dialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref(null)
const submitLoading = ref(false)
const formData = reactive({ id: null, username: '', realName: '', role: 'reader', password: '' })

const rules = {
  username: [{ required: true, message: '请输入登录名', trigger: 'blur' }],
  realName: [{ required: true, message: '请输入真实姓名', trigger: 'blur' }],
  role: [{ required: true, message: '请选择角色', trigger: 'change' }],
  password: [{ required: true, message: '请输入初始密码', trigger: 'blur' }, { min: 6, message: '密码至少6位', trigger: 'blur' }]
}

// 字典映射
const roleMap = {
  reader: { name: '读者', type: 'success' },
  admin: { name: '图书馆管理员', type: 'warning' },
  sysadmin: { name: '系统管理员', type: 'danger' }
}
const getRoleName = (role) => roleMap[role]?.name || '未知'
const getRoleTagType = (role) => roleMap[role]?.type || 'info'

// 获取数据
const fetchData = async () => {
  loading.value = true
  try {
    const res = await getUserAccounts({ ...searchForm, page: pageInfo.page, size: pageInfo.size })
    tableData.value = res?.records || res?.list || []
    pageInfo.total = res?.total || 0
  } catch (error) { console.error(error) } finally { loading.value = false }
}

// 搜索
const handleSearch = () => { pageInfo.page = 1; fetchData() }

// 状态切换
const handleStatusChange = async (row) => {
  try {
    await updateUserAccountStatus(row.id, row.status)
    ElMessage.success('状态更新成功')
  } catch (error) {
    row.status = row.status === 1 ? 0 : 1 // 回滚
  }
}

// 重置密码
const handleResetPwd = (row) => {
  ElMessageBox.confirm(`确定重置账号【${row.username}】的密码为 123456 吗？`, '提示', { type: 'warning' })
    .then(async () => {
      await resetUserPassword(row.id)
      ElMessage.success('重置成功，新密码为：123456')
    })
    .catch(() => {})
}

// 新增/编辑/删除
const handleAdd = () => {
  isEdit.value = false
  resetForm()
  dialogVisible.value = true
}
const handleEdit = (row) => {
  isEdit.value = true
  Object.assign(formData, {
    id: row.id,
    username: row.username,
    realName: row.realName || row.name || '',
    role: row.role || 'reader',
    password: ''
  })
  dialogVisible.value = true
}

const resetForm = () => {
  if (formRef.value) formRef.value.resetFields()
  Object.assign(formData, { id: null, username: '', realName: '', role: 'reader', password: '' })
}

const submitForm = async () => {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
  } catch (error) {
    return
  }
  submitLoading.value = true
  try {
    if (isEdit.value) {
      await updateUserAccount({
        id: formData.id,
        realName: formData.realName,
        role: formData.role,
        password: formData.password || undefined
      })
    } else {
      await saveUserAccount({ ...formData })
    }
    ElMessage.success('保存成功')
    dialogVisible.value = false
    fetchData()
  } catch (error) {
    // 错误提示由 axios 拦截器统一处理
  } finally {
    submitLoading.value = false
  }
}

const handleDelete = (row) => {
  ElMessageBox.confirm(`确定删除账号【${row.username}】吗？`, '警告', { type: 'warning' })
    .then(async () => {
      await deleteUserAccount(row.id)
      ElMessage.success('删除成功')
      fetchData()
    })
    .catch(() => {})
}

onMounted(() => fetchData())
</script>

<style scoped>
.pagination-container { margin-top: 20px; display: flex; justify-content: flex-end; }
/* 复用之前的暗色表单样式 */
:deep(.el-form-item__label) { color: #ccc; }
:deep(.el-input__wrapper), :deep(.el-select .el-input__wrapper) { background-color: #111; border: 2px solid #555; border-radius: 0; box-shadow: none; }
:deep(.el-input__inner) { color: #fff; }
:deep(.el-dialog) { background-color: var(--mc-bg-dark); border: 3px solid #555; border-radius: 0; }
:deep(.el-dialog__title) { color: #fff; font-family: var(--font-pixel); }
</style>