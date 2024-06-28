<template>
  <div class="app-container">
    <div class="search-container">
      <el-form ref="queryFormRef" inline :model="queryParams">
        <el-form-item label="文件名" prop="fileName">
          <el-input
            v-model="queryParams.fileName"
            clearable
            class="!w-[200px]"
          />
        </el-form-item>
        <el-form-item label="上传人" prop="uploader">
          <el-select
            v-model="queryParams.uploader"
            class="!w-[150px]"
            clearable
          >
            <el-option
              v-for="i in selectOptions.uploaderOption"
              :key="i.name"
              :label="i.name"
              :value="i.name"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="上传日期" prop="uploadDateRange">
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
        <el-table-column
          v-for="i in state.dataField"
          :key="i.prop"
          v-bind="i"
          align="center"
        />
        <el-table-column align="center" fixed="right" label="操作" width="80">
          <template #default="{ row }">
            <a
              class="a-ellipsis"
              :href="row.fileUrl"
              target="_blank"
              v-show="row.completeLine / row.fileLine == 1"
              >下载</a
            >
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
      :record="feeDialog.record"
      :selectOptions="selectOptions"
      :title="feeDialog.title"
    />
    <!--    :handleSuccess="handleFeeDialogSuccess"-->
  </div>
</template>

<script lang="ts" setup>
import { nextTick, reactive, ref } from "vue";
import {
  PreCheckForm,
  PreCheckPageQuery,
  PreCheckVO,
} from "@/api/case/pre-check/types";
import { getList, uploader } from "@/api/case/pre-check";
import editDialog from "./components/edit-dialog.vue";

defineOptions({
  name: "PreCheck",
  inheritAttrs: false,
});
let setinter: any;
const queryFormRef = ref(ElForm); // 查询表单
const queryParams = reactive<PreCheckPageQuery>({
  pageNum: 1,
  pageSize: 10,
});

const state = reactive<any>({
  loading: false,
  removeIds: [],
  total: 0,
  dataField: [
    { prop: "id", label: "ID", width: 60 },
    { prop: "uploader", label: "上传人", width: 120 },
    { prop: "uploadTime", label: "上传时间" },
    { prop: "fileName", label: "文件名" },
    { prop: "beigao", label: "去重后被告人数" },
    {
      prop: "jindu",
      label: "筛查进度",
      formatter: (row: any) => {
        return (
          Math.round((row.completeLine / row.fileLine) * 100) +
          "%" +
          `（${row.completeLine}/${row.fileLine}）`
        );
      },
    },
  ],
  data: [],
  handleQuery: function () {
    this.loading = true;
    getList(queryParams)
      .then(({ data }) => {
        this.data = data.list;
        this.total = data.total;
        clearInterval(setinter);
        setinter = setInterval(() => {
          (reflashPage() && state.handleQuery()) || clearInterval(setinter);
        }, 1000 * 5);
      })
      .finally(() => {
        this.loading = false;
      });
  },
  resetQuery: function () {
    queryFormRef.value.resetFields();
    selectOptions.uploadDateRange = "";
    queryParams.pageNum = 1;
    nextTick(() => {
      state.handleQuery();
    });
  },
  handleSelectionChange: function (selection: any) {
    this.removeIds = selection.map((item: any) => item.id);
  },
});

const selectOptions = reactive<any>({
  uploaderOption: [],
  uploadDateRange: "",
  getUploaderOptionFun: function () {
    uploader(queryParams).then(({ data }) => {
      this.uploaderOption = data;
    });
  },
  getAll: function () {
    this.getUploaderOptionFun();
  },
});
selectOptions.getAll();

watch(
  () => selectOptions.uploadDateRange,
  (newVal) => {
    if (newVal) {
      queryParams.startTime = newVal[0];
      queryParams.endTime = newVal[1];
    } else {
      queryParams.startTime = undefined;
      queryParams.endTime = undefined;
    }
  }
);

const reflashPage = () => {
  return state.data.some((item: any) => {
    return item.completeLine / item.fileLine !== 1;
  });
};

// 弹窗对象
const feeDialog = reactive<{
  visible: boolean;
  title: string;
  record: PreCheckForm | null;
}>({
  visible: false,
  title: "",
  record: null,
});

// 打开弹窗
function openFeeDialog(row?: PreCheckVO) {
  feeDialog.title = "录入接听登记";
  feeDialog.visible = true;
}

function handleFeeDialogSuccess() {
  state.handleQuery();
}

function handleFeeDialogClose() {
  feeDialog.record = null;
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
});

defineExpose({
  state,
});
</script>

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
