<script setup lang="ts">
import {
  listAllCasesForStatistics,
  listAllCasesPivotForStatistics,
} from "@/api/bi/case/index";
import * as XLSX from "xlsx";
import { useUserStore } from "@/store/modules/user";
import { PivotResult, PivotConfig } from "@/api/bi/case/types";

defineOptions({
  name: "Role",
  inheritAttrs: false,
});

const loading = ref(false);
const pivotResult = ref<PivotResult>({
  rows: [],
  cols: [],
  data: [],
});
const userStore = useUserStore();
const font = reactive({
  color: "rgba(0, 0, 0, .1)",
});

function updateRowsAndCols() {
  const rows = pivotResult.value?.rows;
  if (rows) {
    pivotResult.value?.data?.forEach((element) => {
      let sum = 0;
      for (const key in element) {
        if (!rows.includes(key)) {
          sum = sum + element[key];
        }
      }
      element["案件量"] = sum;
    });
  }
}

function handleSortChange({ prop, order }: { prop: string; order: any }) {
  if (order == null) {
    prop = "案件量";
    order = "descending";
  }

  pivotResult.value?.data?.sort((a, b) => {
    let aValue = a.hasOwnProperty(prop) ? a[prop] : 0;
    let bValue = b.hasOwnProperty(prop) ? b[prop] : 0;

    if (order === "ascending") {
      return aValue < bValue ? -1 : 1;
    } else {
      return aValue > bValue ? -1 : 1;
    }
  });
}

/** 查询 */
function handleQuery() {
  loading.value = true;
  const pivotConfig: PivotConfig = {
    rowFields: ["案件状态ID", "案件状态"],
    columnFields: ["案源方"],
    aggregateField: "案件ID",
    funcName: "count",
  };
  listAllCasesPivotForStatistics(pivotConfig)
    .then(({ data }) => {
      pivotResult.value = data;
      pivotResult.value.data?.forEach((element) => {
        element.案件状态ID = parseInt(element.案件状态ID);
      });
      updateRowsAndCols();
    })
    .finally(() => {
      loading.value = false;
    });
}

const downloadExcel = () => {
  if (pivotResult.value?.data) {
    const ws = XLSX.utils.json_to_sheet(pivotResult.value.data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
    XLSX.writeFile(wb, "data.xlsx");
  }
};

onMounted(() => {
  handleQuery();
});
</script>

<template>
  <el-watermark
    :font="font"
    :content="[userStore.user?.nickname || '', userStore.user?.mobile || '']"
  >
    <div class="app-container">
      <div class="search-container">
        <el-form :inline="true">
          <el-form-item>
            <el-button type="primary" @click="handleQuery"
              ><i-ep-search />刷新</el-button
            >
            <el-button type="primary" @click="downloadExcel"
              ><i-ep-download />下载</el-button
            >
          </el-form-item>
        </el-form>
      </div>

      <el-card shadow="never" class="table-container">
        <el-table
          v-loading="loading"
          :data="pivotResult.data"
          highlight-current-row
          border
          stripe
          show-summary
          :default-sort="{ prop: '案件量', order: 'descending' }"
          @sort-change="handleSortChange"
        >
          <el-table-column
            align="center"
            v-for="key in pivotResult.rows?.filter(
              (item) => item != '案件状态ID'
            )"
            :key="key"
            prop="案件状态ID"
            :label="key"
            sortable
            min-width="150"
          >
            <template #default="scope">
              <span style="font-weight: bold">{{
                scope.row[key] == "null" ? "无" : scope.row[key]
              }}</span>
            </template>
          </el-table-column>
          <el-table-column
            align="center"
            v-for="key in pivotResult.cols"
            :key="key"
            :prop="key"
            :label="key"
            sortable="custom"
            min-width="150"
          >
            <template #default="scope">
              <span>{{ scope.row[key] }}</span>
            </template>
          </el-table-column>
          <el-table-column
            align="center"
            key="案件量"
            prop="案件量"
            label="案件量"
            sortable="custom"
            min-width="150"
          >
            <template #default="scope">
              <span>{{ scope.row["案件量"] }}</span>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>
  </el-watermark>
</template>
