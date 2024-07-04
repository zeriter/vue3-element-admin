<template>
  <div class="app-container">
    <div class="search-container">
      <el-form ref="queryFormRef" inline :model="queryParams">
        <el-form-item label="姓名" prop="userName">
          <el-input
            v-model="queryParams.userName"
            class="!w-[120px]"
            clearable
            @keyup.enter="state.handleQuery()"
          />
        </el-form-item>
        <el-form-item label="职位" prop="positionId">
          <el-select
            v-model="queryParams.positionId"
            class="!w-[120px]"
            filterable
            clearable
            multiple
          >
            <el-option
              v-for="i in selectOptions.positionNameOption"
              :key="i.id"
              :label="i.name"
              :value="i.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="在职状态" prop="positionStatusList">
          <el-select
            v-model="queryParams.positionStatusList"
            class="!w-[120px]"
            multiple
            clearable
          >
            <el-option
              v-for="i in selectOptions.positionStatusOption"
              :key="i.value"
              :label="i.label"
              :value="i.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item
          label="政治面貌"
          prop="politicalOutlook"
          v-hasPerm="['operate:employee:personnelView']"
        >
          <el-select
            v-model="queryParams.politicalOutlook"
            class="!w-[120px]"
            clearable
          >
            <el-option
              v-for="i in selectOptions.politicalOutlookOption"
              :key="i"
              :label="i"
              :value="i"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="部门" prop="deptId">
          <el-tree-select
            v-model="queryParams.deptId"
            placeholder="请选择所属部门"
            :data="selectOptions.deptOption"
            class="!w-[180px]"
            filterable
            clearable
            check-strictly
            :render-after-expand="false"
          />
        </el-form-item>
        <el-form-item
          label="案管标签"
          prop="caseManageLabels"
          v-hasPerm="['operate:employee:caseManageView']"
        >
          <el-select
            v-model="queryParams.caseManageLabels"
            class="!w-[120px]"
            filterable
            clearable
          >
            <el-option
              v-for="i in selectOptions.caseManageLabelsOption"
              :key="i.id"
              :label="i.name"
              :value="i.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="入职日期" prop="entryTimeRange">
          <el-date-picker
            v-model="selectOptions.entryTimeRange"
            end-placeholder="截止时间"
            range-separator="~"
            start-placeholder="开始时间"
            type="daterange"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="转正日期" prop="formalTimeRange">
          <el-date-picker
            v-model="selectOptions.formalTimeRange"
            end-placeholder="截止时间"
            range-separator="~"
            start-placeholder="开始时间"
            type="daterange"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="离职日期" prop="turnoverTimeRange">
          <el-date-picker
            v-model="selectOptions.turnoverTimeRange"
            end-placeholder="截止时间"
            range-separator="~"
            start-placeholder="开始时间"
            type="daterange"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item
          label="挂证日期"
          prop="practiceDateRange"
          v-hasPerm="['operate:employee:personnelView']"
        >
          <el-date-picker
            v-model="selectOptions.practiceDateRange"
            end-placeholder="截止时间"
            range-separator="~"
            start-placeholder="开始时间"
            type="daterange"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="是否参保" prop="socialSecurityExpire">
          <el-select
            v-model="queryParams.socialSecurityExpire"
            class="!w-[120px]"
            clearable
          >
            <el-option label="是" :value="1" />
            <el-option label="否" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item prop="formalTimeFakeValue">
          <el-checkbox
            label="7天内转正"
            v-model="queryParams.formalTimeFakeValue"
            :true-value="1"
            :false-value="0"
          />
        </el-form-item>
        <el-form-item prop="contractDateFlag">
          <el-checkbox
            label="30天内合同到期"
            v-model="queryParams.contractDateFlag"
            :true-value="1"
            :false-value="0"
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
        <div class="flex">
          <el-button type="success" @click="opendialog">
            <i-ep-plus />
            新增
          </el-button>
          <el-button type="primary" @click="exportFun">
            <i-ep-download />
            导出
          </el-button>
        </div>
      </template>
      <el-table
        ref="dataTableRef"
        v-loading="state.loading"
        :data="state.data"
        :height="tableHeight"
        sticky
        :cell-style="state.warningWord"
      >
        <el-table-column
          v-for="i in auth_personnel ? state.dataField : state.dataField2"
          :key="i.prop"
          v-bind="i"
          align="center"
        >
          <template #default="{ row }">
            <template v-if="i.slot == 'userName'">
              <span>{{ row.userName }} &nbsp;</span>
              <span v-if="auth_personnel"
                >|
                {{
                  selectOptions.sexOption?.find((i: any) => i.value === row.sex)
                    ?.label
                }}
                &nbsp;</span
              >
              <span v-if="auth_personnel">| {{ row.age }} </span>
            </template>
            <template v-else-if="i.slot == 'employeeAttachments'">
              <div
                v-if="row.employeeAttachments?.length"
                align="left"
                style="max-height: 150px; padding: 10px; overflow: auto"
              >
                <div
                  v-for="fileName in row.employeeAttachments"
                  :key="fileName.id"
                >
                  <el-link
                    :href="fileName.url"
                    :icon="Document"
                    style="white-space: nowrap"
                    target="_blank"
                    type="primary"
                    v-if="fileShow(fileName.type)"
                    >{{ fileType(fileName.type) }}（{{ fileName.name }}）
                  </el-link>
                </div>
              </div>
              <div v-else>-</div>
            </template>
            <template v-else-if="i.slot == 'caseManageLabels'">
              <div v-if="row.caseManageLabels?.length">
                <div v-for="item in row.caseManageLabels" :key="item.id">
                  <el-tag type="primary">{{ item.labelName }}</el-tag>
                </div>
              </div>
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
        <el-table-column align="center" fixed="right" label="操作" width="220">
          <template #default="{ row }">
            <el-button
              link
              size="small"
              type="primary"
              @click="upLoadDialog.open(row.id)"
            >
              <el-icon>
                <Upload />
              </el-icon>
              附件操作
            </el-button>
            <el-button
              link
              size="small"
              type="primary"
              @click="opendialog(row)"
              v-hasPerm="['operate:employee:personnelEdit']"
            >
              <el-icon>
                <Edit />
              </el-icon>
              编辑
            </el-button>
            <el-button
              link
              size="small"
              type="primary"
              @click="dabiaoDialog.open(row.id)"
              v-hasPerm="['operate:employee:caseManageEdit']"
            >
              <el-icon>
                <Star />
              </el-icon>
              打标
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
      v-model:visible="dialog.visible"
      :handleClose="handledialogClose"
      :handleSuccess="handledialogSuccess"
      :record="dialog.record"
      :selectOptions="selectOptions"
      :title="dialog.title"
    />
    <upload-dialog
      v-model:visible="upLoadDialog.visible"
      :title="upLoadDialog.title"
      :rowId="upLoadDialog.rowId"
      :fileData="upLoadDialog.fileData"
      :handleSuccess="handledialogSuccess"
    />

    <el-dialog
      v-model="dabiaoDialog.visible"
      :title="dabiaoDialog.title"
      width="500px"
      @close="dabiaoDialog.close()"
      :close-on-click-modal="false"
    >
      <el-select
        v-model="dabiaoDialog.caseManageLabels"
        filterable
        clearable
        multiple
        allow-create
        default-first-option
      >
        <el-option
          v-for="item in selectOptions.caseManageLabelsOption"
          :key="item.id"
          :label="item.name"
          :value="item.name"
        />
      </el-select>
      <el-input
        type="textarea"
        v-model="dabiaoDialog.cmRemark"
        clearable
        maxlength="500"
        placeholder="备注"
        style="margin-top: 10px"
      />
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="dabiaoDialog.submit()"
            >确 定
          </el-button>
          <el-button @click="dabiaoDialog.visible = false">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import { nextTick, reactive, ref } from "vue";
