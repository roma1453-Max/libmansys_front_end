<template>
  <div class="page-container">
    <PageHeader title="分类字典" :breadcrumbs="['图书管理', '分类字典']">
      <template #action>
        <McButton @click="handleAdd">+ 新增分类</McButton>
      </template>
    </PageHeader>

    <div class="mc-panel" style="padding: 20px;">
      <el-table :data="categoryList" v-loading="loading" border stripe style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" align="center" />
        <el-table-column prop="name" label="分类名称" min-width="180" />
        <el-table-column prop="code" label="排架号 / 编码" width="180">
          <template #default="scope">{{ scope.row.code || '-' }}</template>
        </el-table-column>
        <el-table-column prop="bookCount" label="图书数量" width="120" align="center" />
        <el-table-column label="操作" width="200" fixed="right" align="center">
          <template #default="scope">
            <McButton size="small" style="padding: 6px 10px; font-size: 12px;" @click="handleEdit(scope.row)">
              编辑
            </McButton>
            <McButton
              type="danger"
              size="small"
              style="padding: 6px 10px; font-size: 12px; margin-left: 8px;"
              @click="handleDelete(scope.row)"
            >
              删除
            </McButton>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 新增 / 编辑弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑分类' : '新增分类'"
      width="460px"
      class="mc-dialog"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="formData" :rules="rules" label-width="100px">
        <el-form-item label="分类名称" prop="name">
          <el-input v-model="formData.name" placeholder="如：计算机科学" maxlength="30" />
        </el-form-item>
        <el-form-item label="排架号" prop="code">
          <el-input v-model="formData.code" placeholder="如：TP（可留空）" maxlength="20" />
        </el-form-item>
      </el-form>
      <template #footer>
        <McButton :loading="submitLoading" @click="submitForm">保存</McButton>
        <McButton style="margin-left: 10px; background: #555; border-color: #333;" @click="dialogVisible = false">
          取消
        </McButton>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import PageHeader from '@/components/common/PageHeader.vue'
import McButton from '@/components/common/McButton.vue'
import { addCategory, deleteCategory, getCategoryList, updateCategory } from '@/api/book'

const loading = ref(false)
const categoryList = ref([])
const dialogVisible = ref(false)
const submitLoading = ref(false)
const isEdit = ref(false)
const formRef = ref(null)

const formData = reactive({ id: null, name: '', code: '' })

const rules = {
  name: [{ required: true, message: '请输入分类名称', trigger: 'blur' }]
}

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getCategoryList()
    categoryList.value = Array.isArray(res) ? res : res?.records || []
  } catch (error) {
    console.error('获取分类列表失败', error)
  } finally {
    loading.value = false
  }
}

const resetForm = () => {
  formRef.value?.resetFields()
  Object.assign(formData, { id: null, name: '', code: '' })
}

const handleAdd = () => {
  isEdit.value = false
  resetForm()
  dialogVisible.value = true
}

const handleEdit = (row) => {
  isEdit.value = true
  Object.assign(formData, { id: row.id, name: row.name, code: row.code || '' })
  dialogVisible.value = true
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
      await updateCategory({ ...formData })
      ElMessage.success('分类修改成功')
    } else {
      await addCategory({ ...formData })
      ElMessage.success('分类新增成功')
    }
    dialogVisible.value = false
    fetchData()
  } catch (error) {
    // 错误提示由 axios 拦截器统一处理
  } finally {
    submitLoading.value = false
  }
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(
      `确定删除分类「${row.name}」吗？分类下若仍有图书将无法删除。`,
      '删除确认',
      { confirmButtonText: '确定删除', cancelButtonText: '取消', type: 'warning' }
    )
    await deleteCategory(row.id)
    ElMessage.success('删除成功')
    fetchData()
  } catch (error) {
    // 取消或接口报错
  }
}

onMounted(fetchData)
</script>
