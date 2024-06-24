<script setup lang="ts">
import { nextTick, reactive, ref } from "vue";

const props = defineProps(["tableData", "dataField"]);
const emit = defineEmits(["update:tableData", "handleQuery"]);

const queryFormRef = ref(ElForm); // 查询表单
const queryParams = reactive<any>({
  pageNum: 1,
  pageSize: 10,
});

const state = reactive<any>({
  loading: false,
  total: 0,
  dataField: [],
  data: [],
  handleQuery: function () {
    this.loading = true;
    emit("handleQuery");
    /*getList(queryParams)
      .then(({data}) => {
        this.data = data.list;
        this.total = data.total;
      })
      .finally(() => {
        this.loading = false;
      });*/
  },
  resetQuery: function () {
    queryFormRef.value.resetFields();
    queryParams.pageNum = 1;
    nextTick(() => {
      state.handleQuery();
    });
  },
});

watchEffect(() => {
  state.dataField = props.dataField;
  state.data = props.tableData;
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
  <el-table
    ref="dataTableRef"
    v-loading="state.loading"
    :data="props.tableData"
    :height="tableHeight"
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
</template>
