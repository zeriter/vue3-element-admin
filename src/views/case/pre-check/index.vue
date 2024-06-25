<script lang="ts" setup>
import { nextTick, reactive, ref } from "vue";
import { AnswerForm, AnswerPageQuery, AnswerVO } from "@/api/case/answer/types";
import {
  doDelete,
  getAnswerUserIdOption,
  getDetail,
  getLabelOption,
  getList,
} from "@/api/case/answer";
import editDialog from "./components/edit-dialog.vue";

defineOptions({
  name: "Repayment",
  inheritAttrs: false,
});

const state = reactive<any>({
  loading: false,
  removeIds: [],
  total: 0,
  dataField: [
    { prop: "ID", label: "ID", width: 60 },
    { prop: "people", label: "上传人" },
    { prop: "time", label: "上传时间" },
    { prop: "fileName", label: "文件名" },
    { prop: "fileSize", label: "文件大小" },
    { prop: "row", label: "行数" },
    { prop: "beigao", label: "去重后被告人数" },
    { prop: "jindu", label: "筛查进度" },
    { prop: "download", label: "下载" },
  ],
  data: [],
  handleQuery: function () {
    /*this.loading = true;
    getList(queryParams)
      .then(({ data }) => {
        this.data = data.list;
        this.total = data.total;
      })
      .finally(() => {
        this.loading = false;
      });*/
  },
  resetQuery: function () {
    queryFormRef.value.resetFields();
    queryParams.pageNum = 1;
    nextTick(() => {
      state.handleQuery();
    });
  },
  handleSelectionChange: function (selection: any) {
    this.removeIds = selection.map((item: any) => item.id);
  },
});

const queryFormRef = ref(ElForm); // 查询表单
// AnswerPageQuery
const queryParams = reactive<any>({
  pageNum: 1,
  pageSize: 10,
});
const selectOptions = reactive<any>({
  peopleOption: [],
  uploadDateRange: "",
  getLabelOptionFun: function () {
    getLabelOption().then((res) => {
      this.labelOption = res.data.map((item: any) => ({
        name: item.name,
        count: item.count,
      }));
    });
  },
  getAnswerUserIdOptionFun: function () {
    getAnswerUserIdOption(queryParams).then(({ data }) => {
      this.UserNameOption = data;
    });
  },
  getAll: function () {
    this.getLabelOptionFun();
  },
});
// selectOptions.getAll();

watch(
  () => selectOptions.uploadDateRange,
  (newVal) => {
    if (newVal) {
      queryParams.startTime = newVal[0];
      queryParams.endTime = newVal[1];
    } else {
      queryParams.startTime = "";
      queryParams.endTime = "";
    }
  }
);

// 弹窗对象
const feeDialog = reactive<{
  visible: boolean;
  title: string;
  record: AnswerForm | null;
}>({
  visible: false,
  title: "",
  record: null,
});

/** 行选中 */
/*function handleSelectionChange(selection: any) {
  state.removeIds = selection.map((item: any) => item.id);
}*/

// 打开弹窗
function openFeeDialog(row?: AnswerVO) {
  if (row) {
    feeDialog.title = "修改接听登记";
    selectOptions.uploadDateRange = "";
    getDetail(row.id).then(({ data }) => {
      feeDialog.record = Object.assign({}, feeDialog.record, row, data);
    });
  } else {
    feeDialog.title = "录入接听登记";
  }
  feeDialog.visible = true;
}

function handleFeeDialogSuccess() {
  state.handleQuery();
}

function handleFeeDialogClose() {
  feeDialog.record = null;
}

function handleDelete(id?: number) {
  const repaymentIds = [id || state.removeIds].join(",");
  if (!repaymentIds) {
    ElMessage.warning("请勾选删除项");
    return;
  }

  ElMessageBox.confirm("确认删除该条目?", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
    title: "警告",
  }).then(function () {
    doDelete(repaymentIds).then(() => {
      ElMessage.success("删除成功");
      state.handleQuery();
    });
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
  state.handleQuery();
  let openId =
    getCurrentInstance()?.appContext.config.globalProperties.$route.query
      .openId;
  if (!!openId) {
    getDetail(Number(openId)).then(({ data }) => {
      feeDialog.record = Object.assign({}, feeDialog.record, data);
      feeDialog.title = "修改接听登记";
      feeDialog.visible = true;
    });
  }
});
</script>

<template>
  <div class="app-container">
    <div class="search-container">
      <el-form ref="queryFormRef" :inline="true" :model="queryParams">
        <el-form-item label="文件名" prop="fileName">
          <el-input v-model="queryParams.fileName" clearable />
        </el-form-item>
        <el-form-item label="上传人" prop="people">
          <el-select v-model="queryParams.people" class="!w-[150px]" clearable>
            <el-option
              v-for="i in selectOptions.peopleOption"
              :key="i.value"
              v-bind="i"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="上传日期">
          <el-date-picker
            v-model="selectOptions.uploadDateRange"
            end-placeholder="截止时间"
            range-separator="~"
            start-placeholder="开始时间"
            type="daterange"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="state.handleQuery()">
            <i-ep-search />
            搜索
          </el-button>
          <el-button @click="state.resetQuery()">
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
            上传
          </el-button>
        </div>
      </template>
      <el-table
        ref="dataTableRef"
        v-loading="state.loading"
        :data="state.data"
        :height="tableHeight"
        sticky
        @selection-change="
          (selection) => state.handleSelectionChange(selection)
        "
      >
        <el-table-column align="center" type="selection" width="50" />
        <el-table-column
          v-for="i in state.dataField"
          :key="i.prop"
          align="center"
          v-bind="i"
        >
          <template v-if="!!i.slot" #default="{ row }">
            <el-tooltip
              v-if="i.slot == 'callDemands'"
              :content="row.callDemands"
              effect="dark"
              placement="left"
              popper-class="custom_tooltip"
              trigger="click"
            >
              <div class="text-ellipsis">{{ row.callDemands }}</div>
            </el-tooltip>
            <el-popover
              v-else-if="i.slot == 'caseInfo'"
              placement="bottom"
              :width="300"
              trigger="click"
            >
              <div>原告：{{ row.plaintiffName }}</div>
              <div>法院：{{ row.courtName }}</div>
              <div>律师：{{ row.lawyerName }}</div>
              <template #reference>
                <el-button
                  text
                  size="small"
                  style="color: #409eff; cursor: pointer"
                  >查看</el-button
                >
              </template>
            </el-popover>
          </template>
        </el-table-column>
        <el-table-column align="center" fixed="right" label="操作" width="150">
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
        v-if="state.total > 0"
        v-model:limit="queryParams.pageSize"
        v-model:page="queryParams.pageNum"
        v-model:total="state.total"
        @pagination="state.handleQuery()"
      />
    </el-card>

    <!-- 弹窗 -->
    <edit-dialog
      v-model:visible="feeDialog.visible"
      :handleClose="handleFeeDialogClose"
      :handleSuccess="handleFeeDialogSuccess"
      :record="feeDialog.record"
      :selectOptions="selectOptions"
      :title="feeDialog.title"
    />
  </div>
</template>

<style scoped>
.text-ellipsis {
  max-width: 200px; /* 根据需要调整宽度 */
  max-height: 65px;
  overflow: hidden;
  font-size: 12px;
  text-overflow: ellipsis;
  cursor: pointer; /* 设置鼠标指针为手型 */
}
</style>
