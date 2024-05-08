<script setup lang="ts">
defineOptions({
  name: "Repayment",
  inheritAttrs: false,
});

import { debounce } from "lodash-es";
import { getCaseInfo } from "@/api/case/main/index";
import {
  listFeePayments,
  getFeePayment,
  addFeePayment,
  updateFeePayment,
  deleteFeePayments,
} from "@/api/fee/index";
import {
  FeePaymentPageQuery,
  FeePaymentVO,
  FeePaymentForm,
} from "@/api/fee/types";
import { Loading } from "@element-plus/icons-vue";

enum LoadingStatus {
  DEFAULT = "",
  START = "start",
  END = "end",
}

const queryFormRef = ref(ElForm); // 查询表单
const feePaymentFormRef = ref(ElForm);
const pageData = ref<FeePaymentVO[]>();

const loading = ref(false); //  加载状态
const removeIds = ref([]);
const queryParams = reactive<FeePaymentPageQuery>({
  pageNum: 1,
  pageSize: 10,
});
const dateTimeRange = ref("");
const total = ref(0); // 数据总数

const FEE_TYPE = ["受理费", "保全费", "公告费", "其他"];

watch(dateTimeRange, (newVal) => {
  if (newVal) {
    queryParams.feePaymentDateStart = newVal[0];
    queryParams.feePaymentDateEnd = newVal[1];
  }
});

// 弹窗对象
const dialog = reactive({
  visible: false,
  type: "user-form",
  width: 800,
  title: "",
});

const formData = reactive<FeePaymentForm>({});
// 案件ID信息查询状态
const caseLoadingStatus = ref<LoadingStatus>(LoadingStatus.DEFAULT);

// 校验规则
const rules = reactive({
  feePaymentDate: [
    {
      required: true,
      pattern: /\d{4}\-\d{2}-\d{2}/,
      message: "请输入正确的日期格式",
      trigger: "blur",
    },
  ],
  feeAmount: [
    {
      required: true,
      pattern: /\d+(\.\d+)?/,
      message: "请输入正确的金额",
      trigger: "blur",
    },
  ],
  feeType: [
    {
      required: true,
      message: "请选择缴费类型",
      trigger: "blur",
    },
  ],
});

// 案件ID输入，debounce 500ms后执行查询
const handleCaseInput = debounce((value: string | number) => {
  if (value) {
    caseLoadingStatus.value = LoadingStatus.START;
    getCaseInfo(String(value))
      .then(({ data }) => {
        if (data) {
          const detail = data;
          formData.hasCaseDetail = true;
          formData.lawyerName = detail.lawyer;
          formData.defendantName = detail.borrowerName;
          formData.batchName = detail.opsBatchName;
        } else {
          formData.hasCaseDetail = false;
          formData.lawyerName = "";
          formData.defendantName = "";
          formData.batchName = "";
        }
      })
      .finally(() => {
        caseLoadingStatus.value = LoadingStatus.END;
      });
  }
}, 500);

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

async function openDialog(id?: number) {
  dialog.visible = true;

  if (id) {
    dialog.title = "修改缴费";
    getFeePayment(id).then(({ data }) => {
      Object.assign(formData, { ...data });
      if (formData.defendantName) {
        formData.hasCaseDetail = true;
      }
    });
  } else {
    dialog.title = "新增缴费";
    const currentDate = new Date();
    const year: number = currentDate.getFullYear();
    const month: number = currentDate.getMonth() + 1;
    const day: number = currentDate.getDate();
    formData.feePaymentDate = `${year}-${month
      .toString()
      .padStart(2, "0")}-${day.toString().padStart(2, "0")}`;
  }
}

function closeDialog() {
  dialog.visible = false;
  feePaymentFormRef.value.resetFields();
  feePaymentFormRef.value.clearValidate();

  formData.id = undefined;
  formData.hasCaseDetail = false;
  caseLoadingStatus.value = LoadingStatus.DEFAULT;
}

/** 表单提交 */
function handleSubmit() {
  feePaymentFormRef.value.validate((valid: any) => {
    if (valid) {
      const repayId = formData.id;
      loading.value = true;
      if (repayId) {
        updateFeePayment(formData)
          .then(() => {
            ElMessage.success("修改缴费成功");
            closeDialog();
            handleQuery();
          })
          .finally(() => (loading.value = false));
      } else {
        addFeePayment(formData)
          .then(() => {
            ElMessage.success("新增缴费成功");
            closeDialog();
            handleQuery();
          })
          .finally(() => (loading.value = false));
      }
    }
  });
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
            <el-button type="success" @click="openDialog()"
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
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        @pagination="handleQuery"
      />
    </el-card>

    <!-- 弹窗 -->
    <el-dialog
      v-model="dialog.visible"
      :title="dialog.title"
      :width="dialog.width"
      append-to-body
      @close="closeDialog"
    >
      <el-form
        ref="feePaymentFormRef"
        :model="formData"
        :rules="rules"
        label-width="80px"
      >
        <el-form-item label="缴费日期" prop="feePaymentDate">
          <el-input v-model="formData.feePaymentDate" placeholder="缴费日期" />
        </el-form-item>
        <el-form-item label="金额" prop="feeAmount">
          <el-input v-model="formData.feeAmount" placeholder="缴费金额" />
        </el-form-item>
        <el-form-item label="缴费类型" prop="feeType">
          <el-select
            v-model="formData.feeType"
            filterable
            fit-input-width
            placeholder="请选择缴费类型"
          >
            <el-option
              v-for="item in FEE_TYPE"
              :key="item"
              :label="item"
              :value="item"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="备注" prop="remarks">
          <el-input v-model="formData.remarks" placeholder="输入备注（短信）" />
        </el-form-item>
        <el-form-item label="案件ID" prop="caseId">
          <el-input
            v-model="formData.caseId"
            placeholder="输入案件ID后，会自动查询被告，律师助理，委案批次等信息"
            @input="handleCaseInput"
          >
            <template #prefix>
              <div
                class="el-form-item__info"
                v-show="
                  formData.caseId &&
                  caseLoadingStatus === LoadingStatus.END &&
                  !formData.hasCaseDetail
                "
              >
                未查询到对应案件ID的信息，请重新输入；或者手动录入被告，律师助理，委案批次等信息
              </div>
            </template>
            <template #suffix>
              <el-icon
                :size="16"
                v-if="caseLoadingStatus === LoadingStatus.START"
                ><Loading
              /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="被告" prop="defendantName">
          <el-input
            v-model="formData.defendantName"
            :disabled="formData.hasCaseDetail"
            laceholder="被告"
          />
        </el-form-item>
        <el-form-item label="律师助理" prop="lawyer">
          <el-input
            v-model="formData.lawyerName"
            :disabled="formData.hasCaseDetail"
            placeholder="输入律师姓名"
          />
        </el-form-item>
        <el-form-item label="委案批次" prop="batchName">
          <el-input
            v-model="formData.batchName"
            :disabled="formData.hasCaseDetail"
            placeholder="输入委案批次"
          />
        </el-form-item>
      </el-form>

      <!-- 弹窗底部操作按钮 -->
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="handleSubmit">确 定</el-button>
          <el-button @click="closeDialog">取 消</el-button>
        </div>
      </template>
    </el-dialog>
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
