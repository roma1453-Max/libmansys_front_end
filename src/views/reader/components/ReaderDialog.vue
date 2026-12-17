<template>
  <el-dialog
      v-model="visible"
      :title="isEdit ? '编辑读者信息' : '新增读者'"
      width="500px"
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
      <el-form-item label="学号/工号" prop="studentId">
        <el-input v-model="formData.studentId" placeholder="请输入学号或工号" :disabled="isEdit" />
        <!-- 编辑时学号不允许修改 -->
      </el-form-item>

      <el-form-item label="姓名" prop="name">
        <el-input v-model="formData.name" placeholder="请输入真实姓名" />
      </el-form-item>

      <el-form-item label="联系电话" prop="phone">
        <el-input v-model="formData.phone" placeholder="请输入手机号码" maxlength="11" />
      </el-form-item>

      <el-form-item label="借阅证状态" prop="status" v-if="isEdit">
        <el-radio-group v-model="formData.status">
          <el-radio :value="1">启用</el-radio>
          <el-radio :value="0">停用</el-radio>
        </el-radio-group>
      </el-form-item>

      <!-- 提示信息 -->
      <div v-if="!isEdit" class="tip-text">
        <span style="color: #ffaa00;">* 提示：</span>新增读者后，系统将自动生成登录账号，初始密码为：123456
      </div>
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
import { addReader, updateReader } from '@/api/reader'

const props = defineProps({
  modelValue: Boolean,
  editData: Object
})
const emit = defineEmits(['update:modelValue', 'success'])

// 双向绑定弹窗显隐
const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

const isEdit = computed(() => !!props.editData?.id)

// ===== 表单数据 =====
const formRef = ref(null)
const submitLoading = ref(false)
const formData = reactive({
  id: null,
  studentId: '',
  name: '',
  phone: '',
  status: 1 // 默认启用
})

// ===== 表单校验规则 =====
const rules = {
  studentId: [
    { required: true, message: '请输入学号或工号', trigger: 'blur' },
    { min: 4, max: 20, message: '长度在 4 到 20 个字符', trigger: 'blur' }
  ],
  name: [
    { required: true, message: '请输入姓名', trigger: 'blur' }
  ],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    // 简单的手机号正则
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ]
}

// 监听回显
watch(() => props.editData, (val) => {
  if (val) {
    Object.assign(formData, val)
  } else {
    resetForm()
  }
})

const resetForm = () => {
  if (formRef.value) formRef.value.resetFields()
  Object.assign(formData, {
    id: null, studentId: '', name: '', phone: '', status: 1
  })
}

const submitForm = async () => {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitLoading.value = true
      try {
        const payload = {
          id: formData.id,
          studentId: formData.studentId,
          name: formData.name,
          phone: formData.phone,
          status: formData.status
        }
        if (isEdit.value) {
          await updateReader(payload)
          ElMessage.success('修改成功')
        } else {
          await addReader(payload)
          ElMessage.success('新增成功')
        }
        visible.value = false
        emit('success')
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
/* 复用之前的暗色弹窗样式 */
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
:deep(.el-input__wrapper) {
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
.tip-text {
  font-size: 12px;
  color: #888;
  margin-top: 10px;
  line-height: 1.5;
}
</style>