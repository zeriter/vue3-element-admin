<script setup lang="ts">
import audio_player from "@/components/AudioPlayer/index.vue";
import { listCases } from "@/api/case/main/index";
import {
  listClients,
  listCaseLawyers,
  listCaseCourts,
  listCaseStates,
  listSueTpls,
} from "@/api/case/misc/index";

import {
  CasePageQuery,
  CasePageVO,
  CasePageResult,
} from "@/api/case/main/types";
import {
  ClientVO,
  SueTplVO,
  CaseStateVO,
  LawyerVO,
  CourtVO,
} from "@/api/case/misc/types";

import { toRefs } from "vue";
import { TableColumnCtx } from "element-plus";

defineOptions({
  name: "Case",
  inheritAttrs: false,
});

const queryFormRef = ref(ElForm);

const loading = ref(false);
const ids = ref<number[]>([]);
const total = ref(0);

const dateTimeRange = ref("");

const queryParams = reactive<CasePageQuery>({
  pageNum: 1,
  pageSize: 10,
});

watch(dateTimeRange, (newVal) => {
  if (newVal) {
    queryParams.followStartTime = newVal[0];
    queryParams.followEndTime = newVal[1] + " 23:59:59";
  } else {
    queryParams.followStartTime = undefined;
    queryParams.followEndTime = undefined;
  }
});

const shortcuts = [
  {
    text: "今天",
    value: () => {
      const end = new Date();
      const start = new Date();
      return [start, end];
    },
  },
  {
    text: "最近一周",
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 7);
      return [start, end];
    },
  },
  {
    text: "最近一月",
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 30);
      return [start, end];
    },
  },
  {
    text: "最近三月",
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 90);
      return [start, end];
    },
  },
];

const caseList = ref<CasePageVO[]>();
const clientList = ref<ClientVO[]>();
const lawyerList = ref<LawyerVO[]>();
const courtList = ref<CourtVO[]>();
const caseStateList = ref<CaseStateVO[]>();
const sueTplList = ref<SueTplVO[]>();

function updateStatistics() {
  let copiedQueryParams = JSON.parse(JSON.stringify(queryParams));
  copiedQueryParams.clientId = undefined;
  listClients(copiedQueryParams).then(({ data }) => {
    clientList.value = data;
  });

  copiedQueryParams = JSON.parse(JSON.stringify(queryParams));
  copiedQueryParams.lawyerId = undefined;
  listCaseLawyers(copiedQueryParams).then(({ data }) => {
    lawyerList.value = data;
  });

  copiedQueryParams = JSON.parse(JSON.stringify(queryParams));
  copiedQueryParams.courtIds = undefined;
  listCaseCourts(copiedQueryParams).then(({ data }) => {
    courtList.value = data;
  });

  copiedQueryParams = JSON.parse(JSON.stringify(queryParams));
  copiedQueryParams.stateId = undefined;
  listCaseStates(copiedQueryParams).then(({ data }) => {
    caseStateList.value = data;
  });

  copiedQueryParams = JSON.parse(JSON.stringify(queryParams));
  copiedQueryParams.sueTplId = undefined;
  listSueTpls(copiedQueryParams).then(({ data }) => {
    sueTplList.value = data;
  });
}

/** 查询 */
function handleQuery(resetPage = false) {
  loading.value = true;

  listCases(queryParams)
    .then(({ data }) => {
      caseList.value = data.list;
      total.value = data.total;
    })
    .finally(() => {
      if (typeof resetPage === "boolean" && resetPage === true) {
        queryParams.pageNum = 1;
      }
      loading.value = false;
    });

  updateStatistics();
}

/** 重置查询 */
function resetQuery() {
  queryFormRef.value.resetFields();
  dateTimeRange.value = "";
  queryParams.pageNum = 1;
  queryParams.followStartTime = undefined;
  queryParams.followEndTime = undefined;
  handleQuery();
}

const eventTypeNameMap: Record<number, string> = {
  [1]: "主动联系法院",
  [2]: "法院回联",
  [3]: "法院短信通知",
  [4]: "律师平台反馈",
  [5]: "执行操作",
  [6]: "系统录入",
  [7]: "其他",
  [8]: "广东诉讼服务网反馈",
};

onMounted(() => {
  handleQuery();
});
</script>

