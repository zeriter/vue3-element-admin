<script lang="ts" setup>
import { nextTick, reactive, ref } from "vue";
import { AnswerForm, AnswerPageQuery, AnswerVO } from "@/api/answer/types";
import {
  doDelete,
  getAnswerUserIdOption,
  getDetail,
  getLabelOption,
  getList,
} from "@/api/answer";
import editDialog from "./components/edit-dialog.vue";
import { listAllCaseLawyers } from "@/api/case/misc";
// import mySelectForm from "@/components/SelectForm.vue"

defineOptions({
  name: "Repayment",
  inheritAttrs: false,
});

const state = reactive<any>({
  /*selectFormField: [
    {prop: "callTime", label: "来电时间", type: 'input'},
    {prop: "type", label: "类型", type: 'select'},
  ],
  selectFormObj: {},
  selectForm: {
    callTime: '',
    type: '',
  },*/
  loading: false,
  removeIds: [],
  total: 0,
  dataField: [
    { prop: "callTime", label: "来电时间", width: 160 },
    { prop: "callPhone", label: "来电号码", width: 120 },
    { prop: "callType", label: "来电类型" },
    { prop: "type", label: "录入类型" },
    { prop: "callName", label: "来电人姓名" },
    { prop: "callDemands", label: "来电诉求", slot: "callDemands" },
    { prop: "caseInfo", label: "案件信息", slot: "caseInfo" },
    { prop: "answerUserName", label: "接听人" },
    { prop: "calleePhone", label: "接听号码", width: 120 },
    { prop: "attrPerson", label: "接听号码归属" },
    { prop: "label", label: "自定义标签" },
    {
      prop: "duration",
      label: "接听时长",
      formatter: (row: any) => {
        let hh = Math.floor((Number(row.duration) / 60 / 60) % 24);
        let mm = Math.floor((Number(row.duration) / 60) % 60);
        let ss = Math.floor(Number(row.duration) % 60);
        //如果小于10 则在前边进行补零 如果大于10 则不需要补零
        let h = hh < 10 ? "0" + hh : hh;
        let m = mm < 10 ? "0" + mm : mm;
        let s = ss < 10 ? "0" + ss : ss;
        return `${h}:${m}:${s}`;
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
      })
      .finally(() => {
        this.loading = false;
      });
  },
  resetQuery: function () {
    queryFormRef.value.resetFields();
    selectOptions.callTimeRange = "";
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
const queryParams = reactive<AnswerPageQuery>({
  pageNum: 1,
  pageSize: 10,
});

const selectOptions = reactive<any>({
  labelOption: [],
  UserNameOption: [],
  callTypeOption: [
    { label: "法院", value: 1 },
    { label: "被告", value: 2 },
    { label: "送达", value: 3 },
  ],
  pushUserIdOption: [],
  callTimeRange: "",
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
  getPushUserIdOption: function () {
    listAllCaseLawyers().then(({ data }) => {
      this.pushUserIdOption = data;
    });
  },
  getAll: function () {
    this.getLabelOptionFun();
    this.getAnswerUserIdOptionFun();
    this.getPushUserIdOption();
  },
});

selectOptions.getAll();

watch(
  () => selectOptions.callTimeRange,
  (newVal) => {
    if (newVal) {
      queryParams.startTime = newVal[0] + ":00";
      queryParams.endTime = newVal[1] + ":00";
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
      <!--      <mySelectForm
              :selectFormField="state.selectFormField"
              :selectFormObj="state.selectFormObj"
              :selectForm="state.selectForm"
            ></mySelectForm>-->
      <el-form ref="queryFormRef" :inline="true" :model="queryParams">
        <el-form-item label="关键字" prop="keywords">
          <el-input
            v-model="queryParams.keywords"
            clearable
            placeholder="法院/原告/被告/诉求内容"
            style="width: 250px"
            @keyup.enter="state.handleQuery()"
          />
        </el-form-item>
        <el-form-item label="来电类型" prop="callType">
          <el-select
            v-model="queryParams.callType"
            class="!w-[120px]"
            clearable
          >
            <el-option
              v-for="i in selectOptions.callTypeOption"
              :key="i.value"
              v-bind="i"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="接听人" prop="answerUserId">
          <el-select
            v-model="queryParams.answerUserId"
            class="!w-[150px]"
            clearable
            filterable
          >
            <el-option
              v-for="item in selectOptions.UserNameOption"
              :key="item.id"
              :label="`${item.name ? item.name : '未设置'}`"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="推送对象" prop="pushUserId">
          <el-select
            v-model="queryParams.pushUserId"
            class="!w-[150px]"
            clearable
            filterable
          >
            <el-option
              v-for="item in selectOptions.pushUserIdOption"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="自定义标签" prop="label">
          <el-select
            v-model="queryParams.label"
            class="!w-[150px]"
            clearable
            filterable
          >
            <el-option
              v-for="item in selectOptions.labelOption"
              :key="item.id"
              :label="`${item.name ? item.name : '未设置'}`"
              :value="item.name"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="接听时间">
          <el-date-picker
            v-model="selectOptions.callTimeRange"
            end-placeholder="截止时间"
            range-separator="~"
            start-placeholder="开始时间"
            type="datetimerange"
            format="YYYY-MM-DD HH:mm"
            value-format="YYYY-MM-DD HH:mm"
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
            录入
          </el-button>
          <el-button
            :disabled="state.removeIds.length === 0"
            type="danger"
            @click="handleDelete()"
          >
            <i-ep-delete />
            删除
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
                  >查看
                </el-button>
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

    <!-- 缴费记录弹窗 -->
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
.el-form-item__info {
  position: absolute;
  top: 100%;
  left: 0;
  margin-top: 3px;
  margin-left: 0 !important;
  font-size: 12px;
  line-height: 1;
  color: var(--el-text-color-placeholder);
}

.text-ellipsis {
  max-width: 200px; /* 根据需要调整宽度 */
  max-height: 65px;
  overflow: hidden;
  font-size: 12px;
  text-overflow: ellipsis;
  cursor: pointer; /* 设置鼠标指针为手型 */
}
</style>
