<template>
  <div class="app-container">
    <div class="search-container">
      <el-form ref="queryFormRef" :inline="true" :model="queryParams">
        <el-form-item label="姓名" prop="userName">
          <el-input
            v-model="queryParams.userName"
            class="!w-[120px]"
            clearable
          />
        </el-form-item>
        <el-form-item label="职位" prop="positionId">
          <el-select
            v-model="queryParams.positionId"
            class="!w-[120px]"
            filterable
            clearable
          >
            <el-option
              v-for="i in selectOptions.positionNameOption"
              :key="i.id"
              :label="i.name"
              :value="i.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="在职状态" prop="positionStatus">
          <el-select
            v-model="queryParams.positionStatus"
            class="!w-[120px]"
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
        <el-form-item label="案管标签" prop="caseManageLabels">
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
        <el-form-item label="挂证日期" prop="practiceDateRange">
          <el-date-picker
            v-model="selectOptions.practiceDateRange"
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
        <div class="flex">
          <el-button type="success" @click="opendialog()">
            <i-ep-plus />
            新增
          </el-button>
        </div>
      </template>
      <el-table
        ref="dataTableRef"
        v-loading="state.loading"
        :data="state.data"
        :height="tableHeight"
        sticky
      >
        <el-table-column
          v-for="i in state.dataField"
          :key="i.prop"
          v-bind="i"
          align="center"
        />
        <el-table-column align="center" fixed="right" label="操作" width="200">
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
              附件上传
            </el-button>
            <el-button
              link
              size="small"
              type="primary"
              @click="opendialog(row)"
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
              v-hasRole="['CASE_SYSTEM_ADMIN']"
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
      width="300px"
      @close="dabiaoDialog.close()"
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
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="dabiaoDialog.submit()"
            >确 定</el-button
          >
          <el-button @click="dabiaoDialog.visible = false">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import { nextTick, reactive, ref } from "vue";
import {
  EmployeeForm,
  EmployeePageQuery,
  EmployeeVO,
} from "@/api/operate/employee/types";
import {
  createCaseManageLabel,
  // doDelete,
  getDetail,
  getLabelOption,
  getList,
  getPositionOption,
} from "@/api/operate/employee";
import editDialog from "./components/edit-dialog.vue";
import uploadDialog from "./components/upload.vue";
import { Upload, Edit, Star } from "@element-plus/icons-vue";

defineOptions({
  name: "Repayment",
  inheritAttrs: false,
});

const state = reactive<any>({
  loading: false,
  total: 0,
  dataField: [
    { type: "index", label: "序号", width: 60 },
    { prop: "userName", label: "姓名" },
    {
      prop: "sex",
      label: "性别",
      formatter: (row: any) =>
        selectOptions.sexOption?.find((i: any) => i.value === row.sex)?.label,
    },
    { prop: "age", label: "年龄" },
    { prop: "idCard", label: "身份证号码", width: 170 },
    { prop: "phone", label: "手机号" },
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
    { prop: "entryTime", label: "入职日期" },
    { prop: "formalTime", label: "转正日期" },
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
});
const queryFormRef = ref(ElForm); // 查询表单
const queryParams = reactive<EmployeePageQuery>({
  pageNum: 1,
  pageSize: 10,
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
    { label: "在职", value: 0 },
    { label: "离职", value: 1 },
    { label: "试用", value: 2 },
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
  getAll: function () {
    this.getCaseManageLabelsOptionFun();
    this.getPositionNameOptionFun();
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
  if (!selectOptions.turnoverTimeRange) {
    queryParams.turnoverStartTime = undefined;
    queryParams.turnoverEndTime = undefined;
  } else if (selectOptions.formalTimeRange) {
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

// 打开弹窗
function opendialog(row?: EmployeeVO) {
  if (row) {
    dialog.title = "员工信息编辑";
    getDetail(row?.id).then(({ data }) => {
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
  open: function (rowId: number) {
    this.visible = true;
    this.rowId = rowId;
    getDetail(rowId).then(({ data }) => {
      this.fileData = data.employeeAttachments;
    });
  },
});

const dabiaoDialog = reactive({
  visible: false,
  title: "打标",
  rowId: 0,
  caseManageLabels: [],
  open: function (rowId: number) {
    this.visible = true;
    this.rowId = rowId;
    getDetail(rowId).then(({ data }) => {
      this.caseManageLabels = data.caseManageLabels.map(
        (i: any) => i.labelName
      );
    });
  },
  close: function () {
    this.caseManageLabels = [];
  },
  submit: function () {
    let data = {
      id: this.rowId,
      caseManageLabels: this.caseManageLabels,
    };
    createCaseManageLabel(data).then(({ data }) => {
      this.visible = false;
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