import { EmployeePageQuery, EmployeeVO } from "@/api/operate/employee/types";
import {
  createCaseManageLabel,
  exportDataApi,
  getDetail,
  getLabelOption,
  getList,
  getPositionOption,
} from "@/api/operate/employee";
import editDialog from "./components/edit-dialog.vue";
import uploadDialog from "./components/upload.vue";
import { Upload, Edit, Star, Document } from "@element-plus/icons-vue";
import { hasPermission } from "@/common";
import { formatDate } from "@/utils";
import { getDeptOptions } from "@/api/dept";

defineOptions({
  name: "Employee",
  inheritAttrs: false,
});

const auth_personnel = hasPermission(["operate:employee:personnelView"]);
const state = reactive<any>({
  loading: false,
  total: 0,
  dataField: [
    { type: "index", label: "序号", width: 60 },
    { prop: "userName", label: "姓名", slot: "userName" },
    /*{
      prop: "sex",
      label: "性别",
      formatter: (row: any) =>
        selectOptions.sexOption?.find((i: any) => i.value === row.sex)?.label,
    },
    {prop: "age", label: "年龄"},*/
    { prop: "idCard", label: "身份证号码", width: 170 },
    { prop: "phone", label: "手机号", width: 110 },
    {
      prop: "positionName",
      label: "职位",
      formatter: (row: any) =>
        selectOptions.positionNameOption?.find(
          (i: any) => i.id === row.positionId
        )?.name,
    },
    {
      prop: "positionStatus",
      label: "在职状态",
      formatter: (row: any) =>
        selectOptions.positionStatusOption?.find(
          (i: any) => i.value === row.positionStatus
        )?.label,
    },
    { prop: "entryTime", label: "入职日期", width: 100 },
    { prop: "formalTime", label: "转正日期", width: 100 },
    { prop: "caseManageLabels", label: "案管标签", slot: "caseManageLabels" },
    {
      prop: "employeeAttachments",
      label: "附件",
      slot: "employeeAttachments",
      width: 170,
    },
    { prop: "remark", label: "备注", slot: "remark" },
  ],
  dataField2: [
    { type: "index", label: "序号", width: 60 },
    { prop: "userName", label: "姓名" },
    { prop: "phone", label: "手机号", width: 110 },
    {
      prop: "positionName",
      label: "职位",
      formatter: (row: any) =>
        selectOptions.positionNameOption?.find(
          (i: any) => i.id === row.positionId
        )?.name,
    },
    {
      prop: "positionStatus",
      label: "在职状态",
      formatter: (row: any) =>
        selectOptions.positionStatusOption?.find(
          (i: any) => i.value === row.positionStatus
        )?.label,
    },
    { prop: "entryTime", label: "入职日期", width: 100 },
    { prop: "formalTime", label: "转正日期", width: 100 },
    { prop: "caseManageLabels", label: "案管标签", slot: "caseManageLabels" },
    {
      prop: "employeeAttachments",
      label: "附件",
      slot: "employeeAttachments",
      width: 170,
    },
    { prop: "remark", label: "备注", slot: "cmremark" },
  ],
  data: [],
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
    this.loading = false;
  },
  resetQuery: function () {
    queryFormRef.value.resetFields();
    queryParams.pageNum = 1;
    selectOptions.entryTimeRange = "";
    selectOptions.formalTimeRange = "";
    selectOptions.turnoverTimeRange = "";
    selectOptions.practiceDateRange = "";
    nextTick(() => {
      state.handleQuery();
    });
  },
  warningWord: function ({ row }: { row: any }) {
    if (row.positionStatus == 1) return { color: "#C0C0C0" };
  },
});
const queryFormRef = ref(ElForm); // 查询表单
const queryParams = reactive<EmployeePageQuery>({
  pageNum: 1,
  pageSize: 10,
  formalTimeFakeValue: 0,
  contractDateFlag: 0,
});

