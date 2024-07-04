<template>
  <div class="app-container">
    <div class="search-container">
      <el-form ref="queryFormRef" inline :model="queryParams">
        <el-form-item label="类型" prop="letterNumberType">
          <el-select
            v-model="queryParams.letterNumberType"
            class="!w-[150px]"
            clearable
          >
            <el-option
              v-for="i in selectOptions.letterNumberTypeOption"
              :key="i.value"
              :label="i.label"
              :value="i.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" prop="numStatus">
          <el-select
            v-model="queryParams.numStatus"
            class="!w-[150px]"
            clearable
          >
            <el-option
              v-for="i in selectOptions.numStatusOption"
              :key="i.value"
              :label="i.label"
              :value="i.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="所函号" prop="levelNumStr">
          <el-input v-model="queryParams.levelNumStr" clearable />
        </el-form-item>
        <el-form-item label="原告/委托人" prop="plaintiff">
          <el-select
            v-model="queryParams.plaintiff"
            class="!w-[150px]"
            clearable
            @change="(value)=>{state.plaintiffId = selectOptions.plaintiffOption.find((item:any)=>item.name === value)?.id}"
          >
            <el-option
              v-for="i in selectOptions.plaintiffOption"
              :key="i.name"
              :label="i.name"
              :value="i.name"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="批次" prop="batchId">
          <el-select v-model="queryParams.batchId" class="!w-[150px]" clearable>
            <el-option
              v-for="i in selectOptions.batchNameOption"
              :key="i.id"
              :label="i.name"
              :value="i.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="申请日期" prop="applicantDate">
          <el-date-picker
            v-model="selectOptions.applicantDate"
            end-placeholder="截止时间"
            range-separator="~"
            start-placeholder="开始时间"
            type="daterange"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="生效日期" prop="successTime">
          <el-date-picker
            v-model="selectOptions.successTime"
            end-placeholder="截止时间"
            range-separator="~"
            start-placeholder="开始时间"
            type="daterange"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="申请人" prop="applicant">
          <el-select
            v-model="queryParams.applicant"
            class="!w-[150px]"
            clearable
          >
            <el-option
              v-for="i in selectOptions.applicantOption"
              :key="i.name"
              :label="i.name"
              :value="i.name"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="操作人" prop="updateUserId">
          <el-select
            v-model="queryParams.updateUserId"
            class="!w-[150px]"
            filterable
            clearable
          >
            <el-option
              v-for="i in selectOptions.updateUserOption"
              :key="i.id"
              :label="i.name"
              :value="i.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="" prop="ifOvertime">
          <el-checkbox
            v-model="queryParams.ifOvertime"
            label="超时未生效函号"
            :true-value="1"
            :false-value="0"
          />
        </el-form-item>
        <el-form-item>
          <el-button
            type="primary"
            @click="state.handleQuery(state.nowFirstLevelNum)"
          >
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
        <el-button type="success" @click="opencreateDialog">
          <i-ep-plus />
          新增
        </el-button>
        <el-button type="primary" @click="exportFun">
          <i-ep-download />
          导出
        </el-button>
      </template>
      <el-tabs
        v-model="tabsName"
        type="border-card"
        @tab-change="tabsClick"
        closable
        @tab-remove="tabsRemove"
      >
        <el-tab-pane label="所函登记表（全）" name="first">
          <el-table
            border
            ref="dataTableRef"
            v-loading="state.loading"
            :data="state.data"
            :height="tableHeight"
            @selection-change="
              (selection) => state.handleSelectionChange(selection)
            "
            :cell-style="state.warningWord"
          >
            <el-table-column
              v-for="i in state.dataField"
              :key="i.prop"
              v-bind="i"
              align="center"
            >
              <template #default="{ row }">
                <template v-if="i.slot == 'defendant'">
                  <el-tooltip
                    effect="dark"
                    :content="row.defendant"
                    placement="left"
                    trigger="click"
                    popper-class="custom_tooltip"
                  >
                    <div class="text-ellipsis">{{ row.defendant }}</div>
                  </el-tooltip>
                </template>
                <template v-if="i.slot == 'firstLevelNumStr'">
                  <el-link
                    v-if="row.letterNumberType != 1"
                    type="primary"
                    @click="
                      state.handleQuery(row.firstLevelNum, row.firstLevelNumStr)
                    "
                    >{{ row.firstLevelNumStr }}
                  </el-link>
                  <div v-else>{{ row.firstLevelNumStr }}</div>
                </template>
                <template v-if="i.slot == 'fujian'">
                  <el-link
                    v-if="row.contractUrl"
                    :href="row.contractUrl"
                    :icon="Document"
                    style="white-space: nowrap"
                    target="_blank"
                    type="primary"
                    >合同
                  </el-link>
                  <el-link
                    v-if="row.letterUrl"
                    :href="row.letterUrl"
                    :icon="Document"
                    style="white-space: nowrap"
                    target="_blank"
                    type="primary"
                    >所函
                  </el-link>
                </template>
                <template v-else-if="i.slot == 'remark'">
                  <el-tooltip
                    effect="dark"
                    :content="row.remark"
                    placement="left"
                    trigger="click"
                    popper-class="custom_tooltip"
                  >
                    <div class="text-ellipsis">{{ row.remark }}</div>
                  </el-tooltip>
                </template>
              </template>
            </el-table-column>
            <el-table-column
              align="center"
              fixed="right"
              label="操作"
              width="140"
            >
              <template #default="{ row }">
                <el-button
                  type="primary"
                  link
                  @click="editDialogData.open(row)"
                >
                  <i-ep-edit />
                  编辑
                </el-button>
                <el-button
                  type="danger"
                  link
                  v-if="row.numStatus == 1"
                  @click="
                    changeLoseStatus({ id: row.id }).then(() =>
                      state.handleQuery(state.nowFirstLevelNum)
                    )
                  "
                >
                  <i-ep-delete />
                  作废
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane
          v-for="t in state.tabsList"
          :key="t.name"
          :label="t.label"
          :name="t.name"
        >
          <el-table
            border
            ref="dataTableRef"
            v-loading="state.loading"
            :data="state.data2"
            :height="tableHeight"
            @selection-change="
              (selection) => state.handleSelectionChange(selection)
            "
          >
            <el-table-column
              v-for="ii in state.dataField2"
              :key="ii.prop"
              v-bind="ii"
              align="center"
            >
              <template #default="{ row }">
                <template v-if="ii.slot == 'defendant'">
                  <el-tooltip
                    effect="dark"
                    :content="row.defendant"
                    placement="left"
                    trigger="click"
                    popper-class="custom_tooltip"
                  >
                    <div class="text-ellipsis">{{ row.defendant }}</div>
                  </el-tooltip>
                </template>
                <template v-else-if="ii.slot == 'fujian'">
                  <el-link
                    v-if="row.contractUrl"
                    :href="row.contractUrl"
                    :icon="Document"
                    style="white-space: nowrap"
                    target="_blank"
                    type="primary"
                    >合同
                  </el-link>
                  <el-link
                    v-if="row.letterUrl"
                    :href="row.letterUrl"
                    :icon="Document"
                    style="white-space: nowrap"
                    target="_blank"
                    type="primary"
                    >所函
                  </el-link>
                </template>
                <template v-else-if="ii.slot == 'remark'">
                  <el-tooltip
                    effect="dark"
                    :content="row.remark"
                    placement="left"
                    trigger="click"
                    popper-class="custom_tooltip"
                  >
                    <div class="text-ellipsis" style="max-width: 289px">
                      {{ row.remark }}
                    </div>
                  </el-tooltip>
                </template>
              </template>
            </el-table-column>
            <el-table-column
              align="center"
              fixed="right"
              label="操作"
              width="140"
            >
              <template #default="{ row }">
                <el-button
                  type="primary"
                  link
                  @click="editDialogData.open(row)"
                >
                  <i-ep-edit />
                  编辑
                </el-button>
                <el-button
                  type="danger"
                  link
                  v-if="row.numStatus == 1"
                  @click="
                    changeLoseStatus({ id: row.id }).then(() =>
                      state.handleQuery(state.nowFirstLevelNum)
                    )
                  "
                >
                  <i-ep-delete />
                  作废
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
      <pagination
        v-if="state.total > 0"
        v-model:limit="queryParams.pageSize"
        v-model:page="queryParams.pageNum"
        v-model:total="state.total"
        @pagination="state.handleQuery(state.nowFirstLevelNum)"
      />
    </el-card>

    <!-- 弹窗 -->
    <create-dialog
      v-model:visible="createDialogData.visible"
      :handleClose="handlecreateDialogClose"
      :record="createDialogData.record"
      :selectOptions="selectOptions"
      :title="createDialogData.title"
    />

    <edit-dialog
      v-model:visible="editDialogData.visible"
      :title="editDialogData.title"
      :record="editDialogData.record"
    />
  </div>
