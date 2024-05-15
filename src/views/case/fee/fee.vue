<script setup lang="ts">
defineOptions({
  name: "Repayment",
  inheritAttrs: false,
});

import { listFeePayments, deleteFeePayments } from "@/api/fee/index";
import {
  FeePaymentPageQuery,
  FeePaymentVO,
  FeePaymentForm,
} from "@/api/fee/types";
import FeeDialog from "./components/fee-dialog.vue";

const queryFormRef = ref(ElForm); // 查询表单
const pageData = ref<FeePaymentVO[]>();

const loading = ref(false); //  加载状态
const removeIds = ref([]);
const queryParams = reactive<FeePaymentPageQuery>({
  pageNum: 1,
  pageSize: 10,
});
const dateTimeRange = ref("");
const total = ref(0); // 数据总数

watch(dateTimeRange, (newVal) => {
  if (newVal) {
    queryParams.feePaymentDateStart = newVal[0];
    queryParams.feePaymentDateEnd = newVal[1];
  } else {
    queryParams.feePaymentDateStart = undefined;
    queryParams.feePaymentDateEnd = undefined;
  }
});

// 弹窗对象
const feeDialog = reactive<{
  visible: boolean;
  title: string;
  record: FeePaymentForm | null;
}>({
  visible: false,
  title: "",
  record: null,
});

/** 查询 */
function handleQuery() {
  loading.value = true;
  listFeePayments(queryParams)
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
  queryFormRef.value.resetFields();
  dateTimeRange.value = "";
  queryParams.pageNum = 1;
  handleQuery();
}

/** 行选中 */
function handleSelectionChange(selection: any) {
  removeIds.value = selection.map((item: any) => item.id);
}

// 打开弹窗
function openFeeDialog(fee?: FeePaymentVO) {
  feeDialog.visible = true;

  if (fee) {
    feeDialog.title = "修改缴费录入";
    feeDialog.record = Object.assign({}, feeDialog.record, fee);
  } else {
    feeDialog.title = "新增缴费录入";
  }
}

function handleFeeDialogSuccess() {
  handleQuery();
}

function handleFeeDialogClose() {
  feeDialog.record = null;
}

function handleDelete(id?: number) {
  const repaymentIds = [id || removeIds.value].join(",");
  if (!repaymentIds) {
    ElMessage.warning("请勾选删除项");
    return;
  }

  ElMessageBox.confirm("确认删除缴费?", "警告", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  }).then(function () {
    deleteFeePayments(repaymentIds).then(() => {
      ElMessage.success("删除成功");
      handleQuery();
    });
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
        <el-form-item label="关键字" prop="keywords">
          <el-input
            v-model="queryParams.keywords"
            placeholder="被告/律师/案件ID/委案批次/案源方"
            clearable
            style="width: 250px"
            @keyup.enter="handleQuery"
          />
        </el-form-item>

        <el-form-item label="缴费时间">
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
            <el-button type="success" @click="openFeeDialog()"
              ><i-ep-plus />新增</el-button
            >
            <el-button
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
          label="被告"
          align="center"
          prop="defendantName"
          width="80"
        />
        <el-table-column
          label="缴费日期"
          width="100"
          align="center"
          prop="feePaymentDate"
        />
        <el-table-column
          label="缴费类型"
          width="100"
          align="center"
          prop="feeType"
        />
        <el-table-column
          label="缴费金额"
          width="80"
          align="center"
          prop="feeAmount"
        />
        <el-table-column
          label="案件ID"
          align="center"
          prop="caseId"
          min-width="120"
        />
        <el-table-column
          label="律师助理"
          align="center"
          prop="lawyerName"
          width="100"
        />
        <el-table-column
          label="委案批次"
          min-width="200"
          align="center"
          prop="batchName"
        />
        <el-table-column
          label="创建时间"
          align="center"
          prop="createTime"
          min-width="180"
        />
        <el-table-column
          label="创建人"
          align="center"
          prop="createUserName"
          min-width="180"
        />
        <el-table-column
          label="备注"
          min-width="150"
          align="center"
          prop="remarks"
        />
        <el-table-column
          label="操作"
          align="center"
          fixed="right"
          min-width="150"
        >
          <template #default="scope">
            <el-button
              type="primary"
              link
              size="small"
              @click="openFeeDialog(scope.row)"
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
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        @pagination="handleQuery"
      />
    </el-card>

    <!-- 缴费记录弹窗 -->
    <fee-dialog
      v-model:visible="feeDialog.visible"
      :title="feeDialog.title"
      :record="feeDialog.record"
      :handleSuccess="handleFeeDialogSuccess"
      :handleClose="handleFeeDialogClose"
    />
  </div>
</template>

<style>
.el-form-item__info {
  position: absolute;
  top: 100%;
  left: 0;
  margin-top: 3px;
  margin-left: 0 !important;
  font-size: 12px;
  line-height: 1;
  color: var(--el-text-color-placeholder);
}
</style>
