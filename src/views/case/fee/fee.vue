<script setup lang="ts">
import { reactive, ref, nextTick } from "vue";

defineOptions({
  name: "Repayment",
  inheritAttrs: false,
});

import {
  listFeePayments,
  deleteFeePayments,
  listFeeLabel,
} from "@/api/fee/index";
import {
  FeePaymentPageQuery,
  FeePaymentVO,
  FeePaymentForm,
} from "@/api/fee/types";
import FeeDialog from "./components/fee-dialog.vue";
import { OptionVO } from "@/api/case/misc/types";
import { createUserNameDistribution } from "@/api/case/message";
import { Document } from "@element-plus/icons-vue";

const queryFormRef = ref(ElForm); // 查询表单
const pageData = ref<FeePaymentVO[]>();

const loading = ref(false); //  加载状态
const removeIds = ref([]);
const queryParams = reactive<FeePaymentPageQuery>({
  pageNum: 1,
  pageSize: 10,
});
const dateTimeRange = ref("");
const cutDateTimeRange = ref("");
const total = ref(0); // 数据总数

const createUserNameOptions = ref<OptionVO[]>();
const infoSourceOptions = [
  { label: "案件", value: "案件" },
  { label: "短信", value: "短信" },
  { label: "文书", value: "文书" },
];
let feeLabelOptions: any[] = [];
listFeeLabel().then((res) => {
  feeLabelOptions = res.data.map((item: any) => ({
    name: item.name,
    count: item.count,
  }));
});

