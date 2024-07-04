<template>
  <div class="app-container">
    <div class="search-container">
      <el-form ref="queryFormRef" :inline="true" :model="queryParams">
        <el-form-item label="持卡人" prop="phonePerson">
          <el-input
            v-model="queryParams.phonePerson"
            class="!w-[200px]"
            clearable
          />
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="queryParams.phone" class="!w-[200px]" clearable />
        </el-form-item>
        <el-form-item label="运营商" prop="cardOperator">
          <el-select
            v-model="queryParams.cardOperator"
            class="!w-[120px]"
            clearable
          >
            <el-option
              v-for="i in selectOptions.cardOperatorOption"
              :key="i"
              :label="i"
              :value="i"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="原告" prop="plaintiffId">
          <el-select
            v-model="queryParams.plaintiffId"
            class="!w-[120px]"
            filterable
            clearable
          >
            <el-option
              v-for="i in selectOptions.plaintiffNameOption"
              :key="i.id"
              :label="i.name"
              :value="i.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="批次" prop="batchId">
          <el-select
            v-model="queryParams.batchId"
            class="!w-[150px]"
            clearable
            filterable
          >
            <el-option
              v-for="item in selectOptions.batchNameOption"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="绑定立案人" prop="lawyerId">
          <el-select
            v-model="queryParams.lawyerId"
            class="!w-[150px]"
            clearable
            filterable
          >
            <el-option
              v-for="item in selectOptions.lawyerNameOption"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select
            v-model="queryParams.status"
            class="!w-[150px]"
            clearable
            filterable
          >
            <el-option
              v-for="item in selectOptions.statusOption"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="用途" prop="phoneUses">
          <el-select
            v-model="queryParams.phoneUses"
            class="!w-[150px]"
            multiple
            clearable
            filterable
          >
            <el-option
              v-for="item in selectOptions.phoneUsesOption"
              :key="item.id"
              :label="item.name"
              :value="item.name"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="" prop="checkDateExpire">
          <el-checkbox
            v-model="queryParams.checkDateExpire"
            label="巡检即将到期"
            :true-value="1"
            :false-value="0"
            title="巡检天数小于5天"
          />
          <i-ep-InfoFilled style="margin-left: 3px; color: #c3c3c3" />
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
        @selection-change="
          (selection) => state.handleSelectionChange(selection)
        "
        :cell-style="state.warningWord"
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
              v-if="i.slot == 'description'"
              :content="row.description"
              effect="dark"
              placement="left"
              popper-class="custom_tooltip"
              trigger="click"
            >
              <div class="text-ellipsis">{{ row.description }}</div>
            </el-tooltip>
            <template v-else-if="i.slot == 'phoneUses'">
              <div v-if="row.phoneUses?.length">
                <div v-for="item in row.phoneUses" :key="item">
                  <el-tag type="primary">{{ item }}</el-tag>
                </div>
              </div>
            </template>
          </template>
        </el-table-column>
        <el-table-column align="center" fixed="right" label="操作" width="130">
          <template #default="scope">
            <el-button
              link
              size="small"
              type="primary"
              @click="opendialog(scope.row)"
            >
              <i-ep-edit />
              编辑
            </el-button>
            <el-button
              link
              size="small"
              type="primary"
              @click="handleDelete(scope.row.id)"
            >
              <i-ep-delete />
              失效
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
  </div>
</template>

<script lang="ts" setup>
import { nextTick, reactive, ref } from "vue";
import { PhoneForm, PhonePageQuery, PhoneVO } from "@/api/operate/phone/types";
import {
  doDelete,
  getCaseLawyersOption,
  getDetail,
  getList,
  getPhoneModelOption,
  getPhoneUsesOption,
} from "@/api/operate/phone";
import editDialog from "./components/edit-dialog.vue";
import { listBatches, listCaseLawyers, listSpvs } from "@/api/case/misc";

defineOptions({
  name: "Repayment",
  inheritAttrs: false,
});

