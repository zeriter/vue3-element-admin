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
        <el-form-item label="原告/委托人" prop="plaintiffId">
          <el-select
            v-model="queryParams.plaintiffId"
            class="!w-[150px]"
            clearable
          >
            <el-option
              v-for="i in selectOptions.plaintiffOption"
              :key="i.id"
              :label="i.name"
              :value="i.id"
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
            clearable
          >
            <el-option
              v-for="i in selectOptions.updateUserNameOption"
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
      <el-tabs v-model="tabsName" type="border-card" @tab-click="tabsClick">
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
              width="210"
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
                  @click="changeStatus({ id: row.id, status: 0 })"
                >
                  <i-ep-delete />
                  作废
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
        </el-tab-pane>
        <el-tab-pane label="二级分表名-000000" name="second">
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
              v-for="i in state.dataField2"
              :key="i.prop"
              v-bind="i"
              align="center"
            />
          </el-table>
          <pagination
            v-if="state.total2 > 0"
            v-model:limit="queryParams.pageSize"
            v-model:page="queryParams.pageNum"
            v-model:total="state.total2"
            @pagination="state.handleQuery()"
          />
        </el-tab-pane>
      </el-tabs>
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

    <!--    <el-dialog
          v-model="hoaduanSet.visible"
          :title="hoaduanSet.title"
          width="600px"
          @close="hoaduanSet.close()"
        >
          <el-form
            ref="hoaduanSetformRef"
            :model="hoaduanSet.form"
            :rules="hoaduanSet.hoaduanSetrules"
            label-width="110px"
          >
            <el-form-item label="年份" prop="nianfen">
              （
              <el-input
                v-model="hoaduanSet.form.nianfen"
                class="haoduanDialog-input"
              />
              ）
            </el-form-item>
            <el-form-item label="律所代码" prop="lvsuodaima">
              <el-input
                v-model="hoaduanSet.form.lvsuodaima"
                class="haoduanDialog-input"
                style="margin-left: 24px"
              />
            </el-form-item>
            <el-form-item label="合伙人用号段" prop="hehuorenyonghaoduan1">
              第
              <el-input
                v-model="hoaduanSet.form.hehuorenyonghaoduan1"
                class="haoduanDialog-input"
              />
              号至
              <el-input
                v-model="hoaduanSet.form.hehuorenyonghaoduan2"
                class="haoduanDialog-input"
              />
              号
            </el-form-item>
            <el-form-item label="所内自用号段" prop="suoneiziyonghaoduan1">
              第
              <el-input
                v-model="hoaduanSet.form.suoneiziyonghaoduan1"
                class="haoduanDialog-input"
              />
              号至
              <el-input
                v-model="hoaduanSet.form.suoneiziyonghaoduan2"
                class="haoduanDialog-input"
              />
              号
            </el-form-item>
          </el-form>
          <template #footer>
            <div class="dialog-footer">
              <el-button type="primary" @click="hoaduanSet.submit()"
              >确 定
              </el-button
              >
              <el-button @click="hoaduanSet.visible = false">取 消</el-button>
            </div>
          </template>
        </el-dialog>-->
  </div>
</template>

<script lang="ts" setup>
import { nextTick, reactive, ref } from "vue";
import { LetterForm, LetterPageQuery } from "@/api/operate/letter/types";
import {
<<<<<<< HEAD
  changeLoseStatus,
  exportDataApi,
=======
  changeStatus,
>>>>>>> hzw
  getApplicantOption,
  getList,
} from "@/api/operate/letter";
import createDialog from "./components/create-dialog.vue";
import editDialog from "./components/edit-dialog.vue";
import { TabsPaneContext } from "element-plus";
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
const tabsClick = (tab: TabsPaneContext) => {
  queryParams.levelType = tab.props.name === "first" ? 0 : 1;
  state.handleQuery();
};

