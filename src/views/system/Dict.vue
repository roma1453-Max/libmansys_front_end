<template>
  <div class="page-container">
    <PageHeader title="基础数据字典" :breadcrumbs="['系统管理', '基础数据']" />

    <el-row :gutter="20">
      <!-- 左侧：字典类型 -->
      <el-col :xs="24" :sm="6">
        <div class="mc-panel" style="padding: 15px;">
          <el-menu :default-active="activeType" class="dict-menu" @select="handleSelectType">
            <el-menu-item index="publisher">🏢 出版社</el-menu-item>
            <el-menu-item index="location">📍 馆藏位置</el-menu-item>
          </el-menu>
          <div class="dict-tip">
            图书分类请前往
            <router-link to="/book/category">图书管理 → 分类字典</router-link>
          </div>
        </div>
      </el-col>

      <!-- 右侧：字典数据维护 -->
      <el-col :xs="24" :sm="18">
        <div class="mc-panel" style="padding: 20px;">
          <div class="dict-header">
            <h3 class="dict-title">{{ activeTitle }}</h3>
            <McButton @click="handleAdd">+ 新增</McButton>
          </div>

          <el-table :data="currentList" border stripe style="width: 100%" empty-text="暂无数据">
            <el-table-column prop="name" label="名称" min-width="220" />
            <el-table-column prop="value" label="编码 / 排架号" width="200">
              <template #default="scope">{{ scope.row.value || '-' }}</template>
            </el-table-column>
            <el-table-column label="操作" width="180" align="center">
              <template #default="scope">
                <McButton size="small" style="padding: 4px 8px; font-size: 12px;" @click="handleEdit(scope.row)">
                  编辑
                </McButton>
                <McButton
                  type="danger"
                  size="small"
                  style="padding: 4px 8px; font-size: 12px; margin-left: 8px;"
                  @click="handleDelete(scope.row)"
                >
                  删除
                </McButton>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-col>
    </el-row>

    <!-- 新增 / 编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑' : '新增'" width="440px" class="mc-dialog">
      <el-form ref="formRef" :model="formData" :rules="rules" label-width="90px">
        <el-form-item label="名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入名称" maxlength="50" />
        </el-form-item>
        <el-form-item label="编码" prop="value">
          <el-input v-model="formData.value" placeholder="选填，如：MEP / A-1" maxlength="30" />
        </el-form-item>
      </el-form>
      <template #footer>
        <McButton @click="submitForm">保存</McButton>
        <McButton style="margin-left: 10px; background: #555; border-color: #333;" @click="dialogVisible = false">
          取消
        </McButton>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import PageHeader from '@/components/common/PageHeader.vue'
import McButton from '@/components/common/McButton.vue'

const STORAGE_KEY = 'libmansys_dict_demo_v1'

const defaultDict = {
  publisher: [
    { id: 1, name: '机械工业出版社', value: 'MEP' },
    { id: 2, name: '人民邮电出版社', value: 'PTP' },
    { id: 3, name: '清华大学出版社', value: 'THU' },
    { id: 4, name: '人民文学出版社', value: 'RW' },
    { id: 5, name: '高等教育出版社', value: 'HEP' }
  ],
  location: [
    { id: 1, name: 'A区-1排-1列', value: 'A-1-1' },
    { id: 2, name: 'A区-2排-1列', value: 'A-2-1' },
    { id: 3, name: 'B区-1排-1列', value: 'B-1-1' },
    { id: 4, name: 'C区-1排-1列', value: 'C-1-1' },
    { id: 5, name: 'E区-1排-1列', value: 'E-1-1' }
  ]
}

const loadDict = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch (error) {
    console.warn('读取字典演示数据失败', error)
  }
  return JSON.parse(JSON.stringify(defaultDict))
}

const dict = reactive(loadDict())
const activeType = ref('publisher')
const dialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref(null)
const formData = reactive({ id: null, name: '', value: '' })

const activeTitle = computed(() => (activeType.value === 'publisher' ? '出版社列表' : '馆藏位置列表'))
const currentList = computed(() => dict[activeType.value] || [])

const rules = {
  name: [{ required: true, message: '请输入名称', trigger: 'blur' }]
}

const persist = () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dict))
  } catch (error) {
    console.warn('保存字典演示数据失败', error)
  }
}

const handleSelectType = (index) => {
  activeType.value = index
}

const handleAdd = () => {
  isEdit.value = false
  Object.assign(formData, { id: null, name: '', value: '' })
  dialogVisible.value = true
}

const handleEdit = (row) => {
  isEdit.value = true
  Object.assign(formData, { id: row.id, name: row.name, value: row.value || '' })
  dialogVisible.value = true
}

const submitForm = async () => {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
  } catch (error) {
    return
  }

  const list = dict[activeType.value]
  const name = formData.name.trim()

  if (isEdit.value) {
    const target = list.find((item) => item.id === formData.id)
    if (target) {
      target.name = name
      target.value = formData.value.trim()
    }
    ElMessage.success('修改成功')
  } else {
    if (list.some((item) => item.name === name)) {
      ElMessage.warning('该名称已存在')
      return
    }
    const nextId = list.reduce((max, item) => Math.max(max, item.id), 0) + 1
    list.push({ id: nextId, name, value: formData.value.trim() })
    ElMessage.success('新增成功')
  }

  persist()
  dialogVisible.value = false
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(`确定删除「${row.name}」吗？`, '删除确认', {
      confirmButtonText: '确定删除',
      cancelButtonText: '取消',
      type: 'warning'
    })
    dict[activeType.value] = currentList.value.filter((item) => item.id !== row.id)
    persist()
    ElMessage.success('删除成功')
  } catch (error) {
    // 用户取消
  }
}
</script>

<style scoped>
.dict-menu {
  border-right: none;
  background: transparent;
}

:deep(.el-menu-item) {
  color: #ccc;
  height: 50px;
  border-bottom: 1px solid #2a2a2a;
}

:deep(.el-menu-item:hover),
:deep(.el-menu-item.is-active) {
  background: rgba(60, 176, 85, 0.1) !important;
  color: var(--mc-primary) !important;
  border-left: 4px solid var(--mc-primary);
}

.dict-tip {
  margin-top: 15px;
  padding: 10px;
  font-size: 12px;
  color: #777;
  line-height: 1.6;
  border-top: 1px dashed #333;
}

.dict-tip a {
  color: var(--mc-primary);
}

.dict-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.dict-title {
  color: #fff;
  font-size: 16px;
  margin: 0;
}

@media (max-width: 768px) {
  .dict-menu {
    margin-bottom: 15px;
  }
}
</style>
