<template>
  <div class="app-container">
    <div class="search-container">
      <el-form ref="searchFormRef" :inline="true" :model="searchFormData">
        <el-form-item label="关键字" prop="keywords">
          <el-input
            v-model="searchFormData.keywords"
            clearable
            placeholder="短信内容"
            style="width: 250px"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item label="短信ID范围">
          <span>从</span>
          <el-input
            v-model="searchFormData.idStart"
            clearable
            placeholder="id"
            style="width: 80px; margin-right: 5px; margin-left: 5px"
            @keyup.enter="handleQuery"
          />
          <span>到</span>
          <el-input
            v-model="searchFormData.idEnd"
            clearable
            placeholder="id"
            style="width: 80px; margin-right: 5px; margin-left: 5px"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item label="认领状态" prop="processType">
          <el-radio-group
            v-model="searchFormData.processType"
            @change="handleQuery"
          >
            <el-radio-button label="不限" value="" />
            <el-radio-button label="未认领" value="未认领" />
            <el-radio-button label="已系统认领" value="已系统认领" />
            <el-radio-button label="已人工认领" value="已人工认领" />
            <el-radio-button label="已忽略" value="已忽略" />
          </el-radio-group>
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
        <el-form-item label="接收手机" prop="phoneName">
          <el-select
            v-model="searchFormData.phoneName"
            class="!w-[200px]"
            clearable
            filterable
            placeholder="全部"
            @change="handleQuery"
          >
            <el-option
              v-for="item in phoneNameOptions"
              :key="item.name"
              :label="`${item.name}（${item.count}案）`"
              :value="item.name ? item.name : ''"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="处理人" prop="createUserName">
          <el-select
            v-model="searchFormData.createUserName"
            class="!w-[200px]"
            clearable
            filterable
            placeholder="全部"
            @change="handleQuery"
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
            class="!w-[200px]"
            clearable
            filterable
            placeholder="全部"
            @change="handleQuery"
          >
            <el-option
              v-for="item in lastEditUserNameOptions"
              :key="item.name"
              :label="`${item.name ? item.name : '未设置'}（${item.count}案）`"
              :value="item.name ? item.name : '未设置'"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="接收时间">
          <el-date-picker
            v-model="dateTimeRange"
            class="!w-[240px]"
            end-placeholder="截止时间"
            range-separator="~"
            start-placeholder="开始时间"
            type="daterange"
            value-format="YYYY-MM-DD"
            @change="handleQuery()"
          />
        </el-form-item>
        <el-form-item label="处理时间">
          <el-date-picker
            v-model="updateTimeRange"
            class="!w-[300px]"
            end-placeholder="截止时间"
            range-separator="~"
            start-placeholder="开始时间"
            type="daterange"
            value-format="YYYY-MM-DD"
            @change="handleQuery()"
          />
        </el-form-item>
        <el-form-item label="包含链接" prop="hasUrl">
          <el-select
            v-model="searchFormData.hasUrl"
            class="!w-[120px]"
            clearable
            fit-input-width
            placeholder="全部"
            @change="handleQuery"
          >
            <el-option key="`是`" label="是" value="是" />
            <el-option key="`否`" label="否" value="否" />
          </el-select>
        </el-form-item>
        <el-form-item label="包含案号" prop="hasCaseNumber">
          <el-select
            v-model="searchFormData.hasCaseNumber"
            class="!w-[120px]"
            clearable
            fit-input-width
            placeholder="全部"
            @change="handleQuery"
          >
            <el-option key="`是`" label="是" value="是" />
            <el-option key="`否`" label="否" value="否" />
          </el-select>
        </el-form-item>
        <el-form-item label="已关联案件" prop="hasCaseId">
          <el-select
            v-model="searchFormData.hasCaseId"
            class="!w-[120px]"
            clearable
            fit-input-width
            placeholder="全部"
            @change="handleQuery"
          >
            <el-option key="`是`" label="是" value="是" />
            <el-option key="`否`" label="否" value="否" />
          </el-select>
        </el-form-item>

        <el-form-item label="缴费原因" prop="opsFeeType">
          <el-select
            v-model="searchFormData.opsFeeType"
            class="!w-[120px]"
            clearable
            fit-input-width
            placeholder="全部"
            @change="handleQuery"
          >
            <el-option key="`未设置`" label="未设置" value="未设置" />
            <el-option key="`受理费`" label="受理费" value="受理费" />
            <el-option key="`保全费`" label="保全费" value="保全费" />
            <el-option key="`公告费`" label="公告费" value="公告费" />
            <el-option key="`其他`" label="其他" value="其他" />
          </el-select>
        </el-form-item>
        <el-form-item label="缴费状态" prop="isFeePayed">
          <el-select
            v-model="searchFormData.isFeePayed"
            class="!w-[120px]"
            clearable
            fit-input-width
            placeholder="全部"
            @change="handleQuery"
          >
            <el-option key="`已缴费`" label="已缴费" value="已缴费" />
            <el-option key="`待缴费`" label="待缴费" value="待缴费" />
            <el-option key="`忽略`" label="忽略" value="忽略" />
          </el-select>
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

    <el-card class="table-container" shadow="never">
      <template #header>
        <div v-hasPerm="['case:message:handle']" class="flex justify-between">
          <div>
            <el-button
              :disabled="items.length === 0"
              type="warning"
              @click="handleBatchIgnore()"
            >
              <i-ep-remove />
              忽略
            </el-button>
            <el-button
              :disabled="items.length === 0"
              type="warning"
              @click="handleBatchConfirm()"
            >
              <i-ep-success-filled />
              确认
            </el-button>
          </div>
        </div>
      </template>
      <el-table
        ref="tableRef"
        v-loading="loading"
        :data="pageData"
        :height="tableHeight"
        fixed
        @selection-change="handleSelectionChange"
      >
        <el-table-column align="center" type="selection" width="30" />
        <el-table-column
          key="smsId"
          align="center"
          fixed="left"
          label="ID"
          min-width="100"
          prop="smsId"
        />
        <el-table-column
          key="processType"
          align="center"
          fixed="left"
          label="认领状态"
          min-width="100"
          prop="processType"
        />
        <el-table-column
          align="center"
          fixed="left"
          label="接收手机"
          prop="phoneNumber"
          width="170"
        >
          <template #default="scope">
            {{
              scope.row.phoneName.substring(0, scope.row.phoneName.length - 4)
            }}
            <br />
            <el-popover
              :content="scope.row.phoneNumber"
              :width="200"
              placement="top-start"
              title="完整手机号"
              trigger="hover"
            >
              <template #reference>
                <el-text
                  style="cursor: pointer; border-bottom: 1px dashed #000"
                  @click="
                    copyToClipboard(
                      scope.row.phoneName.substring(
                        scope.row.phoneName.length - 4
                      )
                    )
                  "
                  >{{
                    scope.row.phoneName.substring(
                      scope.row.phoneName.length - 4
                    )
                  }}
                </el-text>
              </template>
            </el-popover>
          </template>
        </el-table-column>
        <el-table-column
          align="center"
          label="接收时间"
          min-width="100"
          prop="receiveTime"
        />
        <el-table-column
          align="left"
          label="内容"
          max-height="200px"
          min-width="600"
          prop="content"
        />
        <el-table-column
          align="center"
          label="自动匹配结果"
          min-width="150"
          prop="predictedCaseId"
        >
          <template #default="scope">
            <div v-if="scope.row.predictedCaseId">
              <div>
                <span style="font-weight: bold">{{
                  scope.row.predictedCaseDefendantName
                }}</span>
                <span
                  style="
                    margin-right: 5px;
                    margin-left: 5px;
                    font-weight: lighter;
                  "
                  >|</span
                >{{ scope.row.predictedCaseId }}
              </div>
              <div>
                <span>{{ scope.row.predictedCaseCourtName }}</span>
              </div>
            </div>
            <div v-else-if="scope.row.predictedCaseLawyerName">
              <span>{{ scope.row.predictedCaseLawyerName }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column
          align="center"
          label="已关联案件"
          min-width="150"
          prop="caseId"
        >
          <template #default="scope">
            <div v-if="scope.row.caseId">
              <div>
                <span style="font-weight: bold">{{
                  scope.row.opsDefendant
                }}</span>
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
                <span>{{ scope.row.opsCourtName }}</span>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column
          align="center"
          label="文书"
          min-width="100"
          prop="attachments"
        >
          <template #default="scope">
            <div align="left" style="max-height: 200px">
              <div
                v-for="attachment in scope.row.attachments"
                :key="attachment.id"
                style="display: block"
              >
                <el-link
                  :href="attachment.url"
                  :icon="Document"
                  style="white-space: nowrap"
                  target="_blank"
                  type="primary"
                  >{{ attachment.type }}
                </el-link>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column
          align="center"
          label="发送号码"
          min-width="100"
          prop="sendPhoneNumber"
        />
        <el-table-column
          align="center"
          label="处理状态"
          prop="state"
          width="80"
        >
          <template #default="scope">
            <span>{{ scope.row.state || "未处理" }}</span>
          </template>
        </el-table-column>
        <el-table-column
          align="center"
          label="缴费状态"
          prop="isFeePayed"
          width="80"
        />
        <el-table-column
          align="center"
          label="处理人"
          min-width="100"
          prop="createUserName"
        />
        <el-table-column
          align="center"
          label="审核人"
          min-width="100"
          prop="lastEditUserName"
        />
        <el-table-column
          align="center"
          label="处理时间"
          min-width="100"
          prop="updateTime"
        />
        <el-table-column
          align="center"
          label="备注"
          min-width="100"
          prop="opsRemark"
        />
        <el-table-column
          v-hasPerm="['case:message:handle']"
          align="center"
          fixed="right"
          label="操作"
          width="150"
        >
          <template #default="scope">
            <div>
              <el-button
                link
                size="small"
                type="primary"
                @click="openDialog(scope.row)"
              >
                <i-ep-edit />
                处理
              </el-button>
              <el-button
                link
                size="small"
                type="primary"
                @click="handleIgnore(scope.row)"
              >
                <i-ep-remove />
                忽略
              </el-button>
            </div>
            <div>
              <el-button
                link
                size="small"
                type="primary"
                @click="handlePending(scope.row)"
              >
                <i-ep-promotion />
                待定
              </el-button>
              <el-button
                link
                size="small"
                type="primary"
                @click="handleDelete(scope.row)"
              >
                <i-ep-delete />
                重置
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <pagination
        v-if="total > 0"
        v-model:limit="searchFormData.pageSize"
        v-model:page="searchFormData.pageNum"
        v-model:total="total"
        :page-sizes="[10, 20, 50, 100]"
        @pagination="handleQuery"
      />
    </el-card>

    <!-- 弹窗 -->
    <edit-dialog
      v-model:visible="dialog.visible"
      :handleClose="handleDialogClose"
      :handleSuccess="handleDialogSuccess"
      :record="dialog.record"
      :title="dialog.title"
    />
  </div>
</template>

<script lang="ts" setup>
import { reactive, ref, watch, onMounted } from "vue";
import { IMessageSearch, IMessageInfo } from "@/api/case/message/types";
import { getList } from "@/api/case/message";
import EditDialog from "./components/edit-dialog.vue";
import { Document } from "@element-plus/icons-vue";
import { OptionVO } from "@/api/case/misc/types";
import {
  updateRecord,
  addRecord,
  deleteRecord,
  batchIgoreRecords,
  batchConfirmRecords,
  phoneNameDistribution,
  createUserNameDistribution,
  lastEditUserNameDistribution,
} from "@/api/case/message";

// 搜索数据
const searchFormRef = ref(ElForm);

const searchFormDataOrg = reactive<IMessageSearch>({
  pageNum: 1,
  pageSize: 10,
  state: "",
  processType: "",
});
const searchFormDataReactive = useStorage("searchFormData", searchFormDataOrg);
const searchFormData = searchFormDataReactive.value;

const dateTimeRange = ref("");
const updateTimeRange = ref("");

// 表单数据
const pageData = ref<IMessageInfo[]>();
// 表格加载状态
const loading = ref(false);
const phoneNameOptions = ref<OptionVO[]>();
const createUserNameOptions = ref<OptionVO[]>();
const lastEditUserNameOptions = ref<OptionVO[]>();

//选中的短信
const items = ref<IMessageInfo[]>([]);
// 数据总数
const total = ref(0);
// 外层弹窗对象
const dialog = reactive<{
  visible: boolean;
  title: string;
  record: IMessageInfo | null;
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

watch(updateTimeRange, (newVal) => {
  if (newVal) {
    searchFormData.updateStartTime = newVal[0];
    searchFormData.updateEndTime = newVal[1] + " 23:59:59";
  } else {
    searchFormData.updateStartTime = undefined;
    searchFormData.updateEndTime = undefined;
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
  searchFormRef.value.resetFields();
  searchFormRef.value.clearValidate();
  searchFormData.pageNum = 1;

  dateTimeRange.value = "";
  updateTimeRange.value = "";
  searchFormData.keywords = undefined;
  searchFormData.idStart = undefined;
  searchFormData.idEnd = undefined;
  searchFormData.processType = "";
  searchFormData.state = undefined;
  searchFormData.hasCaseNumber = undefined;
  searchFormData.phoneName = undefined;
  searchFormData.startTime = undefined;
  searchFormData.endTime = undefined;
  searchFormData.updateStartTime = undefined;
  searchFormData.updateEndTime = undefined;
  searchFormData.hasCaseId = undefined;
  searchFormData.hasUrl = undefined;
  searchFormData.createUserName = undefined;
  searchFormData.lastEditUserName = undefined;
  // searchFormData.opsFeeType = undefined;
  searchFormData.isFeePayed = undefined;
  handleQuery();
}

// 选中行
function handleSelectionChange(selection: any) {
  items.value = selection;
}

function handlePending(smsEntranceVO: IMessageInfo) {
  ElMessageBox.confirm("确认短信待定?", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
    title: "警告",
  }).then(function () {
    smsEntranceVO.state = "待定";
    let submitAction = smsEntranceVO.id ? updateRecord : addRecord;
    submitAction(smsEntranceVO).then(() => {
      ElMessage.success("操作成功");
      handleQuery();
    });
  });
}

function handleIgnore(smsEntranceVO: IMessageInfo) {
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

function handleDelete(smsEntranceVO: IMessageInfo) {
  if (!smsEntranceVO.id) {
    ElMessage.warning("没有处理记录，无需重置状态。");
    return;
  }
  let msg = smsEntranceVO?.opsCaseNumber
    ? `确认重置处理状态，并删除案号 ${smsEntranceVO?.opsCaseNumber} 和短信处理记录?`
    : "确认重置处理状态，清空短信处理记录?";
  ElMessageBox.confirm(msg, {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
    title: "警告",
  }).then(() => {
    if (smsEntranceVO.id) {
      deleteRecord(smsEntranceVO.id).then(() => {
        ElMessage.success("删除成功");
        handleQuery();
      });
    }
  });
}

function openDialog(row?: IMessageInfo) {
  if (row) {
    dialog.visible = true;
    dialog.title = "短信录入";
    dialog.record = Object.assign({}, row);
  }
}

function handleDialogSuccess(record: IMessageInfo | null) {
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

const tableHeight = ref(550);
const tableRef = ref<any>({});
onMounted(() => {
  handleQuery();
  tableHeight.value =
    window.innerHeight - tableRef.value.$el.offsetTop - 85 - 40 - 56;
  // 监听浏览器高度变化
  window.onresize = () => {
    tableHeight.value =
      window.innerHeight - tableRef.value.$el.offsetTop - 85 - 40 - 56;
  };
});
</script>
