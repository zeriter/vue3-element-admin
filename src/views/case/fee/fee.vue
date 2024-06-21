<script lang="ts" setup>
import { nextTick, reactive, ref } from "vue";
import {
  deleteFeePayments,
  getCreateUserNameOption,
  getLastEditUserNameOption,
  listFeeLabel,
  listFeePayments,
} from "@/api/fee/index";
import {
  FeePaymentForm,
  FeePaymentPageQuery,
  FeePaymentVO,
} from "@/api/fee/types";
import FeeDialog from "./components/fee-dialog.vue";
import { OptionVO } from "@/api/case/misc/types";
import { createUserNameDistribution } from "@/api/case/message";
import { Document } from "@element-plus/icons-vue";

defineOptions({
  name: "Repayment",
  inheritAttrs: false,
});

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

// const createUserNameOptions = ref<OptionVO[]>();

const querySelect = reactive<any>({
  feeLabelOption: [],
  infoSourceOption: [
    { label: "案件", value: "案件" },
    { label: "短信", value: "短信" },
    { label: "文书", value: "文书" },
  ],
  createUserNameOption: [],
  lastEditUserNameOption: [],
  getFeeLabelOption: function () {
    listFeeLabel().then((res) => {
      this.feeLabelOption = res.data.map((item: any) => ({
        name: item.name,
        count: item.count,
      }));
    });
  },
  getCreateUserNameOptionFun: function () {
    getCreateUserNameOption(queryParams).then(({ data }) => {
      this.createUserNameOption = data;
    });
  },
  getLastEditUserNameOptionFun: function () {
    getLastEditUserNameOption(queryParams).then(({ data }) => {
      this.lastEditUserNameOption = data;
    });
  },
  getAll: function () {
    this.getFeeLabelOption();
    this.getCreateUserNameOptionFun();
    this.getLastEditUserNameOptionFun();
  },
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
  querySelect.getAll();
}

/** 重置查询 */
function resetQuery() {
  queryFormRef.value.resetFields();
  dateTimeRange.value = "";
  cutDateTimeRange.value = "";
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

/*function updateStatistics() {
  createUserNameDistribution(queryParams).then(({data}) => {
    createUserNameOptions.value = data;
  });
}*/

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
  // updateStatistics();
  handleQuery();
});
</script>

