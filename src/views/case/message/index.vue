<template>
  <div class="app-container">
    <div class="search-container">
      <el-form ref="searchFormRef" :model="searchFormData" :inline="true">
        <el-form-item label="关键字" prop="keywords">
          <el-input
            v-model="searchFormData.keywords"
            placeholder="短信内容"
            clearable
            style="width: 250px"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item label="短信ID范围">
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
        <el-form-item label="认领状态" prop="processType">
          <el-radio-group
            v-model="searchFormData.processType"
            @change="handleQuery"
          >
            <el-radio-button label="不限" value="" />
            <el-radio-button label="未认领" value="未认领" />
            <el-radio-button label="已认领" value="已认领" />
            <el-radio-button label="已忽略" value="已忽略" />
          </el-radio-group>
        </el-form-item>
        <el-form-item label="处理状态" prop="state">
          <el-radio-group v-model="searchFormData.state" @change="handleQuery">
            <el-radio-button label="不限" value="" />
            <el-radio-button label="未处理" value="未处理" />
            <el-radio-button label="已处理" value="已处理" />
            <el-radio-button label="已忽略" value="已忽略" />
          </el-radio-group>
        </el-form-item>
        <el-form-item label="接收时间">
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
        <el-form-item label="包含链接" prop="hasUrl">
          <el-select
            v-model="searchFormData.hasUrl"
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
        <div class="flex justify-between">
          <div>
            <el-button
              type="warning"
              :disabled="removeIds.length === 0"
              @click="handleBatchIgnore()"
              ><i-ep-remove />批量忽略</el-button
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
        <el-table-column type="selection" width="30" align="center" />
        <el-table-column
          key="smsId"
          label="ID"
          align="center"
          prop="smsId"
          min-width="100"
          fixed="left"
        />
        <el-table-column
          key="processType"
          label="认领状态"
          align="center"
          prop="processType"
          min-width="100"
          fixed="left"
        />
        <el-table-column
          label="接收号码"
          align="center"
          prop="phoneNumber"
          width="80"
          fixed="left"
        >
          <template #default="scope">
            {{
              scope.row.phoneNumber.substring(
                0,
                scope.row.phoneNumber.length - 4
              )
            }}<el-text
              style="cursor: pointer; border-bottom: 1px dashed #000"
              @click="
                copyToClipboard(
                  scope.row.phoneNumber.substring(
                    scope.row.phoneNumber.length - 4
                  )
                )
              "
              >{{
                scope.row.phoneNumber.substring(
                  scope.row.phoneNumber.length - 4
                )
              }}</el-text
            >
          </template>
        </el-table-column>
        <el-table-column
          label="接收时间"
          align="center"
          prop="receiveTime"
          min-width="100"
        />
        <el-table-column
          label="内容"
          min-width="600"
          max-height="200px"
          align="left"
          prop="content"
        />
        <el-table-column label="案件ID" align="center" prop="caseId" />
        <el-table-column
          label="文书"
          align="center"
          prop="attachments"
          min-width="100"
        >
          <template #default="scope">
            <div style="max-height: 200px" align="left">
              <div
                style="display: block"
                v-for="attachment in scope.row.attachments"
                :key="attachment.id"
              >
                <el-link
                  style="white-space: nowrap"
                  :icon="Document"
                  type="primary"
                  target="_blank"
                  :href="attachment.url"
                  >{{ attachment.type }}</el-link
                >
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column
          label="接收手机"
          align="center"
          prop="phoneName"
          min-width="100"
        />
        <el-table-column
          label="发送号码"
          align="center"
          prop="sendPhoneNumber"
          min-width="100"
        />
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

        <el-table-column label="操作" align="center" fixed="right" width="200">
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
import { IMessageSearch, IMessageInfo } from "@/api/case/message/types";
import { getList } from "@/api/case/message";
import EditDialog from "./components/edit-dialog.vue";
import { Document } from "@element-plus/icons-vue";
import {
  updateRecord,
  addRecord,
  deleteRecord,
  batchIgoreRecords,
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

// 表单数据
const pageData = ref<IMessageInfo[]>();
// 表格加载状态
const loading = ref(false);
// 操作删除的记录id
const removeIds = ref([]);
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

function resetQuery() {
  searchFormData.pageNum = 1;
  searchFormData.keywords = undefined;
  searchFormData.idStart = undefined;
  searchFormData.idEnd = undefined;
  searchFormData.hasUrl = undefined;
  searchFormData.state = undefined;
  searchFormData.hasCaseNumber = undefined;
  searchFormData.processType = "";
  dateTimeRange.value = "";
  searchFormData.startTime = undefined;
  searchFormData.endTime = undefined;
  handleQuery();
}

// 选中行
function handleSelectionChange(selection: any) {
  removeIds.value = selection.map((item: any) => item.smsId);
}

function handleIgnore(smsEntranceVO: IMessageInfo) {
  smsEntranceVO.state = "已忽略";
  let submitAction = smsEntranceVO.id ? updateRecord : addRecord;
  submitAction(smsEntranceVO).then(() => {
    ElMessage.success("忽略成功");
    handleQuery();
  });
}

// 批量忽略
function handleBatchIgnore() {
  const ids = removeIds.value as number[];
  if (!ids) {
    ElMessage.warning("请勾选忽略项");
    return;
  }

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

function handleDelete(smsEntranceVO: IMessageInfo) {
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

function openDialog(row?: IMessageInfo) {
  if (row) {
    dialog.visible = true;
    dialog.title = "短信录入";
    dialog.record = row;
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

onMounted(() => {
  handleQuery();
});
</script>