</template>

<script lang="ts" setup>
import { nextTick, reactive, ref } from "vue";
import { LetterForm, LetterPageQuery } from "@/api/operate/letter/types";
import {
  changeLoseStatus,
  exportDataApi,
  getApplicantOption,
  getList,
  getOperationOption,
  getPlaintiffOption,
} from "@/api/operate/letter";
import createDialog from "./components/create-dialog.vue";
import editDialog from "./components/edit-dialog.vue";
import { TabPaneName } from "element-plus";
import { listBatches, listSpvs } from "@/api/case/misc";
import { Document } from "@element-plus/icons-vue";

defineOptions({
  name: "Letter",
  inheritAttrs: false,
});

const queryFormRef = ref(ElForm); // 查询表单
const queryParams = reactive<LetterPageQuery>({
  pageNum: 1,
  pageSize: 10,
  levelType: 0,
  ifOvertime: 0,
});

const tabsName = ref("first");
const tabsClick = (name: TabPaneName) => {
  queryParams.levelType = name === "first" ? 0 : 1;
  if (name === "first") queryParams.firstLevelNum = undefined;
  const result = name === "first" ? undefined : name;
  state.handleQuery(result);
};
const tabsRemove = (name: TabPaneName) => {
  state.tabsList = state.tabsList.filter((i: any) => {
    return i.name !== name;
  });
  tabsName.value = "first";
  state.handleQuery();
};

