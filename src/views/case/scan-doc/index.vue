<template>
  <div class="app-container">
    <div class="search-container">
      <el-form ref="searchFormRef" :model="searchFormData" :inline="true">
        <el-form-item label="关键字" prop="keywords">
          <el-input
            v-model="searchFormData.keywords"
            placeholder="文书内容"
            clearable
            style="width: 250px"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item label="文书ID范围">
          <span>从</span>
          <el-input
            v-model="searchFormData.idStart"
            placeholder="id"
            clearable
            style="width: 80px; margin-right: 5px; margin-left: 5px"
          />
          <span>到</span>
          <el-input
            v-model="searchFormData.idEnd"
            placeholder="id"
            clearable
            style="width: 80px; margin-right: 5px; margin-left: 5px"
          />
        </el-form-item>
        <el-form-item label="文书类型" prop="docTypes">
          <el-select
            filterable
            multiple
            clearable
            class="!w-[200px]"
            placeholder="请选择文书类型"
            v-model="searchFormData.docTypes"
          >
            <el-option
              v-for="item in FILE_TYPE"
              :key="item"
              :label="item"
              :value="item"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="处理状态" prop="state">
          <el-radio-group v-model="searchFormData.state" @change="handleQuery">
            <el-radio-button label="不限" value="" />
            <el-radio-button label="未处理" value="未处理" />
            <el-radio-button label="已处理" value="已处理" />
            <el-radio-button label="待定" value="待定" />
            <el-radio-button label="已忽略" value="已忽略" />
          </el-radio-group>
        </el-form-item>
        <el-form-item label="处理人" prop="createUserName">
          <el-select
            v-model="searchFormData.createUserName"
            filterable
            clearable
            placeholder="全部"
            @change="handleQuery"
            class="!w-[200px]"
          >
            <el-option
              v-for="item in createUserNameOptions"
              :key="item.name"
              :label="`${item.name ? item.name : '未设置'}（${item.count}案）`"
              :value="item.name ? item.name : '未设置'"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="审核人" prop="lastEditUserName">
          <el-select
            v-model="searchFormData.lastEditUserName"
            filterable
            clearable
            placeholder="全部"
            @change="handleQuery"
            class="!w-[200px]"
          >
            <el-option
              v-for="item in lastEditUserNameOptions"
              :key="item.name"
              :label="`${item.name ? item.name : '未设置'}（${item.count}案）`"
              :value="item.name ? item.name : '未设置'"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="扫描时间">
          <el-date-picker
            class="!w-[240px]"
            v-model="dateTimeRange"
            type="daterange"
            range-separator="~"
            start-placeholder="开始时间"
            end-placeholder="截止时间"
            value-format="YYYY-MM-DD"
            @change="handleQuery()"
          />
        </el-form-item>
        <!--        <el-form-item label="缴费原因" prop="opsFeeType">
                  <el-select
                    v-model="searchFormData.feeType"
                    clearable
                    fit-input-width
                    placeholder="全部"
                    class="!w-[120px]"
                    @change="handleQuery"
                  >
                    <el-option key="`未设置`" label="未设置" value="未设置" />
                    <el-option key="`受理费`" label="受理费" value="受理费" />
                    <el-option key="`保全费`" label="保全费" value="保全费" />
                    <el-option key="`公告费`" label="公告费" value="公告费" />
                    <el-option key="`其他`" label="其他" value="其他" />
                  </el-select>
                </el-form-item>-->
        <el-form-item label="是否缴费" prop="isFeePayed">
          <el-select
            v-model="searchFormData.isFeePayed"
            clearable
            fit-input-width
            placeholder="全部"
            class="!w-[120px]"
            @change="handleQuery"
          >
            <el-option key="`待缴费`" label="待缴费" value="待缴费" />
            <el-option key="`忽略`" label="忽略" value="忽略" />
            <el-option key="`已缴费`" label="已缴费" value="已缴费" />
          </el-select>
        </el-form-item>
        <el-form-item label="处理时间">
          <el-date-picker
            v-model="updateTimeRange"
            type="daterange"
            range-separator="~"
            class="!w-[240px]"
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
            <i-ep-close />
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </div>

    <el-card shadow="never" class="table-container">
      <template #header>
        <div v-hasPerm="['case:message:handle']">
          <el-button
            type="warning"
            :disabled="items.length === 0"
            @click="handleBatchDoing(0)"
          >
            <i-ep-remove />
            忽略
          </el-button>
          <el-button
            type="warning"
            :disabled="items.length === 0"
            @click="handleBatchDoing(1)"
          >
            <i-ep-success-filled />
            复核
          </el-button>
        </div>
      </template>

      <el-table
        ref="tableRef"
        v-loading="loading"
        :data="pageData"
        :max-height="tableHeight"
        @selection-change="handleSelectionChange"
        fixed
      >
        <el-table-column type="selection" width="30" align="center" />
        <el-table-column
          key="id"
          label="ID"
          align="center"
          prop="id"
          min-width="100"
          fixed="left"
        />
        <el-table-column
          label="扫描时间"
          align="center"
          prop="scanTime"
          min-width="100"
        />
        <el-table-column
          label="文书名称"
          min-width="200"
          align="center"
          prop="filename"
        >
          <template #default="scope">
            <el-link
              :icon="Document"
              type="primary"
              target="_blank"
              :href="scope.row.url"
              >{{ scope.row.filename }}
            </el-link>
          </template>
        </el-table-column>
        <el-table-column
          label="文书内容"
          min-width="200"
          align="center"
          prop="ocrText"
        >
          <template #default="scope">
            <el-tooltip
              effect="dark"
              :content="scope.row.ocrText"
              placement="left"
              trigger="click"
              popper-class="custom_tooltip"
            >
              <div class="text-ellipsis">{{ scope.row.ocrText }}</div>
            </el-tooltip>
          </template>
        </el-table-column>
        <el-table-column
          label="自动匹配结果"
          min-width="150"
          align="center"
          prop="ocrPredictedCaseId"
        >
          <template #default="scope">
            <div v-if="scope.row.ocrPredictedCaseId">
              <div>
                <span style="font-weight: bold">{{
                  scope.row.ocrPredictedDefendantName
                }}</span>
                <span
                  style="
                    margin-right: 5px;
                    margin-left: 5px;
                    font-weight: lighter;
                  "
                  >|</span
                >{{ scope.row.ocrPredictedCaseId }}
              </div>
              <div>
                <span>{{ scope.row.ocrPredictedCourt }}</span>
              </div>
            </div>
            <div v-else-if="scope.row.ocrPredictedLawyerName">
              <span>{{ scope.row.ocrPredictedLawyerName }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column
          label="已关联案件"
          min-width="150"
          align="center"
          prop="caseId"
        >
          <template #default="scope">
            <div v-if="scope.row.caseId">
              <div>
                <span style="font-weight: bold">{{ scope.row.defendant }}</span>
                <span
                  style="
                    margin-right: 5px;
                    margin-left: 5px;
                    font-weight: lighter;
                  "
                  >|</span
                >{{ scope.row.caseId }}
              </div>
              <div>
                <span>{{ scope.row.court }}</span>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column
          label="处理状态"
          align="center"
          prop="state"
          width="150"
        >
          <template #default="scope">
            <span>{{ scope.row.state || "未处理" }}</span>
          </template>
        </el-table-column>
        <el-table-column
          label="文书类型"
          align="center"
          prop="docTypes"
          width="150"
        />
        <el-table-column
          label="备注"
          align="center"
          prop="remark"
          width="150"
        />
        <el-table-column
          label="处理人"
          align="center"
          prop="createUserName"
          min-width="100"
        />
        <el-table-column
          label="审核人"
          align="center"
          prop="lastEditUserName"
          min-width="100"
        />
        <el-table-column
          label="处理时间"
          align="center"
          prop="updateTime"
          min-width="100"
        />
        <el-table-column label="操作" align="center" fixed="right" width="200">
          <template #default="scope">
            <el-button
              type="primary"
              link
              size="small"
              @click="openDialog(scope.row)"
            >
              <i-ep-edit />
              处理
            </el-button>
            <el-button
              type="danger"
              link
              size="small"
              @click="handleDelete(scope.row)"
            >
              <i-ep-delete />
              重置
            </el-button>
            <el-button
              type="warning"
              link
              size="small"
              @click="handleBatchDoing(0)"
            >
              <i-ep-remove />
              忽略
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <pagination
        v-if="total > 0"
        v-model:total="total"
        :page-sizes="[10, 20, 50, 100]"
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
import { reactive, ref, watch, onMounted, nextTick } from "vue";
import { IFileSearch, IFileInfo } from "@/api/case/scan-doc/types";
import { batchConfirmRecords, getList } from "@/api/case/scan-doc";
import EditDialog from "./components/edit-dialog.vue";
import { Document } from "@element-plus/icons-vue";
import { OptionVO } from "@/api/case/misc/types";
import {
  resetRecord,
  updateRecord,
  createUserNameDistribution,
  lastEditUserNameDistribution,
} from "@/api/case/scan-doc";
// import {tableHeight} from '@/hooks/tableHeight.vue'
// 搜索数据
const searchFormRef = ref(ElForm);
const searchFormDataOrg: IFileSearch = {
  pageNum: 1,
  pageSize: 10,
  state: "",
  keywords: undefined,
  idStart: undefined,
  idEnd: undefined,
  docTypes: [],
  createUserName: undefined,
  lastEditUserName: undefined,
  isFeePayed: undefined,
  dateTimeRange: undefined,
  updateTimeRange: undefined,
};
// const searchFormDataOrg = reactive<IFileSearch>({
//   pageNum: 1,
//   pageSize: 10,
//   state: "",
// });
// const searchFormDataReactive = useStorage(
//   "fileSearchFormData",
//   searchFormDataOrg
// );
// let searchFormData = searchFormDataReactive.value;
const searchFormData = reactive({ ...searchFormDataOrg });

const dateTimeRange = ref("");
const updateTimeRange = ref("");
const tableRef = ref<any>({});
const tableHeight = ref(550);

// 表单数据
const pageData = ref<IFileInfo[]>();
// 表格加载状态
const loading = ref(false);
const createUserNameOptions = ref<OptionVO[]>();
const lastEditUserNameOptions = ref<OptionVO[]>();

//选中的短信
const items = ref<IFileInfo[]>([]);
// 数据总数
const total = ref(0);
// 外层弹窗对象
const dialog = reactive<{
  visible: boolean;
  title: string;
  record: IFileInfo | null;
}>({
  visible: false,
  title: "",
  record: null,
});
// 文书类型
const FILE_TYPE = [
  "受理通知",
  "缴费通知",
  "传票",
  "民事判决书/裁定书/调解书",
  "执行受理通知",
  "终本裁定/结案通知",
  "查控结果",
  "其他",
];

watch(dateTimeRange, (newVal) => {
  if (newVal) {
    searchFormData.startTime = newVal[0];
    searchFormData.endTime = newVal[1] + " 23:59:59";
  } else {
    searchFormData.startTime = undefined;
    searchFormData.endTime = undefined;
  }
});
watch(updateTimeRange, (newVal) => {
  if (newVal) {
    searchFormData.updateStartTime = newVal[0];
    searchFormData.updateEndTime = newVal[1] + " 23:59:59";
  } else {
    searchFormData.updateStartTime = undefined;
    searchFormData.updateEndTime = undefined;
  }
});

// 批量操作
function handleBatchDoing(doing: number) {
  if (!items.value) {
    ElMessage.warning("请勾选");
    return;
  }

  let message = doing ? "确认处理选中的记录" : "确认忽略选中的记录";
  let data = {
    ids: items.value.map((item: any) => item.id),
    state: doing ? "已处理" : "已忽略",
  };
  ElMessageBox.confirm(message, {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
    title: "警告",
  }).then(function () {
    batchConfirmRecords(data).then(() => {
      ElMessage.success("处理成功");
      handleQuery();
    });
  });
}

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
  const json_query_params = JSON.stringify(searchFormData);

  let copiedQueryParams = JSON.parse(json_query_params);
  copiedQueryParams.createUserName = undefined;
  createUserNameDistribution(copiedQueryParams).then(({ data }) => {
    createUserNameOptions.value = data;
  });

  copiedQueryParams = JSON.parse(json_query_params);
  copiedQueryParams.lastEditUserName = undefined;
  lastEditUserNameDistribution(copiedQueryParams).then(({ data }) => {
    lastEditUserNameOptions.value = data;
  });
}

