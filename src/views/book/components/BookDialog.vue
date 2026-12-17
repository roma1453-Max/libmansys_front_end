<template>
  <el-dialog
      v-model="visible"
      :title="isEdit ? '编辑图书信息' : '新增图书入库'"
      width="600px"
      @close="resetForm"
      class="mc-dialog"
      destroy-on-close
  >
    <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="100px"
    >
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="ISBN" prop="isbn">
            <el-input v-model="formData.isbn" placeholder="请输入ISBN" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="书名" prop="title">
            <el-input v-model="formData.title" placeholder="请输入书名" />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="作者" prop="author">
            <el-input v-model="formData.author" placeholder="请输入作者" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="出版社" prop="publisher">
            <el-input v-model="formData.publisher" placeholder="请输入出版社" />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="分类" prop="categoryId">
            <el-select v-model="formData.categoryId" placeholder="请选择分类" style="width: 100%">
              <el-option
                  v-for="item in categoryList"
                  :key="item.id"
                  :label="item.name"
                  :value="item.id"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="馆藏位置" prop="location">
            <el-input v-model="formData.location" placeholder="如: A区-3排-2列" />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="总藏量" prop="totalCount">
            <el-input-number v-model="formData.totalCount" :min="1" style="width: 100%" />
          </el-form-item>
        </el-col>
        <!-- 可借数量在入库时等于总藏量，之后由系统在借还时自动维护，所以新增时不需手动填 -->
      </el-row>
    </el-form>

    <template #footer>
      <span class="dialog-footer">
        <McButton @click="submitForm" :loading="submitLoading">保存</McButton>
        <McButton style="margin-left: 10px; background: #555; border-color: #333;" @click="visible = false">取消</McButton>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import McButton from '@/components/common/McButton.vue'
import { addBook, updateBook } from '@/api/book'

// ===== Props & Emits =====
const props = defineProps({
  modelValue: Boolean,
  editData: Object,
  categoryList: {
    type: Array,
    default: () => []
  }
})
const emit = defineEmits(['update:modelValue', 'success'])

// 双向绑定弹窗显隐
const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

const isEdit = computed(() => !!props.editData?.id)

// ===== 表单数据与校验 =====
const formRef = ref(null)
const submitLoading = ref(false)
const formData = reactive({
  id: null,
  isbn: '',
  title: '',
  author: '',
  publisher: '',
  categoryId: null,
  location: '',
  totalCount: 1
})

const rules = {
  isbn: [{ required: true, message: '请输入ISBN', trigger: 'blur' }],
  title: [{ required: true, message: '请输入书名', trigger: 'blur' }],
  author: [{ required: true, message: '请输入作者', trigger: 'blur' }],
  categoryId: [{ required: true, message: '请选择分类', trigger: 'change' }],
  totalCount: [{ required: true, message: '请输入总藏量', trigger: 'blur' }]
}

// 监听 editData 变化，回显表单
watch(() => props.editData, (val) => {
  if (val) {
    Object.assign(formData, val)
  } else {
    resetForm()
  }
})

// 重置表单
const resetForm = () => {
  if (formRef.value) formRef.value.resetFields()
  Object.assign(formData, {
    id: null, isbn: '', title: '', author: '', publisher: '', categoryId: null, location: '', totalCount: 1
  })
}

// 提交表单
const submitForm = async () => {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitLoading.value = true
      try {
        // 只提交后端需要的字段，避免把 availableCount / categoryName 等展示字段回传
        const payload = {
          id: formData.id,
          isbn: formData.isbn,
          title: formData.title,
          author: formData.author,
          publisher: formData.publisher,
          categoryId: formData.categoryId,
          location: formData.location,
          totalCount: formData.totalCount
        }
        if (isEdit.value) {
          await updateBook(payload)
          ElMessage.success('修改成功')
        } else {
          await addBook(payload)
          ElMessage.success('入库成功')
        }
        visible.value = false
        emit('success') // 通知父组件刷新表格
      } catch (error) {
        console.error(error)
      } finally {
        submitLoading.value = false
      }
    }
  })
}
</script>

<style scoped>
/* 弹窗全局样式调整，适配深色主题 */
:deep(.el-dialog) {
  background-color: var(--mc-bg-dark);
  border: 3px solid #555;
  border-radius: 0;
  box-shadow: 8px 8px 0 rgba(0,0,0,0.5);
}
:deep(.el-dialog__title) {
  color: #fff;
  font-family: var(--font-pixel);
}
:deep(.el-form-item__label) {
  color: #ccc;
}
:deep(.el-input__wrapper),
:deep(.el-select .el-input__wrapper) {
  background-color: #111;
  border: 2px solid #555;
  border-radius: 0;
  box-shadow: none;
}
:deep(.el-input__wrapper.is-focus) {
  border-color: var(--mc-primary);
}
:deep(.el-input__inner) {
  color: #fff;
}
:deep(.el-input-number) {
  width: 100%;
}
:deep(.el-input-number__decrease),
:deep(.el-input-number__increase) {
  background-color: #333;
  color: #fff;
  border-color: #555;
}
</style>