const selectOptions = reactive<any>({
  positionNameOption: [],
  sexOption: [
    { label: "男", value: 0 },
    { label: "女", value: 1 },
  ],
  caseManageLabelsOption: [],
  caseManageLabels: [],
  positionStatusOption: [
    { label: "已转正", value: 0 },
    { label: "已离职", value: 1 },
    { label: "试用中", value: 2 },
  ],
  politicalOutlookOption: ["群众", "党员"],
  deptOption: [],
  fileTypeOption: [
    { label: "简历", value: 3 },
    { label: "入职材料", value: 2 },
    { label: "合同", value: 1 },
  ],
  entryTimeRange: "",
  formalTimeRange: "",
  turnoverTimeRange: "",
  practiceDateRange: "",
  getCaseManageLabelsOptionFun: function () {
    getLabelOption().then(({ data }) => {
      this.caseManageLabelsOption = data;
    });
  },
  getPositionNameOptionFun: function () {
    getPositionOption().then(({ data }) => {
      this.positionNameOption = data;
    });
  },
  getDeptOptionFun: function () {
    getDeptOptions().then(({ data }) => {
      this.deptOption = data;
    });
  },
  getAll: function () {
    this.getCaseManageLabelsOptionFun();
    this.getPositionNameOptionFun();
    this.getDeptOptionFun();
  },
});
selectOptions.getAll();

