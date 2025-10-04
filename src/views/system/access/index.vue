<template>
  <div class="app-container">
    <div class="search-container">
      <el-form ref="queryFormRef" :model="queryParams" :inline="true">
        <el-form-item label="实际表名" prop="name">
          <el-input
            v-model="queryParams.name"
            placeholder="实际表名"
            clearable
            @keyup.enter="handleQuery()"
          />
        </el-form-item>
        <el-form-item label="表别名" prop="alias">
          <el-input
            v-model="queryParams.alias"
            placeholder="表别名"
            clearable
            @keyup.enter="handleQuery()"
          />
        </el-form-item>
        <el-form-item class="search-buttons">
          <el-button type="primary" icon="search" @click="handleQuery">搜索</el-button>
          <el-button icon="refresh" @click="handleResetQuery">重置</el-button>
        </el-form-item>
      </el-form>
    </div>
    <el-card shadow="never">
      <div class="mb-10px">
        <el-button
          v-hasPerm="['system:access:add']"
          type="success"
          icon="plus"
          @click="handleOpenDialog()"
        >
          新增
        </el-button>
        <el-button
          v-hasPerm="['system:access:delete']"
          type="danger"
          :disabled="removeIds.length === 0"
          icon="delete"
          @click="handleDelete()"
        >
          删除
        </el-button>
      </div>

      <el-table
        ref="dataTableRef"
        v-loading="loading"
        :data="pageData"
        highlight-current-row
        border
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column key="id" label="" prop="id" min-width="150" align="center" />
        <el-table-column label="调试" width="150" align="center">
          <template #default="scope">
            <DictLabel v-model="scope.row.debug" code="apijson_debbug" />
          </template>
        </el-table-column>
        <el-table-column
          key="schema"
          label="数据库名/模式"
          prop="schema"
          min-width="150"
          align="center"
        />
        <el-table-column key="name" label="实际表名" prop="name" min-width="150" align="center" />
        <el-table-column key="alias" label="表别名" prop="alias" min-width="150" align="center" />
        <el-table-column
          key="get"
          label="允许 get 的角色列表"
          prop="get"
          min-width="150"
          align="center"
        />
        <el-table-column
          key="head"
          label="允许 head 的角色列表"
          prop="head"
          min-width="150"
          align="center"
        />
        <el-table-column
          key="gets"
          label="允许 gets 的角色列表"
          prop="gets"
          min-width="150"
          align="center"
        />
        <el-table-column
          key="heads"
          label="允许 heads 的角色列表"
          prop="heads"
          min-width="150"
          align="center"
        />
        <el-table-column
          key="post"
          label="允许 post 的角色列表"
          prop="post"
          min-width="150"
          align="center"
        />
        <el-table-column
          key="put"
          label="允许 put 的角色列表"
          prop="put"
          min-width="150"
          align="center"
        />
        <el-table-column
          key="delete"
          label="允许 delete 的角色列表"
          prop="delete"
          min-width="150"
          align="center"
        />
        <el-table-column key="date" label="创建时间" prop="date" min-width="150" align="center" />
        <el-table-column key="detail" label="" prop="detail" min-width="150" align="center" />
        <el-table-column fixed="right" label="操作" width="220">
          <template #default="scope">
            <el-button
              v-hasPerm="['system:access:edit']"
              type="primary"
              size="small"
              link
              icon="edit"
              @click="handleOpenDialog(scope.row.id)"
            >
              编辑
            </el-button>
            <el-button
              v-hasPerm="['system:access:delete']"
              type="danger"
              size="small"
              link
              icon="delete"
              @click="handleDelete(scope.row.id)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <pagination
        v-if="total > 0"
        v-model:total="total"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        @pagination="handlePagerQuery()"
      />
    </el-card>

    <!-- apijson权限配置表单弹窗 -->
    <el-dialog
      v-model="dialog.visible"
      :title="dialog.title"
      width="500px"
      @close="handleCloseDialog"
    >
      <el-form ref="dataFormRef" :model="formData" :rules="rules" label-width="100px">
        <el-form-item label="调试" prop="debug">
          <Dict v-model="formData.debug" code="apijson_debbug" />
        </el-form-item>

        <el-form-item label="数据库名/模式" prop="schema">
          <el-input v-model="formData.schema" placeholder="数据库名/模式" />
        </el-form-item>

        <el-form-item label="实际表名" prop="name">
          <el-input v-model="formData.name" placeholder="实际表名" />
        </el-form-item>

        <el-form-item label="表别名" prop="alias">
          <el-input v-model="formData.alias" placeholder="表别名" />
        </el-form-item>

        <el-form-item label="允许 get 的角色列表" prop="get">
          <el-input v-model="formData.get" placeholder="允许 get 的角色列表" />
        </el-form-item>

        <el-form-item label="允许 head 的角色列表" prop="head">
          <el-input v-model="formData.head" placeholder="允许 head 的角色列表" />
        </el-form-item>

        <el-form-item label="允许 gets 的角色列表" prop="gets">
          <el-input v-model="formData.gets" placeholder="允许 gets 的角色列表" />
        </el-form-item>

        <el-form-item label="允许 heads 的角色列表" prop="heads">
          <el-input v-model="formData.heads" placeholder="允许 heads 的角色列表" />
        </el-form-item>

        <el-form-item label="允许 post 的角色列表" prop="post">
          <el-input v-model="formData.post" placeholder="允许 post 的角色列表" />
        </el-form-item>

        <el-form-item label="允许 put 的角色列表" prop="put">
          <el-input v-model="formData.put" placeholder="允许 put 的角色列表" />
        </el-form-item>

        <el-form-item label="允许 delete 的角色列表" prop="delete">
          <el-input v-model="formData.delete" placeholder="允许 delete 的角色列表" />
        </el-form-item>

        <el-form-item label="创建时间" prop="date">
          <el-date-picker
            v-model="formData.date"
            class="!w-[240px]"
            type="date"
            placeholder="创建时间"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>

        <el-form-item label="" prop="detail">
          <el-input v-model="formData.detail" placeholder="" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="handleSubmit()">确定</el-button>
          <el-button @click="handleCloseDialog()">取消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
