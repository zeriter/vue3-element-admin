<script lang="ts" setup>
import { reactive, ref } from "vue";
import { getBreakPerformedList } from "@/api/repay";

defineOptions({
  name: "Repayment",
  inheritAttrs: false,
});

const state = reactive<any>({
  loading: false,
  total: 0,
  dataField: [
    { prop: "date", label: "统计日期" },
    { prop: "caseId", label: "案件ID" },
    { prop: "lawyerName", label: "办案律师" },
    { prop: "defendantName", label: "被告姓名" },
    { prop: "dueAmount", label: "应还金额", sortable: true },
    { prop: "repayAmount", label: "实还金额", sortable: true },
    { prop: "notAmount", label: "未还金额", sortable: true },
    { prop: "courtShortName", label: "法院" },
    {
      prop: "repayDate",
      label: "上次还款日期",
      formatter: (row: any) => {
        return row.repayDate?.slice(0, 10);
      },
    },
  ],
  data: [],
  handleQuery: function () {
    this.loading = true;
    getBreakPerformedList()
      .then(({ data }) => {
        this.data = data;
        // this.total = data.total;
      })
      .finally(() => {
        this.loading = false;
      });
  },
});

function summaryMethod(param: any) {
  const { columns, data } = param;
  const sums: (string | VNode)[] = [];
  const allowField = ["dueAmount", "repayAmount", "notAmount"];
  columns.forEach((column: any, index: any) => {
    if (index === 0) {
      sums[index] = "总计";
      return;
    } else if (!allowField.includes(column.property)) return;
    const values = data.map((item: any) => Number(item[column.property]));
    if (!values.every((value: any) => Number.isNaN(value))) {
      sums[index] = `${values.reduce((prev: any, curr: any) => {
        const value = Number(curr);
        if (!Number.isNaN(value)) {
          return Number((prev + curr).toFixed(2));
        } else {
          return Number(prev.toFixed(2));
        }
      }, 0)}`;
    } else {
      sums[index] = "";
    }
  });
  // console.log(sums)
  return sums;
}

const tableHeight = ref(550);
const dataTableRef = ref(ElForm);
onMounted(() => {
  // 设置表格初始高度为innerHeight-offsetTop-表格底部与浏览器底部距离85-表格顶底padding距离40-分页组件高度56
  tableHeight.value =
    window.innerHeight - dataTableRef.value.$el.offsetTop - 85 - 40;
  // 监听浏览器高度变化
  window.onresize = () => {
    tableHeight.value =
      window.innerHeight - dataTableRef.value.$el.offsetTop - 85 - 40;
  };
  state.handleQuery();
});
</script>

<template>
  <div class="app-container">
    <el-card class="table-container" shadow="never">
      <el-table
        ref="dataTableRef"
        v-loading="state.loading"
        :data="state.data"
        :height="tableHeight"
        show-summary
        :summary-method="summaryMethod"
      >
        <el-table-column
          v-for="i in state.dataField"
          :key="i.prop"
          align="center"
          v-bind="i"
        />
      </el-table>

      <!--      <pagination
              v-if="state.total > 0"
              v-model:limit="queryParams.pageSize"
              v-model:page="queryParams.pageNum"
              v-model:total="state.total"
              @pagination="state.handleQuery()"
            />-->
    </el-card>
  </div>
</template>