<template>
  <div class="app-container">
    <div class="search-container">
      <el-form ref="queryFormRef" :inline="true" :model="queryParams">
        <el-form-item label="关键字" prop="keywords">
          <el-input
            v-model="queryParams.keywords"
            clearable
            placeholder="被告/律师/案件ID/委案批次/案源方"
            style="width: 250px"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item label="缴费状态" prop="feeStatus">
          <el-select
            v-model="queryParams.feeStatus"
            class="!w-[120px]"
            clearable
            fit-input-width
            placeholder="全部"
          >
            <el-option key="`忽略`" label="忽略" value="忽略" />
            <el-option key="`待缴费`" label="待缴费" value="待缴费" />
            <el-option key="`已缴费`" label="已缴费" value="已缴费" />
          </el-select>
        </el-form-item>
        <el-form-item label="创建人" prop="createUserName">
          <el-select
            v-model="queryParams.createUserName"
            class="!w-[150px]"
            clearable
            filterable
            placeholder="全部"
          >
            <el-option
              v-for="item in querySelect.createUserNameOption"
              :key="item.name"
              :label="`${item.name ? item.name : '未设置'}（${item.count}案）`"
              :value="item.name ? item.name : '未设置'"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="处理人" prop="updateUserName">
          <el-select
            v-model="queryParams.updateUserName"
            class="!w-[150px]"
            clearable
            filterable
            placeholder="全部"
          >
            <el-option
              v-for="item in querySelect.lastEditUserNameOption"
              :key="item.name"
              :label="`${item.name ? item.name : '未设置'}（${item.count}案）`"
              :value="item.name ? item.name : '未设置'"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="来源渠道" prop="infoSource">
          <el-select
            v-model="queryParams.infoSource"
            class="!w-[150px]"
            clearable
            filterable
            placeholder="全部"
          >
            <el-option
              v-for="item in querySelect.infoSourceOption"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="特殊缴费标签" prop="feeLabel">
          <el-select
            v-model.trim="queryParams.feeLabel"
            allow-create
            class="!w-[150px]"
            clearable
            filterable
            placeholder="全部"
          >
            <el-option
              v-for="item in querySelect.feeLabelOption"
              :key="item.name"
              :label="`${item.name ? item.name : '未设置'}`"
              :value="item.name ? item.name : '未设置'"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="缴费时间">
          <el-date-picker
            v-model="dateTimeRange"
            class="!w-[240px]"
            end-placeholder="截止时间"
            range-separator="~"
            start-placeholder="开始时间"
            type="daterange"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="缴费截至日">
          <el-date-picker
            v-model="cutDateTimeRange"
            class="!w-[240px]"
            end-placeholder="截止时间"
            range-separator="~"
            start-placeholder="开始时间"
            type="daterange"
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
    <el-card class="table-container" shadow="never">
      <template #header>
        <div class="flex justify-between">
          <el-button type="success" @click="openFeeDialog()">
            <i-ep-plus />
            新增
          </el-button>
          <el-button
            :disabled="removeIds.length === 0"
            type="danger"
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
        sticky
        @selection-change="handleSelectionChange"
      >
        <el-table-column align="center" type="selection" width="50" />
        <el-table-column
          key="id"
          align="center"
          label="被告"
          prop="defendantName"
          width="80"
        />
        <el-table-column
          align="center"
          label="缴费日期"
          prop="feePaymentDate"
          width="100"
        />
        <el-table-column
          align="center"
          label="缴费类型"
          prop="feeType"
          width="100"
        />
        <el-table-column
          align="center"
          label="缴费状态"
          min-width="120"
          prop="feeStatus"
        />
        <el-table-column
          align="center"
          label="特殊缴费标签"
          min-width="120"
          prop="feeLabel"
        />
        <el-table-column
          align="center"
          label="缴费金额"
          prop="feeAmount"
          width="80"
        />
        <el-table-column
          align="center"
          label="案件ID"
          min-width="120"
          prop="caseId"
        />
        <el-table-column
          align="center"
          label="律师助理"
          prop="lawyerName"
          width="100"
        />
        <el-table-column
          align="center"
          label="委案批次"
          min-width="200"
          prop="batchName"
        />
        <el-table-column
          align="center"
          label="来源ID"
          min-width="150"
          prop="infoId"
        />
        <el-table-column
          align="center"
          label="来源渠道"
          min-width="150"
          prop="infoSource"
        />
        <el-table-column
          align="center"
          label="文书内容"
          min-width="200"
          prop="content"
        >
          <template #default="scope">
            <el-tooltip
              :content="scope.row.content"
              effect="dark"
              placement="left"
              popper-class="custom_tooltip"
              trigger="click"
            >
              <div class="text-ellipsis">{{ scope.row.content }}</div>
            </el-tooltip>
          </template>
        </el-table-column>
        <el-table-column
          align="center"
          label="案件附件"
          min-width="220"
          prop="feeAttachments"
        >
          <template #default="scope">
            <div
              v-if="
                scope.row.feeAttachments?.length ||
                scope.row.otherAttachments?.length
              "
              align="left"
              style="max-height: 150px; padding: 10px; overflow: auto"
            >
              <template v-if="scope.row.feeAttachments?.length">
                <div
                  v-for="material in scope.row.feeAttachments"
                  :key="material.id"
                >
                  <el-link
                    :href="material.url"
                    :icon="Document"
                    style="white-space: nowrap"
                    target="_blank"
                    type="primary"
                    >{{ material.type }}
                  </el-link>
                </div>
              </template>
              <template v-if="scope.row.otherAttachments?.length">
                <div
                  v-for="material in scope.row.otherAttachments"
                  :key="material.id"
                >
                  <el-link
                    :href="material.url"
                    :icon="Document"
                    style="white-space: nowrap"
                    target="_blank"
                    type="primary"
                    >{{ material.type }}
                  </el-link>
                </div>
              </template>
            </div>
            <div v-else>-</div>
          </template>
        </el-table-column>
        <el-table-column
          align="center"
          label="创建时间"
          min-width="180"
          prop="createTime"
        />
        <el-table-column
          align="center"
          label="缴费截至日"
          min-width="180"
          prop="cutOffDateTime"
        />
        <el-table-column
          align="center"
          label="创建人"
          min-width="180"
          prop="createUserName"
        />
        <el-table-column
          align="center"
          label="备注"
          min-width="150"
          prop="remarks"
        />
        <el-table-column
          align="center"
          fixed="right"
          label="操作"
          min-width="150"
        >
          <template #default="scope">
            <el-button
              link
              size="small"
              type="primary"
              @click="openFeeDialog(scope.row)"
            >
              <i-ep-edit />
              处理
            </el-button>
            <el-button
              link
              size="small"
              type="primary"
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
        v-model:limit="queryParams.pageSize"
        v-model:page="queryParams.pageNum"
        v-model:total="total"
        @pagination="handleQuery"
      />
    </el-card>

    <!-- 缴费记录弹窗 -->
    <fee-dialog
      v-model:visible="feeDialog.visible"
      :handleClose="handleFeeDialogClose"
      :handleSuccess="handleFeeDialogSuccess"
      :record="feeDialog.record"
      :selectOptions="querySelect"
      :title="feeDialog.title"
    />
  </div>
</template>

<style scoped>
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

.text-ellipsis {
  max-width: 200px; /* 根据需要调整宽度 */
  max-height: 65px;
  overflow: hidden;
  font-size: 12px;
  text-overflow: ellipsis;
  cursor: pointer; /* 设置鼠标指针为手型 */
}
</style>