const state = reactive<any>({
  loading: false,
  selectionRow: [],
  tabsList: [],
  nowFirstLevelNum: undefined,
  cacheFirstLevelNumStr: undefined,
  total: 0,
  dataField: [
    { type: "index", label: "序号", width: 60 },
    {
      prop: "firstLevelNumStr",
      label: "所函号",
      width: 220,
      slot: "firstLevelNumStr",
    },
    {
      prop: "plaintiff",
      label: "原告/委托人",
      minWidth: 200,
    },
    { prop: "defendant", label: "被告", slot: "defendant" },
    {
      prop: "numStatus",
      label: "状态",
      formatter: (row: any) =>
        selectOptions.numStatusOption.find((i: any) => i.value == row.numStatus)
          ?.label,
    },
    {
      prop: "letterNumberType",
      label: "类型",
      width: 110,
      formatter: (row: any) =>
        selectOptions.letterNumberTypeOption.find(
          (i: any) => i.value == row.letterNumberType
        )?.label,
    },
    { prop: "fujian", label: "附件", slot: "fujian" },
    { prop: "batchName", label: "批次", width: 160 },

    { prop: "applicant", label: "申请人", width: 90 },
    {
      prop: "applicantDate",
      label: "申请时间",
      width: 100,
      formatter: (row: any) => row.applicantDate?.replace("T", " "),
    },
    {
      prop: "successTime",
      label: "生效时间",
      width: 100,
      formatter: (row: any) => row.successTime?.replace("T", " "),
    },
    { prop: "updateUserName", label: "操作人" },
    {
      prop: "updateTime",
      label: "操作时间",
      width: 100,
      formatter: (row: any) => row.updateTime?.replace("T", " "),
    },
    { prop: "remark", label: "备注", slot: "remark" },
  ],
  dataField2: [
    { type: "index", label: "序号", width: 60 },
    { prop: "secondLevelNumStr", label: "所函号", width: 160 },
    { prop: "caseId", label: "案件ID", width: 100 },
    { prop: "plaintiff", label: "原告/委托人", minWidth: 200 },
    { prop: "defendant", label: "被告", width: 80, slot: "defendant" },
    {
      prop: "letterNumberType",
      label: "类型",
      width: 110,
      formatter: (row: any) =>
        selectOptions.letterNumberTypeOption.find(
          (i: any) => i.value == row.letterNumberType
        )?.label,
    },
    {
      prop: "numStatus",
      label: "状态",
      width: 100,
      formatter: (row: any) =>
        selectOptions.numStatusOption.find((i: any) => i.value == row.numStatus)
          .label,
    },
    { prop: "fujian", label: "附件", width: 80, slot: "fujian" },

    { prop: "applicant", label: "申请人", width: 90 },
    { prop: "updateUserName", label: "操作人" },
    {
      prop: "applicantDate",
      label: "申请时间",
      width: 100,
      formatter: (row: any) => row.applicantDate?.replace("T", " "),
    },
    {
      prop: "successTime",
      label: "生效时间",
      width: 100,
      formatter: (row: any) => row.successTime?.replace("T", " "),
    },
    { prop: "remark", label: "备注", slot: "remark" },
  ],
  data: [],
  data2: [],
  handleQuery: function (
    firstLevelNum: number,
    cacheFirstLevelNumStr?: string
  ) {
    this.loading = true;
    if (firstLevelNum) {
      queryParams.levelType = 1;
      queryParams.firstLevelNum = firstLevelNum;
      this.nowFirstLevelNum = firstLevelNum;
      this.cacheFirstLevelNumStr = cacheFirstLevelNumStr;
    } else {
      queryParams.levelType = 0;
      queryParams.firstLevelNum = undefined;
      this.nowFirstLevelNum = undefined;
      this.cacheFirstLevelNumStr = undefined;
    }
    getList(queryParams)
      .then(({ data }) => {
        if (queryParams.levelType == 0) {
          this.data = data.list;
        } else {
          if (
            !this.tabsList.length ||
            !this.tabsList.some((i: any) => i.name == this.nowFirstLevelNum)
          ) {
            this.tabsList.push({
              label: this.cacheFirstLevelNumStr,
              name: this.nowFirstLevelNum,
            });
          }
          tabsName.value = this.nowFirstLevelNum;
          this.data2 = data.list;
        }
        this.total = data.total;
      })
      .finally(() => {
        this.loading = false;
      });
  },
  resetQuery: function () {
    queryFormRef.value.resetFields();
    selectOptions.applicantDate = "";
    selectOptions.successTime = "";
    queryParams.pageNum = 1;
    nextTick(() => {
      state.handleQuery(this.nowFirstLevelNum);
    });
  },
  handleSelectionChange: function (selection: any) {
    this.selectionRow = selection.map((item: any) => item.id);
  },
  warningWord: function ({ row }: { row: any }) {
    let nowDate = new Date();
    let date = new Date(row.applicantDate);
    date.setTime(date.getTime() + 3600 * 1000 * 24 * 11);
    if (row.numStatus == 1 && nowDate >= date) {
      return { color: "red" };
    }
  },
});
const selectOptions = reactive<any>({
  letterNumberTypeOption: [
    { label: "合伙人用", value: 1 },
    { label: "自用（批量）", value: 2 },
    { label: "自用（单个）", value: 3 },
  ],
  numStatusOption: [
    { label: "已作废", value: 0 },
    { label: "已占用", value: 1 },
    { label: "已生效", value: 2 },
  ],
  plaintiffOption: [],
  plaintiffOption2: [],
  batchNameOption: [],
  applicantOption: [],
  updateUserOption: [],
  applicantDate: "",
  successTime: "",
  getCommonUseOptionFun: function () {
    listSpvs().then(({ data }) => {
      this.plaintiffOption2 = data;
    });
    listBatches().then(({ data }) => {
      this.batchNameOption = data;
    });
  },
  getApplicantOptionFun: function () {
    getApplicantOption(queryParams).then(({ data }) => {
      this.applicantOption = data;
    });
  },
  getPlaintiffOptionFun: function () {
    getPlaintiffOption(queryParams).then(({ data }) => {
      this.plaintiffOption = data;
    });
  },
  getOperationOptionFun: function () {
    getOperationOption(queryParams).then(({ data }) => {
      this.updateUserOption = data;
    });
  },
  getAll: function () {
    this.getCommonUseOptionFun();
    this.getPlaintiffOptionFun();
    this.getApplicantOptionFun();
    this.getOperationOptionFun();
  },
});
selectOptions.getAll();

