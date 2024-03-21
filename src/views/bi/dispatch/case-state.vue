<script setup lang="ts">
import {
  listAllCasesForStatistics,
  listAllCasesPivotForStatistics,
} from "@/api/bi/case/index";

import { PivotRecord } from "@/api/bi/case/types";

defineOptions({
  name: "Role",
  inheritAttrs: false,
});

const loading = ref(false);
const pivotRecordRowCols = ref<string[]>([]);
const pivotRecordColCols = ref<string[]>([]);
const pivotRecordList = ref<PivotRecord[]>();

function updateRowsAndCols() {
  const keysSet = new Set<string>();
  pivotRecordList.value?.forEach((element) => {
    const keys = Object.keys(element.rowData);
    keys.forEach((key) => {
      keysSet.add(key);
    });
  });
  pivotRecordRowCols.value = Array.from(keysSet);
  keysSet.clear();

  const colSum: { [key: string]: number } = {};
  pivotRecordList.value?.forEach((element) => {
    const keys = Object.keys(element.colData);
    keys.forEach((key) => {
      keysSet.add(key);
    });

    element.colData["案件量"] = Array.from(
      Object.values(element.colData)
    ).reduce(
      (accumulator: any, currentValue: any) => accumulator + currentValue,
      0
    );

    Object.keys(element.colData).forEach((key) => {
      colSum[key] = (colSum[key] || 0) + element.colData[key];
    });
  });
  pivotRecordColCols.value = Array.from(keysSet);

  const firstRow = pivotRecordRowCols.value[0];
  const pivotRecord: PivotRecord = {};
  pivotRecord.rowData = { [firstRow]: "总计" };
  pivotRecord.colData = colSum;
  pivotRecordList.value?.push(pivotRecord);
}

/** 查询 */
function handleQuery() {
  loading.value = true;
  listAllCasesPivotForStatistics()
    .then(({ data }) => {
      pivotRecordList.value = data;
      updateRowsAndCols();
    })
    .finally(() => {
      loading.value = false;
    });
}

onMounted(() => {
  handleQuery();
});
</script>

<template>
  <div class="app-container">
    <div class="search-container">
      <el-form :inline="true">
        <el-form-item>
          <el-button type="primary" @click="handleQuery"
            ><i-ep-search />刷新</el-button
          >
        </el-form-item>
      </el-form>
    </div>

    <el-card shadow="never" class="table-container">
      <el-table
        v-loading="loading"
        :data="pivotRecordList"
        highlight-current-row
        border
        stripe
        :default-sort="{ prop: '案件量', order: 'descending' }"
      >
        <el-table-column
          align="center"
          v-for="key in pivotRecordRowCols"
          :key="key"
          :label="key"
          min-width="150"
        >
          <template #default="scope">
            <span style="font-weight: bold">{{
              scope.row.rowData[key] == "null" ? "无" : scope.row.rowData[key]
            }}</span>
          </template>
        </el-table-column>
        <el-table-column
          align="center"
          v-for="key in pivotRecordColCols"
          :key="key"
          :label="key"
          min-width="150"
        >
          <template #default="scope">
            <span>{{ scope.row.colData[key] }}</span>
          </template>
        </el-table-column>
        <el-table-column
          align="center"
          key="案件量"
          label="案件量"
          min-width="150"
        >
          <template #default="scope">
            <span>{{ scope.row.colData["案件量"] }}</span>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>
