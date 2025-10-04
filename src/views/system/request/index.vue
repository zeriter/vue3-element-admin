<template>
  <div class="app-container">
    <div class="search-container">
      <el-form ref="queryFormRef" :model="queryParams" :inline="true">
        <el-form-item label="唯一标识" prop="id">
          <el-input
            v-model="queryParams.id"
            placeholder="唯一标识"
            clearable
            @keyup.enter="handleQuery()"
          />
        </el-form-item>
        <el-form-item label="调试" prop="debug">
          <Dict v-model="queryParams.debug" code="apijson_debbug" />
        </el-form-item>
        <el-form-item label="请求方式" prop="method">
          <Dict v-model="queryParams.method" code="apijson_method" />
        </el-form-item>
        <el-form-item label="标签" prop="tag">
          <el-input
            v-model="queryParams.tag"
            placeholder="标签"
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
          v-hasPerm="['system:request:add']"
          type="success"
          icon="plus"
          @click="handleOpenDialog()"
        >
          新增
        </el-button>
        <el-button
          v-hasPerm="['system:request:delete']"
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
        <el-table-column key="id" label="唯一标识" prop="id" min-width="150" align="center" />
        <el-table-column label="调试" width="150" align="center">
          <template #default="scope">
            <DictLabel v-model="scope.row.debug" code="apijson_debbug" />
          </template>
        </el-table-column>
        <el-table-column label="版本" prop="version" width="150" align="center"></el-table-column>
        <el-table-column label="请求方式" width="150" align="center">
          <template #default="scope">
            <DictLabel v-model="scope.row.method" code="apijson_method" />
          </template>
        </el-table-column>
        <el-table-column key="tag" label="标签" prop="tag" min-width="150" align="center" />
        <el-table-column
          key="structure"
          label="校验结构JSON"
          prop="structure"
          min-width="250"
          align="center"
        >
          <template #default="scope">
            {{ JSON.stringify(scope.row.structure) }}
          </template>
        </el-table-column>
        <el-table-column
          key="detail"
          label="详细说明"
          prop="detail"
          min-width="150"
          align="center"
        />
        <el-table-column key="date" label="创建日期" prop="date" min-width="150" align="center" />
        <el-table-column fixed="right" label="操作" width="220">
          <template #default="scope">
            <el-button
              v-hasPerm="['system:request:edit']"
              type="primary"
              size="small"
              link
              icon="edit"
              @click="handleOpenDialog(scope.row.id)"
            >
              编辑
            </el-button>
            <el-button
              v-hasPerm="['system:request:delete']"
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

    <!-- apijson校验配置表单弹窗 -->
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

        <el-form-item label="版本" prop="version">
          <el-input v-model="formData.version" placeholder="版本" />
        </el-form-item>

        <el-form-item label="请求方式" prop="method">
          <Dict v-model="formData.method" code="apijson_method" />
        </el-form-item>

        <el-form-item label="标签" prop="tag">
          <el-input v-model="formData.tag" placeholder="标签" />
        </el-form-item>

        <el-form-item label="校验结构JSON" prop="structure">
          <el-input v-model="jsonStructure" type="textarea" placeholder="校验结构JSON" />
        </el-form-item>

        <el-form-item label="详细说明" prop="detail">
          <el-input v-model="formData.detail" type="textarea" placeholder="详细说明" />
        </el-form-item>

        <el-form-item label="创建日期" prop="date">
          <el-date-picker
            v-model="formData.date"
            class="!w-[240px]"
            type="date"
            placeholder="创建日期"
            value-format="YYYY-MM-DD"
          />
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
  name: "Request",
  inheritAttrs: false,
});

import RequestAPI, {
  RequestPageVO,
  RequestForm,
  RequestPageQuery,
} from "@/apijson/system/request-apijson";
// import RequestAPI, { RequestPageVO, RequestForm, RequestPageQuery } from "@/api/system/request-api";

const queryFormRef = ref();
const dataFormRef = ref();

const loading = ref(false);
const removeIds = ref<number[]>([]);
const total = ref(0);

const queryParams = reactive<RequestPageQuery>({
  pageNum: 1,
  pageSize: 10,
});

// apijson校验配置表格数据
const pageData = ref<RequestPageVO[]>([]);

// 弹窗
const dialog = reactive({
  title: "",
  visible: false,
});

// apijson校验配置表单数据
const formData = reactive<RequestForm>({});

const jsonStructure = computed({
  get() {
    return JSON.stringify(formData.structure);
  },
  set(value) {
    formData.structure = JSON.parse(value);
  },
});

// apijson校验配置表单校验规则
const rules = reactive({
  debug: [{ required: true, message: "请输入调试", trigger: "blur" }],
  version: [{ required: true, message: "请输入版本", trigger: "blur" }],
  tag: [{ required: true, message: "请输入标签", trigger: "blur" }],
  structure: [{ required: true, message: "请输入校验结构JSON", trigger: "blur" }],
});

/** 查询apijson校验配置 */
function handlePagerQuery() {
  loading.value = true;
  RequestAPI.getPage(queryParams)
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

/** 重置apijson校验配置查询 */
function handleResetQuery() {
  queryFormRef.value!.resetFields();
  queryParams.pageNum = 1;
  handleQuery();
}

/** 行复选框选中记录选中ID集合 */
function handleSelectionChange(selection: any) {
  removeIds.value = selection.map((item: any) => item.id);
}

/** 打开apijson校验配置弹窗 */
function handleOpenDialog(id?: number) {
  dialog.visible = true;
  if (id) {
    dialog.title = "修改apijson校验配置";
    RequestAPI.getFormData(id).then((data) => {
      if (data.list.length > 0) {
        Object.assign(formData, data.list[0]);
      }
    });
  } else {
    dialog.title = "新增apijson校验配置";
  }
}

/** 提交apijson校验配置表单 */
function handleSubmit() {
  dataFormRef.value.validate((valid: any) => {
    if (valid) {
      loading.value = true;
      const id = formData.id;
      if (id) {
        RequestAPI.update(id, formData)
          .then(() => {
            ElMessage.success("修改成功");
            handleCloseDialog();
            handleResetQuery();
          })
          .finally(() => (loading.value = false));
      } else {
        RequestAPI.create(formData)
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

/** 关闭apijson校验配置弹窗 */
function handleCloseDialog() {
  dialog.visible = false;
  dataFormRef.value.resetFields();
  dataFormRef.value.clearValidate();
  formData.id = undefined;
}

/** 删除apijson校验配置 */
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
      RequestAPI.deleteByIds(ids)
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
