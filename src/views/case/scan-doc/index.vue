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
            @keyup.enter="handleQuery"
          />
          <span>到</span>
          <el-input
            v-model="searchFormData.idEnd"
            placeholder="id"
            clearable
            style="width: 80px; margin-right: 5px; margin-left: 5px"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item label="处理状态" prop="state">
          <el-radio-group v-model="searchFormData.state" @change="handleQuery">
            <el-radio-button label="不限" value="" />
            <el-radio-button label="未处理" value="未处理" />
            <el-radio-button label="已处理" value="已处理" />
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
        <el-form-item label="包含案号" prop="hasCaseNumber">
          <el-select
            v-model="searchFormData.hasCaseNumber"
            clearable
            fit-input-width
            placeholder="全部"
            class="!w-[120px]"
            @change="handleQuery"
          >
            <el-option key="`是`" label="是" value="是" />
            <el-option key="`否`" label="否" value="否" />
          </el-select>
        </el-form-item>
        <el-form-item label="已关联案件" prop="hasCaseId">
          <el-select
            v-model="searchFormData.hasCaseId"
            clearable
            fit-input-width
            placeholder="全部"
            class="!w-[120px]"
            @change="handleQuery"
          >
            <el-option key="`是`" label="是" value="是" />
            <el-option key="`否`" label="否" value="否" />
          </el-select>
        </el-form-item>

        <el-form-item label="缴费原因" prop="opsFeeType">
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
        </el-form-item>
        <el-form-item label="是否缴费" prop="isFeePayed">
          <el-select
            v-model="searchFormData.isFeePayed"
            clearable
            fit-input-width
            placeholder="全部"
            class="!w-[120px]"
            @change="handleQuery"
          >
            <el-option key="`已缴费`" label="已缴费" value="已缴费" />
            <el-option key="`未缴费`" label="未缴费" value="未缴费" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery"
            ><i-ep-search />搜索</el-button
          >
          <el-button @click="resetQuery"><i-ep-close />重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <el-card shadow="never" class="table-container">
      <template #header>
        <div v-hasPerm="['case:message:handle']" class="flex justify-between">
          <div>
            <el-button
              type="warning"
              :disabled="items.length === 0"
              @click="handleBatchIgnore()"
              ><i-ep-remove />忽略</el-button
            >
            <el-button
              type="warning"
              :disabled="items.length === 0"
              @click="handleBatchConfirm()"
              ><i-ep-remove />确认</el-button
            >
          </div>
        </div>
      </template>
      <el-table
        v-loading="loading"
        :data="pageData"
        max-height="800"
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
              :href="appendFilePath(scope.row.ossKey)"
              >{{ scope.row.filename }}</el-link
            >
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
          prop="createTime"
          min-width="100"
        />
        <el-table-column
          v-hasPerm="['case:message:handle']"
          label="操作"
          align="center"
          fixed="right"
          width="200"
        >
          <template #default="scope">
            <el-button
              type="primary"
              link
              size="small"
              @click="openDialog(scope.row)"
              ><i-ep-edit />处理</el-button
            >
            <el-button
              type="primary"
              link
              size="small"
              @click="handleIgnore(scope.row)"
              ><i-ep-remove />忽略</el-button
            >
            <el-button
              type="primary"
              link
              size="small"
              @click="handleDelete(scope.row)"
              ><i-ep-delete />重置</el-button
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
import { IFileSearch, IFileInfo } from "@/api/case/scan-doc/types";
import { getList } from "@/api/case/scan-doc";
import EditDialog from "./components/edit-dialog.vue";
import { Document } from "@element-plus/icons-vue";
import { OptionVO } from "@/api/case/misc/types";
import {
  deleteRecord,
  batchIgoreRecords,
  batchConfirmRecords,
  phoneNameDistribution,
  createUserNameDistribution,
  lastEditUserNameDistribution,
} from "@/api/case/scan-doc";
import { appendFilePath } from "@/utils/index";

// 搜索数据
const searchFormRef = ref(ElForm);

const searchFormDataOrg = reactive<IFileSearch>({
  pageNum: 1,
  pageSize: 10,
  state: "",
});
const searchFormDataReactive = useStorage(
  "fileSearchFormData",
  searchFormDataOrg
);
const searchFormData = searchFormDataReactive.value;

const dateTimeRange = ref("");

// 表单数据
const pageData = ref<IFileInfo[]>();
// 表格加载状态
const loading = ref(false);
const phoneNameOptions = ref<OptionVO[]>();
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

watch(dateTimeRange, (newVal) => {
  if (newVal) {
    searchFormData.startTime = newVal[0];
    searchFormData.endTime = newVal[1] + " 23:59:59";
  } else {
    searchFormData.startTime = undefined;
    searchFormData.endTime = undefined;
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

  const json_query_params = JSON.stringify(searchFormData);

  let copiedQueryParams = JSON.parse(json_query_params);
  copiedQueryParams.phoneName = undefined;
  phoneNameDistribution(copiedQueryParams).then(({ data }) => {
    phoneNameOptions.value = data;
  });

  copiedQueryParams = JSON.parse(json_query_params);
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
  searchFormData.pageNum = 1;
  searchFormData.keywords = undefined;
  searchFormData.idStart = undefined;
  searchFormData.idEnd = undefined;
  searchFormData.hasUrl = undefined;
  searchFormData.state = undefined;
  searchFormData.hasCaseNumber = undefined;
  dateTimeRange.value = "";
  searchFormData.startTime = undefined;
  searchFormData.endTime = undefined;
  handleQuery();
}

// 选中行
function handleSelectionChange(selection: any) {
  items.value = selection;
}

function handleIgnore(smsEntranceVO: IFileInfo) {
  if (smsEntranceVO.smsId) {
    batchIgnore([smsEntranceVO.smsId]);
  }
}

// 批量忽略
function handleBatchIgnore() {
  if (!items.value) {
    ElMessage.warning("请勾选");
    return;
  }

  const ids: number[] = items.value.map((item: any) => item.smsId);
  batchIgnore(ids);
}

// 批量忽略
function batchIgnore(ids: number[]) {
  ElMessageBox.confirm("确认忽略选中的记录?", "警告", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  }).then(function () {
    batchIgoreRecords(ids).then(() => {
      ElMessage.success("处理成功");
      handleQuery();
    });
  });
}

// 批量确认
function handleBatchConfirm() {
  if (!items.value) {
    ElMessage.warning("请勾选");
    return;
  }

  ElMessageBox.confirm("确认处理选中的记录?", "警告", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  }).then(function () {
    batchConfirmRecords(items.value).then(() => {
      ElMessage.success("处理成功");
      handleQuery();
    });
  });
}

function handleDelete(smsEntranceVO: IFileInfo) {
  if (!smsEntranceVO.id) {
    ElMessage.warning("没有处理记录，无需重置状态。");
    return;
  }

  ElMessageBox.confirm("确认重置处理状态，清空短信处理记录?", "警告", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  }).then(() => {
    if (smsEntranceVO.id) {
      deleteRecord(smsEntranceVO.id).then(() => {
        ElMessage.success("删除成功");
        handleQuery();
      });
    }
  });
}

function openDialog(row?: IFileInfo) {
  if (row) {
    dialog.visible = true;
    dialog.title = "文书处理";
    dialog.record = row;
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
});
</script>
@/api/case/scan-doc/types@/api/case/scan-doc@/api/case/scan-doc