<template>
  <div class="app-container">
    <div class="search-container">
      <el-form ref="queryFormRef" :model="queryParams" :inline="true">
        <el-form-item prop="keywords" label="关键字">
          <el-input
            v-model="queryParams.keywords"
            placeholder="法院/被告姓名/省市区/案号"
            clearable
            @keyup.enter="handleQuery"
            class="!w-[200px]"
          />
        </el-form-item>
        <el-form-item label="案源方" prop="clientId">
          <el-select
            v-model="queryParams.clientId"
            placeholder="全部"
            filterable
            clearable
            collapse-tags
            class="!w-[200px]"
          >
            <el-option
              v-for="item in clientList"
              :key="item.id"
              :label="`${item.name}（${item.count}案）`"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="律师" prop="lawyerId">
          <el-select
            v-model="queryParams.lawyerId"
            filterable
            clearable
            placeholder="全部"
            class="!w-[300px]"
          >
            <el-option
              v-for="item in lawyerList"
              :key="item.id"
              :label="`${item.name}（${item.count}案）`"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="法院" prop="courtIds">
          <el-select
            v-model="queryParams.courtIds"
            filterable
            clearable
            multiple
            placeholder="全部"
            class="!w-[200px]"
          >
            <el-option
              v-for="item in courtList"
              :key="item.id"
              :label="`${item.name}（${item.count}案）`"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="案件状态" prop="stateId">
          <el-select
            v-model="queryParams.stateId"
            filterable
            clearable
            placeholder="全部"
            class="!w-[200px]"
          >
            <el-option
              v-for="item in caseStateList"
              :key="item.id"
              :label="`${item.name}（${item.count}案）`"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="批次模板" prop="sueTplId">
          <el-select
            v-model="queryParams.sueTplId"
            filterable
            clearable
            placeholder="全部"
            class="!w-[250px]"
          >
            <el-option
              v-for="item in sueTplList"
              :key="item.id"
              :label="`${item.name}（${item.count}案）`"
              :value="item.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="最新跟进时间">
          <el-date-picker
            class="!w-[240px]"
            v-model="dateTimeRange"
            type="daterange"
            range-separator="~"
            start-placeholder="开始时间"
            end-placeholder="截止时间"
            value-format="YYYY-MM-DD"
            :shortcuts="shortcuts"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleQuery(true)"
            ><i-ep-search />搜索</el-button
          >
          <el-button @click="resetQuery"><i-ep-refresh />重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <el-card shadow="never" class="table-container">
      <el-table
        ref="dataTableRef"
        v-loading="loading"
        :data="caseList"
        highlight-current-row
        max-height="800"
        border
      >
        <el-table-column
          label="案件ID"
          align="center"
          prop="id"
          min-width="60"
          fixed="left"
        />
        <el-table-column
          label="律师"
          align="center"
          prop="lawyer"
          width="80"
          fixed="left"
        />
        <el-table-column
          label="案源方"
          align="center"
          prop="client"
          min-width="80"
          fixed="left"
        />
        <el-table-column
          label="被告姓名"
          align="center"
          prop="borrowerName"
          min-width="100"
        />
        <el-table-column
          label="法院"
          align="center"
          prop="courtShortName"
          min-width="150"
          fixed="left"
        />
        <el-table-column
          label="案件状态"
          align="center"
          prop="state"
          min-width="100"
          fixed="left"
        />
        <el-table-column label="办案日志" align="left" width="500">
          <template #default="scope">
            <div
              v-if="scope.row.followRecords"
              style="max-height: 200px; overflow: auto"
            >
              <el-timeline>
                <el-timeline-item
                  v-for="item in scope.row.followRecords"
                  :key="item.createTime"
                  :timestamp="
                    item.createTime + ' ' + eventTypeNameMap[item.eventType]
                  "
                  placement="top"
                >
                  {{ item.content }}
                </el-timeline-item>
              </el-timeline>
            </div>
            <div v-else>无跟进记录</div>
          </template>
        </el-table-column>
        <el-table-column
          label="省份"
          align="center"
          prop="province"
          min-width="100"
        />
        <el-table-column
          label="城市"
          align="center"
          prop="city"
          min-width="100"
        />
        <el-table-column
          label="诉讼模板"
          align="center"
          prop="sueTpl"
          min-width="100"
        />
        <el-table-column
          label="资产数量"
          align="center"
          prop="assetCount"
          min-width="100"
        />
        <el-table-column
          label="本息总和"
          align="center"
          prop="sueDebtTotalAmount"
          min-width="100"
        />
        <el-table-column
          label="案号"
          align="center"
          prop="caseNumbersInfo"
          min-width="100"
        />
        <el-table-column
          label="最新跟进时间"
          align="center"
          prop="lastFollowTime"
          min-width="170"
        />
      </el-table>

      <pagination
        v-if="total > 0"
        v-model:total="total"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        @pagination="handleQuery"
      />
    </el-card>
  </div>
</template>