function resetQuery() {
  searchFormRef.value.resetFields();
  searchFormRef.value.clearValidate();
  Object.assign(searchFormData, searchFormDataOrg);
  dateTimeRange.value = "";
  updateTimeRange.value = "";
  nextTick(() => {
    handleQuery();
  });
}

// 选中行
function handleSelectionChange(selection: any) {
  items.value = selection;
}

function resetFields(scannedDocEntranceVO: IFileInfo) {
  scannedDocEntranceVO.caseId = undefined;
  scannedDocEntranceVO.idStart = undefined;
  scannedDocEntranceVO.idEnd = undefined;
  scannedDocEntranceVO.caseLawyer = undefined;
  scannedDocEntranceVO.court = undefined;
  scannedDocEntranceVO.plaintiff = undefined;
  scannedDocEntranceVO.defendant = undefined;
  scannedDocEntranceVO.caseNumber = undefined;
  scannedDocEntranceVO.executor = undefined;
  scannedDocEntranceVO.executorIdentity = undefined;
  scannedDocEntranceVO.executorPhone = undefined;
  scannedDocEntranceVO.feeType = undefined;
  scannedDocEntranceVO.isFeePayed = undefined;
  scannedDocEntranceVO.feeAmount = undefined;
  scannedDocEntranceVO.courtTime = undefined;
  scannedDocEntranceVO.remark = undefined;
  scannedDocEntranceVO.docTypes = undefined;
  scannedDocEntranceVO.hasCaseDetail = undefined;
  scannedDocEntranceVO.state = undefined;
  scannedDocEntranceVO.createUserId = undefined;
  scannedDocEntranceVO.createUserName = undefined;
  scannedDocEntranceVO.lastEditUserId = undefined;
  scannedDocEntranceVO.lastEditUserName = undefined;
}