watch(
  () => selectOptions.applicantDate,
  (newVal) => {
    if (newVal) {
      queryParams.applicantDateStart = newVal[0];
      queryParams.applicantDateEnd = newVal[1];
    } else {
      queryParams.applicantDateStart = undefined;
      queryParams.applicantDateEnd = undefined;
    }
  }
);
watch(
  () => selectOptions.successTime,
  (newVal) => {
    if (newVal) {
      queryParams.successTimeStart = newVal[0];
      queryParams.successTimeEnd = newVal[1];
    } else {
      queryParams.successTimeStart = undefined;
      queryParams.successTimeEnd = undefined;
    }
  }
);

// 导出
const exportFun = () => {
  exportDataApi(queryParams).then((response: any) => {
    const fileData = response.data;
    const fileName = decodeURI(
      response.headers["content-disposition"].split(";")[1].split("=")[1]
    );
    const fileType =
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=utf-8";

    const blob = new Blob([fileData], { type: fileType });
    const downloadUrl = window.URL.createObjectURL(blob);

    const downloadLink = document.createElement("a");
    downloadLink.href = downloadUrl;
    downloadLink.download = fileName;

    document.body.appendChild(downloadLink);
    downloadLink.click();

    document.body.removeChild(downloadLink);
    window.URL.revokeObjectURL(downloadUrl);
  });
};
// 新增弹窗对象
const createDialogData = reactive<{
  visible: boolean;
  title: string;
  record: LetterForm | null;
}>({
  visible: false,
  title: "",
  record: null,
});

// 打开弹窗
function opencreateDialog() {
  createDialogData.title = "函号新增";
  createDialogData.visible = true;
}

function handlecreateDialogClose() {
  createDialogData.record = null;
}

// 修改弹窗对象
const editDialogData = reactive({
  visible: false,
  title: "修改所函内容",
  record: null,
  open: function (row: any) {
    this.visible = true;
    this.record = Object.assign({}, row);
  },
});

const tableHeight = ref(550);
const dataTableRef = ref(ElForm);
onMounted(() => {
  // 设置表格初始高度为innerHeight-offsetTop-表格底部与浏览器底部距离85-表格顶底padding距离40-分页组件高度56
  tableHeight.value =
    window.innerHeight - dataTableRef.value.$el.offsetTop - 85 - 40 - 56 - 330;
  // 监听浏览器高度变化
  window.onresize = () => {
    tableHeight.value =
      window.innerHeight -
      dataTableRef.value.$el.offsetTop -
      85 -
      40 -
      56 -
      330;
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

.haoduanDialog-input {
  width: 150px;
  margin: 0 10px;
}
</style>
