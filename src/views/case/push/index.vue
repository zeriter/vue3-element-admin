<template>
  <div class="app-container">
    <div class="search-container">
      <el-form ref="searchFormRef" :model="searchFormData" :inline="true">
        <el-form-item label="关键字" prop="keywords">
          <el-input
            v-model="searchFormData.keywords"
            placeholder="律师助理/日志内容"
            clearable
            style="width: 250px"
            @keyup.enter="handleQuery"
          />
        </el-form-item>

        <el-form-item label="日志提交时间">
          <el-date-picker
            class="!w-[240px]"
            v-model="dateTimeRange"
            type="daterange"
            range-separator="~"
            start-placeholder="开始时间"
            end-placeholder="截止时间"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleQuery"
            ><i-ep-search />搜索</el-button
          >
          <el-button @click="resetQuery">
            <i-ep-refresh />
            重置</el-button
          >
        </el-form-item>
      </el-form>
    </div>

    <el-card shadow="never" class="table-container">
      <template #header>
        <div class="flex justify-between">
          <div>
            <el-button type="success" @click="openDialog()"
              ><i-ep-plus />新增</el-button
            >
            <el-button
              v-hasPerm="['sys:user:delete']"
              type="danger"
              :disabled="removeIds.length === 0"
              @click="handleDelete()"
              ><i-ep-delete />删除</el-button
            >
          </div>
        </div>
      </template>

      <el-table
        v-loading="loading"
        :data="pageData"
        sticky
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="50" align="center" />
        <el-table-column
          key="id"
          label="律师助理"
          align="center"
          prop="userName"
          width="100"
        />
        <el-table-column
          label="沟通时间"
          align="center"
          prop="pushTime"
          width="180"
        />
        <el-table-column label="沟通内容" align="left" prop="content" />
        <el-table-column label="操作" align="right" width="150">
          <template #default="scope">
            <el-button
              type="primary"
              link
              size="small"
              @click="openDialog(scope.row.id)"
              ><i-ep-edit />编辑</el-button
            >
            <el-button
              type="primary"
              link
              size="small"
              @click="handleDelete(scope.row.id)"
              ><i-ep-delete />删除</el-button
            >
          </template>
        </el-table-column>
      </el-table>

      <pagination
        v-if="total > 0"
        v-model:total="total"
        v-model:page="searchFormData.pageNum"
        v-model:limit="searchFormData.pageSize"
        @pagination="handleQuery"
      />
    </el-card>

    <!-- 弹窗 -->
    <edit-dialog
      v-model:visible="dialog.visible"
      :title="dialog.title"
      :record="dialog.record"
      :handleSuccess="handleDialogSuccess"
      :handleClose="handleDialogClose"
    />
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, watch, onMounted } from "vue";
import { IPushSearch, IOpsCasePushLog } from "@/api/case/push/types";
import {
  getList,
  getRecord,
  addRecord,
  updateRecord,
  deleteRecords,
} from "@/api/case/push";
import EditDialog from "./components/edit-dialog.vue";

// 搜索数据
const searchFormRef = ref(ElForm);
const searchFormData = reactive<IPushSearch>({
  pageNum: 1,
  pageSize: 10,
});
// 表单数据
const pageData = ref<IOpsCasePushLog[]>();
// 表格加载状态
const loading = ref(false);
// 时间选择
const dateTimeRange = ref("");
// 操作删除的记录id
const removeIds = ref([]);
// 数据总数
const total = ref(0);
// 外层弹窗对象
const dialog = reactive<{
  visible: boolean;
  title: string;
  record: IOpsCasePushLog | null;
}>({
  visible: false,
  title: "",
  record: null,
});

watch(dateTimeRange, (newVal) => {
  if (newVal) {
    searchFormData.startTime = newVal[0];
    searchFormData.endTime = newVal[1];
  }
});

/** 查询 */
function handleQuery() {
  loading.value = true;
  getList(searchFormData)
    .then(({ data }) => {
      pageData.value = data.list;
      total.value = data.total;
    })
    .finally(() => {
      loading.value = false;
    });
}

/** 重置查询 */
function resetQuery() {
  searchFormRef.value.resetFields();
  dateTimeRange.value = "";
  searchFormData.keywords = "";
  handleQuery();
}

function openDialog(id?: number) {
  dialog.visible = true;

  if (id) {
    dialog.title = "修改沟通记录";
    const matched = pageData.value?.filter(
      (item: IOpsCasePushLog) => item.id === id
    );
    dialog.record = matched && matched.length > 0 ? { ...matched[0] } : null;
  } else {
    dialog.title = "新增沟通记录";
  }
}

function handleDialogSuccess(record: IOpsCasePushLog | null) {
  handleQuery();
}

function handleDialogClose() {
  dialog.record = null;
}

// 选中行
function handleSelectionChange(selection: any) {
  removeIds.value = selection.map((item: any) => item.id);
}

// 批量删除记录
function handleDelete(id?: number) {
  const ids = [id || removeIds.value].join(",");
  if (!ids) {
    ElMessage.warning("请勾选删除项");
    return;
  }

  ElMessageBox.confirm("确认删除选中的记录?", "警告", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  }).then(function () {
    deleteRecords(ids).then(() => {
      ElMessage.success("删除成功");
      handleQuery();
    });
  });
}

onMounted(() => {
  handleQuery();
});
</script>