function handleDelete(scannedDocEntranceVO: IFileInfo) {
  if (!scannedDocEntranceVO.id) {
    ElMessage.warning("没有处理记录，无需重置状态。");
    return;
  }

  ElMessageBox.confirm("确认重置处理状态，清空文书处理记录?", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
    title: "警告",
  }).then(() => {
    resetFields(scannedDocEntranceVO);
    resetRecord(scannedDocEntranceVO).then(() => {
      ElMessage.success("重置成功");
      handleQuery();
    });
  });
}

function openDialog(row?: IFileInfo) {
  if (row) {
    dialog.title = "文书处理";
    dialog.record = row;
    dialog.visible = true;
  }
}

function handleDialogSuccess(record: IFileInfo | null) {
  handleQuery();
}

function handleDialogClose() {
  dialog.record = null;
  handleQuery();
}

function copyToClipboard(tag: string) {
  navigator.clipboard.writeText(tag);
  ElMessage.success("手机号后四位已复制到剪贴板");
}

function highlightKeywords(text: string, keyword: string) {
  // 使用正则表达式替换关键字为带有样式的高亮文本
  return text.replace(
    new RegExp(keyword, "gi"),
    '<span style="color: red;">$&</span>'
  );
}

onMounted(() => {
  handleQuery();
  // 设置表格初始高度为innerHeight-offsetTop-表格底部与浏览器底部距离85-表格顶底padding距离40-分页组件高度56
  tableHeight.value =
    window.innerHeight - tableRef.value.$el.offsetTop - 85 - 40 - 56;
  // 监听浏览器高度变化
  window.onresize = () => {
    tableHeight.value =
      window.innerHeight - tableRef.value.$el.offsetTop - 85 - 40 - 56;
  };
});
</script>

<style>
.text-ellipsis {
  max-width: 200px; /* 根据需要调整宽度 */
  max-height: 65px;
  overflow: hidden;
  font-size: 12px;
  text-overflow: ellipsis;
  cursor: pointer; /* 设置鼠标指针为手型 */
}

.custom_tooltip {
  max-width: 500px;
  max-height: 800px; /* 设置 Tooltip 的最大高度 */
  overflow: auto; /* 启用垂直滚动 */
  word-wrap: break-word; /* 允许单词换行 */
}
</style>