defineOptions({
  name: "Access",
  inheritAttrs: false,
});

import AccessAPI, {
  AccessPageVO,
  AccessForm,
  AccessPageQuery,
} from "@/apijson/system/access-apijson";
// import AccessAPI, { AccessPageVO, AccessForm, AccessPageQuery } from "@/api/system/access-api";

const queryFormRef = ref();
const dataFormRef = ref();

const loading = ref(false);
const removeIds = ref<number[]>([]);
const total = ref(0);

const queryParams = reactive<AccessPageQuery>({
  pageNum: 1,
  pageSize: 10,
});

// apijson权限配置表格数据
const pageData = ref<AccessPageVO[]>([]);

// 弹窗
const dialog = reactive({
  title: "",
  visible: false,
});

// apijson权限配置表单数据
const formData = reactive<AccessForm>({});

// apijson权限配置表单校验规则
const rules = reactive({
  debug: [{ required: true, message: "请输入调试", trigger: "blur" }],
  name: [{ required: true, message: "请输入实际表名", trigger: "blur" }],
  get: [{ required: true, message: "请输入允许 get 的角色列表", trigger: "blur" }],
  head: [{ required: true, message: "请输入允许 head 的角色列表", trigger: "blur" }],
  gets: [{ required: true, message: "请输入允许 gets 的角色列表", trigger: "blur" }],
  heads: [{ required: true, message: "请输入允许 heads 的角色列表", trigger: "blur" }],
  post: [{ required: true, message: "请输入允许 post 的角色列表", trigger: "blur" }],
  put: [{ required: true, message: "请输入允许 put 的角色列表", trigger: "blur" }],
  delete: [{ required: true, message: "请输入允许 delete 的角色列表", trigger: "blur" }],
  date: [{ required: true, message: "请输入创建时间", trigger: "blur" }],
});

/** 查询apijson权限配置 */
function handlePagerQuery() {
  loading.value = true;
  AccessAPI.getPage(queryParams)
    .then((data) => {
      pageData.value = data.list;
      total.value = data.total;
    })
    .finally(() => {
      loading.value = false;
    });
}

function handleQuery() {
  queryParams.pageNum = 1;
  handlePagerQuery();
}

/** 重置apijson权限配置查询 */
function handleResetQuery() {
  queryFormRef.value!.resetFields();
  queryParams.pageNum = 1;
  handleQuery();
}

/** 行复选框选中记录选中ID集合 */
function handleSelectionChange(selection: any) {
  removeIds.value = selection.map((item: any) => item.id);
}

/** 打开apijson权限配置弹窗 */
function handleOpenDialog(id?: number) {
  dialog.visible = true;
  if (id) {
    dialog.title = "修改apijson权限配置";
    AccessAPI.getFormData(id).then((data) => {
      if (data.list.length > 0) {
        Object.assign(formData, data.list[0]);
      }
    });
  } else {
    dialog.title = "新增apijson权限配置";
  }
}

/** 提交apijson权限配置表单 */
function handleSubmit() {
  dataFormRef.value.validate((valid: any) => {
    if (valid) {
      loading.value = true;
      const id = formData.id;
      if (id) {
        AccessAPI.update(id, formData)
          .then(() => {
            ElMessage.success("修改成功");
            handleCloseDialog();
            handleResetQuery();
          })
          .finally(() => (loading.value = false));
      } else {
        AccessAPI.create(formData)
          .then(() => {
            ElMessage.success("新增成功");
            handleCloseDialog();
            handleResetQuery();
          })
          .finally(() => (loading.value = false));
      }
    }
  });
}

/** 关闭apijson权限配置弹窗 */
function handleCloseDialog() {
  dialog.visible = false;
  dataFormRef.value.resetFields();
  dataFormRef.value.clearValidate();
  formData.id = undefined;
}

/** 删除apijson权限配置 */
function handleDelete(id?: number) {
  const ids = [id || removeIds.value].join(",");
  if (!ids) {
    ElMessage.warning("请勾选删除项");
    return;
  }

  ElMessageBox.confirm("确认删除已选中的数据项?", "警告", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  }).then(
    () => {
      loading.value = true;
      AccessAPI.deleteByIds(ids)
        .then(() => {
          ElMessage.success("删除成功");
          handleResetQuery();
        })
        .finally(() => (loading.value = false));
    },
    () => {
      ElMessage.info("已取消删除");
    }
  );
}

onMounted(() => {
  handleQuery();
});
</script>
