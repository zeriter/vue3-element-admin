<script lang="ts" setup>
import { reactive, ref } from "vue";
import { getKpiList } from "@/api/repay";

defineOptions({
  name: "Repayment",
  inheritAttrs: false,
});

const state = reactive<any>({
  loading: false,
  total: 0,
  dataField: [
    { type: "index", label: "序号", width: 60 },
    { prop: "groupName", label: "分组" },
    { prop: "lawyer", label: "办案律师" },
    {
      prop: "kpiLevel",
      label: "KPI定档",
      formatter: (row: any) => {
        return Math.floor(row.kpiLevel) / 10000 + "万";
      },
    },
    {
      prop: "repayAmount",
      label: "实际业绩回款",
      sortable: true,
      formatter: (row: any) => {
        return (Math.floor(row.repayAmount) / 10000).toFixed(3) + "万";
      },
    },
    {
      prop: "lv",
      label: "KPI达成率",
      formatter: (row: any) => {
        return (
          (
            100 *
            (Math.floor(row.repayAmount) / Math.floor(row.kpiLevel))
          ).toFixed(1) + "%"
        );
      },
    },
    { prop: "leaderRepayAmount", label: "组长分配回款", sortable: true },
    {
      prop: "repayAmount",
      label: "实际总回款",
      sortable: true,
      formatter: (row: any) => {
        return (
          (Math.floor(row.repayAmount + row.leaderRepayAmount) / 10000).toFixed(
            3
          ) + "万"
        );
      },
    },
  ],
  data: [],
  handleQuery: function () {
    this.loading = true;
    getKpiList()
      .then(({ data }) => {
        this.data = data;
        // this.total = data.total;
      })
      .finally(() => {
        this.loading = false;
      });
  },
});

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
  console.log(dataTableRef);
});
</script>

<template>
  <div class="app-container">
    <el-card class="table-container" shadow="never">
      <el-table
        ref="dataTableRef"
        v-loading="state.loading"
        v-changeHeight="dataTableRef"
        :data="state.data"
        :height="tableHeight"
      >
        <!--        show-summary-->
        <!--        :summary-method="summaryMethod"-->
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