watchEffect(() => {
  if (!selectOptions.entryTimeRange) {
    queryParams.entryStartTime = undefined;
    queryParams.entryEndTime = undefined;
  } else if (selectOptions.entryTimeRange) {
    queryParams.entryStartTime = selectOptions.entryTimeRange[0];
    queryParams.entryEndTime = selectOptions.entryTimeRange[1];
  }
  if (!selectOptions.formalTimeRange) {
    queryParams.formalStartTime = undefined;
    queryParams.formalEndTime = undefined;
  } else if (selectOptions.formalTimeRange) {
    queryParams.formalStartTime = selectOptions.formalTimeRange[0];
    queryParams.formalEndTime = selectOptions.formalTimeRange[1];
  }
  if (queryParams.formalTimeFakeValue) {
    const date = new Date();
    date.setTime(date.getTime() + 3600 * 1000 * 24 * 7);
    queryParams.formalStartTime = formatDate(new Date());
    queryParams.formalEndTime = formatDate(date);
  } else if (
    !selectOptions.formalTimeFakeValue &&
    !selectOptions.formalTimeRange
  ) {
    queryParams.formalStartTime = undefined;
    queryParams.formalEndTime = undefined;
  }
  if (!selectOptions.turnoverTimeRange) {
    queryParams.turnoverStartTime = undefined;
    queryParams.turnoverEndTime = undefined;
  } else if (selectOptions.turnoverTimeRange) {
    queryParams.turnoverStartTime = selectOptions.turnoverTimeRange[0];
    queryParams.turnoverEndTime = selectOptions.turnoverTimeRange[1];
  }
  if (!selectOptions.practiceDateRange) {
    queryParams.practiceStartTime = undefined;
    queryParams.practiceEndTime = undefined;
  } else if (selectOptions.practiceDateRange) {
    queryParams.practiceStartTime = selectOptions.practiceDateRange[0];
    queryParams.practiceEndTime = selectOptions.practiceDateRange[1];
  }
});
const fileType = computed(() => {
  return function (type: any) {
    return selectOptions.fileTypeOption.find((i: any) => i.value == type)
      ?.label;
  };
});
const fileShow = computed(() => {
  return function (type: number) {
    if (type == 1) {
      return hasPermission(["operate:employee:viewContract"]);
    } else if (type == 2) {
      return hasPermission(["operate:employee:viewEntryMaterials"]);
    } else if (type == 3) {
      return hasPermission(["operate:employee:viewCurriculum"]);
    }
    /*const checkAuth = {
      1:()=>{
        return hasPermission(["operate:employee:viewContract"]);
      },
      2:()=>{
        return hasPermission(["operate:employee:viewEntryMaterials"]);
      },
      3:()=>{
        return hasPermission(["operate:employee:viewCurriculum"]);
      },
    }
    return checkAuth[type]()*/
  };
});

// 弹窗对象
const dialog = reactive<{
  visible: boolean;
  title: string;
  record: any | null;
}>({
  visible: false,
  title: "",
  record: null,
});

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

// 打开弹窗
function opendialog(row?: EmployeeVO) {
  if (row?.id) {
    dialog.title = "员工信息编辑";
    getDetail(row.id).then(({ data }) => {
      dialog.record = Object.assign({}, row, data);
    });
  } else {
    dialog.title = "员工信息新增";
  }
  dialog.visible = true;
}

function handledialogSuccess() {
  state.handleQuery();
}

function handledialogClose() {
  dialog.record = null;
}

const upLoadDialog = reactive({
  visible: false,
  title: "附件上传",
  rowId: 0,
  fileData: [],
  open: function (rowId: any) {
    this.visible = true;
    this.rowId = rowId;
    getDetail(rowId).then(({ data }) => {
      this.fileData = data.employeeAttachments;
      this.title = `附件上传 ${data.userName}（${data.positionName}）`;
    });
  },
});

const dabiaoDialog = reactive({
  visible: false,
  title: "打标和备注",
  rowId: 0,
  caseManageLabels: [],
  cmRemark: "",
  open: function (rowId: number) {
    this.visible = true;
    this.rowId = rowId;
    getDetail(rowId).then(({ data }) => {
      this.caseManageLabels = data.caseManageLabels.map(
        (i: any) => i.labelName
      );
      this.title = `打标和备注 ${data.userName}（${data.positionName}）`;
    });
  },
  close: function () {
    this.caseManageLabels = [];
    this.cmRemark = "";
  },
  submit: function () {
    let data = {
      id: this.rowId,
      caseManageLabels: this.caseManageLabels,
      cmRemark: this.cmRemark,
    };
    createCaseManageLabel(data).then(({ data }) => {
      this.visible = false;
      selectOptions.getCaseManageLabelsOptionFun();
      state.handleQuery();
    });
  },
});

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
</script>