watch(dateTimeRange, (newVal) => {
  if (newVal) {
    queryParams.feePaymentDateStart = newVal[0];
    queryParams.feePaymentDateEnd = newVal[1];
  } else {
    queryParams.feePaymentDateStart = undefined;
    queryParams.feePaymentDateEnd = undefined;
  }
});
watch(cutDateTimeRange, (newVal) => {
  if (newVal) {
    queryParams.cutOffDateTimeStart = newVal[0];
    queryParams.cutOffDateTimeEnd = newVal[1];
  } else {
    queryParams.cutOffDateTimeStart = undefined;
    queryParams.cutOffDateTimeEnd = undefined;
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
  nextTick(() => {
    handleQuery();
  });
}

/** 行选中 */
function handleSelectionChange(selection: any) {
  removeIds.value = selection.map((item: any) => item.id);
}

// 打开弹窗
function openFeeDialog(fee?: FeePaymentVO) {
  if (fee) {
    feeDialog.title = "修改缴费录入";
    feeDialog.record = Object.assign({}, feeDialog.record, fee);
    if (!feeDialog.record.attachments) feeDialog.record.attachments = [];
  } else {
    feeDialog.title = "新增缴费录入";
  }
  feeDialog.visible = true;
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

  ElMessageBox.confirm("确认删除缴费?", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
    title: "警告",
  }).then(function () {
    deleteFeePayments(repaymentIds).then(() => {
      ElMessage.success("删除成功");
      handleQuery();
    });
  });
}

function updateStatistics() {
  createUserNameDistribution({ pageNum: 1, pageSize: 10 }).then(({ data }) => {
    createUserNameOptions.value = data;
  });
}

const tableHeight = ref(550);
const dataTableRef = ref(ElForm);
onMounted(() => {
  // 设置表格初始高度为innerHeight-offsetTop-表格底部与浏览器底部距离85-表格顶底padding距离40-分页组件高度56
  tableHeight.value =
    window.innerHeight - dataTableRef.value.$el.offsetTop - 85 - 40 - 56;
  // 监听浏览器高度变化
  window.onresize = () => {
    tableHeight.value =
      window.innerHeight - dataTableRef.value.$el.offsetTop - 85 - 40 - 56;
  };
  updateStatistics();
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
        <el-form-item label="缴费状态" prop="feeStatus">
          <el-select
            v-model="queryParams.feeStatus"
            clearable
            fit-input-width
            placeholder="全部"
            class="!w-[120px]"
          >
            <el-option key="`忽略`" label="忽略" value="忽略" />
            <el-option key="`待缴费`" label="待缴费" value="待缴费" />
            <el-option key="`已缴费`" label="已缴费" value="已缴费" />
          </el-select>
        </el-form-item>
        <el-form-item label="创建人" prop="createUserName">
          <el-select
            v-model="queryParams.createUserName"
            filterable
            clearable
            placeholder="全部"
            class="!w-[150px]"
          >
            <el-option
              v-for="item in createUserNameOptions"
              :key="item.name"
              :label="`${item.name ? item.name : '未设置'}（${item.count}案）`"
              :value="item.name ? item.name : '未设置'"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="处理人" prop="updateUserName">
          <el-select
            v-model="queryParams.updateUserName"
            filterable
            clearable
            placeholder="全部"
            class="!w-[150px]"
          >
            <el-option
              v-for="item in createUserNameOptions"
              :key="item.name"
              :label="`${item.name ? item.name : '未设置'}（${item.count}案）`"
              :value="item.name ? item.name : '未设置'"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="来源渠道" prop="infoSource">
          <el-select
            v-model="queryParams.infoSource"
            filterable
            clearable
            placeholder="全部"
            class="!w-[150px]"
          >
            <el-option
              v-for="item in infoSourceOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="特殊缴费标签" prop="feeLabel">
          <el-select
            v-model="queryParams.feeLabel"
            filterable
            clearable
            allow-create
            default-first-option
            placeholder="全部"
            class="!w-[150px]"
          >
            <el-option
              v-for="item in feeLabelOptions"
              :key="item.name"
              :label="`${item.name ? item.name : '未设置'}（${item.count}案）`"
              :value="item.name ? item.name : '未设置'"
            />
          </el-select>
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
        <el-form-item label="缴费截至日">
          <el-date-picker
            class="!w-[240px]"
            v-model="cutDateTimeRange"
            type="daterange"
            range-separator="~"
            start-placeholder="开始时间"
            end-placeholder="截止时间"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery">
            <i-ep-search />
            搜索
          </el-button>
          <el-button @click="resetQuery">
            <i-ep-refresh />
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </div>
    <el-card shadow="never" class="table-container">
      <template #header>
        <div class="flex justify-between">
          <el-button type="success" @click="openFeeDialog()">
            <i-ep-plus />
            新增
          </el-button>
          <el-button
            type="danger"
            :disabled="removeIds.length === 0"
            @click="handleDelete()"
          >
            <i-ep-delete />
            删除
          </el-button>
        </div>
      </template>

      <el-table
        ref="dataTableRef"
        v-loading="loading"
        :data="pageData"
        :height="tableHeight"
        :row-style="{ height: '40px' }"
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
          label="缴费状态"
          min-width="120"
          align="center"
          prop="feeStatus"
        />
        <el-table-column
          label="特殊缴费标签"
          min-width="120"
          align="center"
          prop="feeLabel"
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
          label="来源渠道"
          min-width="150"
          align="center"
          prop="infoSource"
        />
        <el-table-column
          label="文书内容"
          min-width="200"
          align="center"
          prop="content"
        >
          <template #default="scope">
            <el-tooltip
              effect="dark"
              :content="scope.row.content"
              placement="left"
              trigger="click"
              popper-class="custom_tooltip"
            >
              <div class="text-ellipsis">{{ scope.row.content }}</div>
            </el-tooltip>
          </template>
        </el-table-column>
        <el-table-column
          label="案件附件"
          align="center"
          prop="feeAttachments"
          min-width="200"
        >
          <template #default="scope">
            <div
              style="max-height: 150px; overflow: scroll"
              align="left"
              v-if="scope.row.feeAttachments?.length"
            >
              <div
                v-for="material in scope.row.feeAttachments"
                :key="material.id"
              >
                <el-link
                  style="white-space: nowrap"
                  :icon="Document"
                  type="primary"
                  target="_blank"
                  :href="material.url"
                  >{{ material.name }}
                </el-link>
              </div>
            </div>
            <div v-else>-</div>
          </template>
        </el-table-column>
        <el-table-column
          label="创建时间"
          align="center"
          prop="createTime"
          min-width="180"
        />
        <el-table-column
          label="缴费截至日"
          align="center"
          prop="cutOffDateTime"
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
            >
              <i-ep-edit />
              处理
            </el-button>
            <el-button
              type="primary"
              link
              size="small"
              @click="handleDelete(scope.row.id)"
            >
              <i-ep-delete />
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
