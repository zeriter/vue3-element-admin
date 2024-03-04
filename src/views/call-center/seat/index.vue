<script setup lang="ts">
import {
  listSeat,
  addSeat,
  deleteSeats,
  reuseSeats,
} from "@/api/call-center/seat";
import { Seat, SeatForm, SeatQuery } from "@/api/call-center/seat/types";

import { TableColumnCtx } from "element-plus";

defineOptions({
  name: "Role",
  inheritAttrs: false,
});

const queryFormRef = ref(ElForm);
const queryParams = reactive<SeatQuery>({});

const seatFormRef = ref(ElForm);
const formData = reactive<SeatForm>({});

const loading = ref(false);
const ids = ref<number[]>([]);

const seatList = ref<Seat[]>();
const seatCount = ref<number>(0);

const dialog = reactive({
  title: "",
  visible: false,
});

const rules = reactive({
  seatName: [{ required: true, message: "请输入坐席号码", trigger: "blur" }],
});

/** 查询 */
function handleQuery() {
  loading.value = true;
  listSeat(queryParams)
    .then(({ data }) => {
      seatList.value = data;
      seatCount.value = data.length;
    })
    .finally(() => {
      loading.value = false;
    });
}

/** 重置查询 */
function resetQuery() {
  queryFormRef.value.resetFields();
  queryParams.keywords = undefined;
  queryParams.status = undefined;
  handleQuery();
}

/** 行checkbox 选中事件 */
function handleSelectionChange(selection: any) {
  ids.value = selection.map((item: any) => item.id);
}

/** 回收坐席 */
function handleReuse(seatName?: string) {
  const seatNames = [seatName || ids.value].join(",");
  if (!seatNames) {
    ElMessage.warning("请勾选回收项");
    return;
  }

  ElMessageBox.confirm("确认回收已选中的数据项?", "警告", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  }).then(() => {
    loading.value = true;
    reuseSeats(seatNames)
      .then(() => {
        ElMessage.success("回收成功");
        handleQuery();
      })
      .finally(() => (loading.value = false));
  });
}

/** 删除坐席 */
function handleDelete(seatName?: number) {
  const seatNames = [seatName || ids.value].join(",");
  if (!seatNames) {
    ElMessage.warning("请勾选删除项");
    return;
  }

  ElMessageBox.confirm("确认删除已选中的数据项?", "警告", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  }).then(() => {
    loading.value = true;
    deleteSeats(seatNames)
      .then(() => {
        ElMessage.success("删除成功");
        handleQuery();
      })
      .finally(() => (loading.value = false));
  });
}

/** 打开路由项表单弹窗 */
function openDialog() {
  dialog.visible = true;
}

/** 关闭表单弹窗 */
function closeDialog() {
  dialog.visible = false;
  resetForm();
}

/** 重置表单 */
function resetForm() {
  seatFormRef.value.resetFields();
  seatFormRef.value.clearValidate();
}

/** 角色保存提交 */
function handleSubmit() {
  seatFormRef.value.validate((valid: any) => {
    if (valid) {
      loading.value = true;

      addSeat(formData)
        .then(() => {
          ElMessage.success("新增成功");
          closeDialog();
          handleQuery();
        })
        .finally(() => (loading.value = false));
    }
  });
}

onMounted(() => {
  handleQuery();
});
</script>

<template>
  <div class="app-container">
    <div class="search-container">
      <el-form ref="queryFormRef" :model="queryParams" :inline="true">
        <el-form-item prop="keywords" label="关键字">
          <el-input
            v-model="queryParams.keywords"
            placeholder="姓名|坐席"
            clearable
            @keyup.enter="handleQuery"
            style="width: 210px"
          />
        </el-form-item>

        <el-form-item label="坐席状态" prop="status">
          <el-select
            v-model="queryParams.status"
            placeholder="全部"
            clearable
            class="!w-[100px]"
          >
            <el-option label="已分配" value="0" />
            <el-option label="待分配" value="1" />
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleQuery"
            ><i-ep-search />搜索</el-button
          >
          <el-button @click="resetQuery"><i-ep-refresh />重置</el-button>
          <el-text style="margin-left: 10px">
            共 <span style="color: #409eff">{{ seatCount }}</span> 坐席</el-text
          >
        </el-form-item>
      </el-form>
    </div>

    <el-card shadow="never" class="table-container">
      <template #header>
        <el-button type="success" @click="openDialog()"
          ><i-ep-plus />新增</el-button
        >
        <el-button
          type="danger"
          :disabled="ids.length === 0"
          @click="handleReuse()"
          ><i-ep-delete />回收</el-button
        >
        <el-button
          type="danger"
          :disabled="ids.length === 0"
          @click="handleDelete()"
          ><i-ep-delete />删除</el-button
        >
      </template>

      <el-table
        ref="dataTableRef"
        v-loading="loading"
        :data="seatList"
        style="width: 100%"
        max-height="500"
        highlight-current-row
        border
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" align="center" width="55" />
        <el-table-column
          label="序号"
          type="index"
          align="center"
          min-width="80"
        />
        <el-table-column
          label="号码"
          align="center"
          prop="seatName"
          min-width="60"
        />
        <el-table-column
          label="当前分配"
          align="center"
          prop="userName"
          min-width="100"
        />
        <el-table-column
          label="创建时间"
          align="center"
          prop="createTime"
          min-width="100"
        />
        <el-table-column
          label="分配时间"
          align="center"
          prop="updateTime"
          min-width="100"
        />
        <el-table-column label="状态" align="center" width="100">
          <template #default="scope">
            <el-tag v-if="scope.row.status === 0" type="success">已分配</el-tag>
            <el-tag v-else type="info">待分配</el-tag>
          </template>
        </el-table-column>

        <el-table-column fixed="right" label="操作" width="100">
          <template #default="scope">
            <el-button
              type="primary"
              size="small"
              link
              v-if="scope.row.status == 0"
              @click="handleReuse(scope.row.seatName)"
            >
              <i-ep-refresh />回收
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog
      v-model="dialog.visible"
      :title="dialog.title"
      width="500px"
      @close="closeDialog"
    >
      <el-form
        ref="seatFormRef"
        :model="formData"
        :rules="rules"
        label-width="100px"
      >
        <el-form-item label="坐席号码" prop="seatName">
          <el-input v-model="formData.seatName" placeholder="请输入坐席号码" />
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="handleSubmit">确 定</el-button>
          <el-button @click="closeDialog">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>