const state = reactive<any>({
  loading: false,
  selectIds: [],
  total: 0,
  dataField: [
    { prop: "phonePerson", label: "号码持卡人", width: 100 },
    { prop: "phone", label: "电话号码", width: 120 },
    { prop: "cardOperator", label: "运营商" },
    {
      prop: "cardType",
      label: "主卡/副卡",
      width: 100,
      formatter: (row: any) =>
        selectOptions.cardTypeOption?.find((i: any) => i.value === row.cardType)
          ?.label,
    },
    {
      prop: "status",
      label: "状态",
      formatter: (row: any) =>
        selectOptions.statusOption?.find((i: any) => i.value === row.status)
          ?.label,
    },
    { prop: "phoneModel", label: "型号" },
    { prop: "phoneUses", label: "用途", slot: "phoneUses" },
    { prop: "plaintiffName", label: "原告", width: 100 },
    { prop: "batchOpsName", label: "批次", width: 100 },
    { prop: "lawyerName", label: "绑定立案人", width: 100 },
    { prop: "balance", label: "余额" },
    { prop: "checkDate", label: "巡检时间", width: 120 },
    { prop: "surplusDay", label: "巡检剩余天数", width: 110 },
    { prop: "storagePoint", label: "存放点" },
    { prop: "wxData", label: "微信账号/密码", width: 120 },
    { prop: "description", label: "月租说明", slot: "description" },
    { prop: "createUserName", label: "创建人" },
    { prop: "createTime", label: "创建时间", width: 160 },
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
    queryParams.checkDateExpire = 0;
    nextTick(() => {
      state.handleQuery();
    });
  },
  handleSelectionChange: function (selection: any) {
    this.selectIds = selection.map((item: any) => item.id);
  },
  warningWord: function ({ row }: { row: any }) {
    if (row.status == 2) {
      return { color: "#C0C0C0" };
    } else if (row.surplusDay < 5) {
      return { color: "red" };
    } else if (row.status == 0) {
      return { color: "green" };
    }
  },
});

const queryFormRef = ref(ElForm); // 查询表单
const queryParams = reactive<PhonePageQuery>({
  pageNum: 1,
  pageSize: 10,
});

const selectOptions = reactive<any>({
  phoneUsesOption: [],
  phoneModelOption: [],
  cardOperatorOption: ["移动", "联通", "电信"],
  cardTypeOption: [
    { label: "主卡", value: 0 },
    { label: "副卡", value: 1 },
  ],
  plaintiffNameOption: [],
  batchNameOption: [],
  lawyerNameOption: [],
  statusOption: [
    { label: "闲置", value: 0 },
    { label: "使用中", value: 1 },
    { label: "已失效", value: 2 },
  ],
  getPhoneUsesOptionFun: function () {
    getPhoneUsesOption().then(({ data }) => {
      this.phoneUsesOption = data;
    });
  },
  getPhoneModelOptionFun: function () {
    getPhoneModelOption().then(({ data }) => {
      this.phoneModelOption = data;
    });
  },
  getCommonUseOptionFun: function () {
    listSpvs().then(({ data }) => {
      this.plaintiffNameOption = data;
    });
    listBatches().then(({ data }) => {
      this.batchNameOption = data;
    });
    getCaseLawyersOption().then(({ data }) => {
      this.lawyerNameOption = data;
    });
  },
  getAll: function () {
    this.getCommonUseOptionFun();
    this.getPhoneUsesOptionFun();
    this.getPhoneModelOptionFun();
  },
});

selectOptions.getAll();

// 弹窗对象
const dialog = reactive<{
  visible: boolean;
  title: string;
  record: PhoneForm | null;
}>({
  visible: false,
  title: "",
  record: null,
});

// 打开弹窗
function opendialog(row?: PhoneVO) {
  if (row) {
    dialog.title = "手机号编辑";
    getDetail(row?.id).then(({ data }) => {
      dialog.record = Object.assign({}, row, data);
    });
  } else {
    dialog.title = "手机号登记";
  }
  dialog.visible = true;
}

function handledialogSuccess() {
  state.handleQuery();
  selectOptions.getPhoneUsesOptionFun();
}

function handledialogClose() {
  dialog.record = null;
}

function handleDelete(id: number) {
  ElMessageBox.confirm("确认失效该条目?", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
    title: "警告",
  }).then(function () {
    doDelete(id).then(() => {
      ElMessage.success("失效成功");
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
});
</script>
