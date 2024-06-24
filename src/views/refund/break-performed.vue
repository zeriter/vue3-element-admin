<script lang="ts" setup>
import { nextTick, reactive, ref } from "vue";
import { AnswerPageQuery } from "@/api/answer/types";
import { getList } from "@/api/answer";

defineOptions({
  name: "Repayment",
  inheritAttrs: false,
});

const state = reactive<any>({
  loading: false,
  total: 0,
  dataField: [
    { prop: "day", label: "统计日期", width: 160 },
    { prop: "id", label: "案件ID" },
    { prop: "caseLawyer", label: "办案律师" },
    { prop: "defendantName", label: "被告姓名" },
    { prop: "shouldRepay", label: "应还金额" },
    { prop: "nowRepay", label: "实还金额" },
    { prop: "unRepay", label: "未还金额" },
    { prop: "court", label: "法院" },
    { prop: "lastRepay", label: "上次还款日期" },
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
    queryParams.pageNum = 1;
    nextTick(() => {
      state.handleQuery();
    });
  },
});

const queryFormRef = ref(ElForm); // 查询表单
const queryParams = reactive<AnswerPageQuery>({
  pageNum: 1,
  pageSize: 10,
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

<template>
  <div class="app-container">
    <el-card class="table-container" shadow="never">
      <el-table
        ref="dataTableRef"
        v-loading="state.loading"
        :data="state.data"
        :height="tableHeight"
        :default-sort="{ prop: 'repayDate', order: 'descending' }"
      >
        <el-table-column
          v-for="i in state.dataField"
          :key="i.prop"
          align="center"
          v-bind="i"
        />
      </el-table>

      <pagination
        v-if="state.total > 0"
        v-model:limit="queryParams.pageSize"
        v-model:page="queryParams.pageNum"
        v-model:total="state.total"
        @pagination="state.handleQuery()"
      />
    </el-card>
  </div>
</template>
