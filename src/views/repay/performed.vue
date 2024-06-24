<script lang="ts" setup>
import { reactive, ref } from "vue";
import { getPerformedList } from "@/api/repay";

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
    { prop: "lawyer", label: "回款归属律师" },
    { prop: "defendantName", label: "被告姓名" },
    {
      prop: "repayDate",
      label: "回款日期",
      sortable: true,
      formatter: (row: any) => {
        return row.repayDate?.slice(0, 10);
      },
    },
    { prop: "repayAmount", label: "回款金额", sortable: true },
    { prop: "sourceRepay", label: "是否平台回款" },
    { prop: "courtShortName", label: "法院" },
  ],
  data: [],
  handleQuery: function () {
    this.loading = true;
    getPerformedList()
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
  columns.forEach((column: any, index: any) => {
    if (index === 0) {
      sums[index] = "总计";
      return;
    } else if (column.property !== "repayAmount") return;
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
        :default-sort="{ prop: 'repayDate', order: 'ascending' }"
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
    </el-card>
  </div>
</template>