const state = reactive<any>({
  loading: false,
  selectionRow: [],
  total: 0,
  total2: 0,
  dataField: [
    { type: "index", label: "序号", width: 60 },
    { prop: "firstLevelNumStr", label: "所函号", width: 220 },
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
    {
      prop: "plaintiff",
      label: "原告/委托人",
      width: 100,
      showOverflowTooltip: true,
    },
    { prop: "defendant", label: "被告" },
    { prop: "applicant", label: "申请人" },
    { prop: "applicantDate", label: "申请时间", width: 100 },
    { prop: "updateUserName", label: "操作人" },
    {
      prop: "updateTime",
      label: "操作时间",
      width: 160,
      formatter: (row: any) => row.updateTime?.replace("T", " "),
    },
    { prop: "remark", label: "备注", slot: "remark" },
  ],
  dataField2: [
    { type: "index", label: "序号", width: 60 },
    { prop: "firstLevelNumStr", label: "所函号" },
    { prop: "plaintiff", label: "原告/委托人" },
    { prop: "defendant", label: "被告" },
    { prop: "caseId", label: "案件ID" },
  ],
  data: [],
  data2: [],
  handleQuery: function () {
    this.loading = true;
    getList(queryParams)
      .then(({ data }) => {
        this.data = data.list;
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
    { label: "未使用", value: 0 },
    { label: "已占用", value: 1 },
    { label: "已生效", value: 2 },
  ],
  plaintiffOption: [],
  batchNameOption: [],
  applicantOption: [],
  updateUserNameOption: [],
  applicantDate: "",
  successTime: "",
  getCommonUseOptionFun: function () {
    listSpvs().then(({ data }) => {
      this.plaintiffOption = data;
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
  getAll: function () {
    this.getCommonUseOptionFun();
    this.getApplicantOptionFun();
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

/*const hoaduanSetformRef = ref();
const hoaduanSet = reactive({
  visible: false,
  title: "号段设置",
  form: {
    nianfen: "",
    lvsuodaima: "",
    hehuorenyonghaoduan1: "",
    hehuorenyonghaoduan2: "",
    suoneiziyonghaoduan1: "",
    suoneiziyonghaoduan2: "",
  },
  hoaduanSetrules: {
    nianfen: [ {required: true, message: "年份必填", trigger: "blur"} ],
    lvsuodaima: [ {required: true, message: "律所代码必填", trigger: "blur"} ],
    hehuorenyonghaoduan1: [
      {
        required: true,
        message: "合伙人用号段必填",
        trigger: "blur",
        validator: function (rule: any, value: number, callback: any) {
          if (
            !hoaduanSet.form.hehuorenyonghaoduan1 ||
            !hoaduanSet.form.hehuorenyonghaoduan2
          )
            callback(new Error());
          callback();
        },
      },
    ],
    suoneiziyonghaoduan1: [
      {
        required: true,
        message: "所内自用号段必填",
        trigger: "blur",
        validator: function (rule: any, value: number, callback: any) {
          if (
            !hoaduanSet.form.suoneiziyonghaoduan1 ||
            !hoaduanSet.form.suoneiziyonghaoduan2
          )
            callback(new Error());
          callback();
        },
      },
    ],
  },
  open: function () {
    this.visible = true;
    /!*getDetail().then(({ data }) => {
      this.caseManageLabels = data.caseManageLabels.map(
        (i: any) => i.labelName
      );
    });*!/
  },
  close: function () {
    this.form = {
      nianfen: "",
      lvsuodaima: "",
      hehuorenyonghaoduan1: "",
      hehuorenyonghaoduan2: "",
      suoneiziyonghaoduan1: "",
      suoneiziyonghaoduan2: "",
    };
  },
  submit: function () {
    hoaduanSetformRef.value.validate((valid: any) => {
      console.log(valid);
    });
    // console.log(this.form)
    /!*createCaseManageLabel(this.form).then(({ data }) => {
      this.visible = false;
      state.handleQuery();
    });*!/
  },
});*/

const tableHeight = ref(550);
const dataTableRef = ref(ElForm);
onMounted(() => {
  // 设置表格初始高度为innerHeight-offsetTop-表格底部与浏览器底部距离85-表格顶底padding距离40-分页组件高度56
  tableHeight.value =
    window.innerHeight - dataTableRef.value.$el.offsetTop - 85 - 40 - 56 - 280;
  // 监听浏览器高度变化
  window.onresize = () => {
    tableHeight.value =
      window.innerHeight -
      dataTableRef.value.$el.offsetTop -
      85 -
      40 -
      56 -
      280;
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
