<template>
  <div class="app-container">
    <div class="search-container">
      <el-form ref="queryFormRef" inline :model="queryParams">
        <el-form-item label="用途" prop="letterNumberType">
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
        <el-form-item label="申请日期" prop="applicantDateRange">
          <el-date-picker
            v-model="selectOptions.applicantDateRange"
            end-placeholder="截止时间"
            range-separator="~"
            start-placeholder="开始时间"
            type="daterange"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="生效日期" prop="successTimeRange">
          <el-date-picker
            v-model="selectOptions.successTimeRange"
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
              :key="i.id"
              :label="i.name"
              :value="i.id"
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
        <el-button type="success" @click="openFeeDialog()">
          <i-ep-plus />
          新增
        </el-button>
        <el-button type="primary" @click="hoaduanSet.visible = true">
          <i-ep-edit />
          号段设置
        </el-button>
        <el-button type="primary" style="margin-right: 10px">
          <i-ep-download />
          批量下载
        </el-button>
        <el-text>共 {{ state.selectionRow.length }} 条</el-text>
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
          >
            <el-table-column
              v-for="i in state.dataField"
              :key="i.prop"
              v-bind="i"
              align="center"
            />
            <el-table-column
              align="center"
              fixed="right"
              label="操作"
              width="190"
            >
              <template>
                <el-button size="small" type="primary" link>
                  <i-ep-upload />
                  上传
                </el-button>
                <el-button size="small" type="primary" link>
                  <i-ep-edit />
                  编辑
                </el-button>
                <el-button size="small" type="danger" link>
                  <i-ep-upload />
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
    <edit-dialog
      v-model:visible="feeDialog.visible"
      :handleClose="handleFeeDialogClose"
      :record="feeDialog.record"
      :selectOptions="selectOptions"
      :title="feeDialog.title"
    />

    <el-dialog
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
            >确 定</el-button
          >
          <el-button @click="hoaduanSet.visible = false">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import { nextTick, reactive, ref } from "vue";
import {
  LetterForm,
  LetterPageQuery,
  LetterVO,
} from "@/api/operate/letter/types";
import { getList } from "@/api/operate/letter";
import editDialog from "./components/edit-dialog.vue";
import { TabsPaneContext } from "element-plus";

defineOptions({
  name: "Letter",
  inheritAttrs: false,
});

const queryFormRef = ref(ElForm); // 查询表单
const queryParams = reactive<any>({
  pageNum: 1,
  pageSize: 10,
  levelType: 1,
});

const tabsName = ref("first");
const tabsClick = (tab: TabsPaneContext) => {
  queryParams.levelType = tab.props.name === "first" ? 1 : 2;
  state.handleQuery();
};

const state = reactive<any>({
  loading: false,
  selectionRow: [],
  total: 0,
  total2: 0,
  dataField: [
    { type: "selection", label: "", width: 60 },
    { type: "index", label: "序号", width: 60 },
    { prop: "firstLevelNumStr", label: "所函号" },
    { prop: "numStatus", label: "状态" },
    { prop: "letterNumberType", label: "用途" },
    { prop: "fujian", label: "附件" },
    { prop: "batchName", label: "批次" },
    { prop: "plaintiff", label: "原告/委托人" },
    { prop: "defendant", label: "被告" },
    { prop: "applicant", label: "申请人" },
    { prop: "applicantDate", label: "申请时间" },
    { prop: "updateUserName", label: "操作人" },
    { prop: "updateTime", label: "操作时间" },
    { prop: "remark", label: "备注" },
  ],
  dataField2: [
    { type: "selection", label: "", width: 60 },
    { type: "index", label: "序号", width: 60 },
    { prop: "secondLevelNumStr", label: "所函号" },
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
    selectOptions.uploadDateRange = "";
    queryParams.pageNum = 1;
    nextTick(() => {
      state.handleQuery();
    });
  },
  handleSelectionChange: function (selection: any) {
    this.selectionRow = selection.map((item: any) => item.id);
  },
  warningWord: function ({ row }: { row: any }) {
    /*var date1 = new Date(row.applicantDate);
    var date2 = new Date('2020/06/22');
    console.log(parseInt(d2 - d1));//两个时间相差的毫秒数
    console.log(parseInt(d2 - d1) / 1000);//两个时间相差的秒数
    if (row.applicantDate > 10) {
      return { color: "red" };
    }*/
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
    { label: "已失效", value: 2 },
  ],
  plaintiffOption: [],
  batchNameOption: [],
  applicantOption: [],
  updateUserNameOption: [],
  applicantDate: "",
  successTime: "",
  getUploaderOptionFun: function () {
    /*uploader(queryParams).then(({data}) => {
      this.uploaderOption = data;
    });*/
  },
  getAll: function () {
    this.getUploaderOptionFun();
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
      queryParams.startTime = undefined;
      queryParams.endTime = undefined;
    }
  }
);

// 弹窗对象
const feeDialog = reactive<{
  visible: boolean;
  title: string;
  record: any | null;
}>({
  visible: false,
  title: "",
  record: null,
});

// 打开弹窗
function openFeeDialog(row?: any) {
  feeDialog.title = "函号新增";
  feeDialog.visible = true;
}

/*function handleFeeDialogSuccess() {
  state.handleQuery();
}*/

function handleFeeDialogClose() {
  feeDialog.record = null;
}

const hoaduanSetformRef = ref();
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
    nianfen: [{ required: true, message: "年份必填", trigger: "blur" }],
    lvsuodaima: [{ required: true, message: "律所代码必填", trigger: "blur" }],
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
    /*getDetail().then(({ data }) => {
      this.caseManageLabels = data.caseManageLabels.map(
        (i: any) => i.labelName
      );
    });*/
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
    /*createCaseManageLabel(this.form).then(({ data }) => {
      this.visible = false;
      state.handleQuery();
    });*/
  },
});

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
