<script setup lang="ts">
import audio_player from "@/components/AudioPlayer/index.vue";
import { getCdrPage, listCdrRecords } from "@/api/call-center/cdr/index";
import { listSeat } from "@/api/call-center/seat/index";

import {
  CdrPageQuery,
  CdrPageVO,
  CdrPageResult,
  CdrRecordVO,
} from "@/api/call-center/cdr/types";
import { Seat } from "@/api/call-center/seat/types";
import { TableColumnCtx } from "element-plus";

defineOptions({
  name: "Role",
  inheritAttrs: false,
});

const queryFormRef = ref(ElForm);

const loading = ref(false);
const ids = ref<number[]>([]);
const total = ref(0);

const dateTimeRange = ref("");

const queryParams = reactive<CdrPageQuery>({
  pageNum: 1,
  pageSize: 10,
});

watch(dateTimeRange, (newVal) => {
  if (newVal) {
    queryParams.startTime = newVal[0];
    queryParams.endTime = newVal[1] + " 23:59:59";
  } else {
    queryParams.startTime = undefined;
    queryParams.endTime = undefined;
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

const cdrList = ref<CdrPageVO[]>();
const userList = ref<Seat[]>();
const seatList = ref<Seat[]>();

let buttonRect: DOMRect | null = null;
const audioVisible = ref<boolean>(false);
const audioTop = ref<number>(0);
const audioLeft = ref<number>(0);
const audioSrc = ref<string>("");

/** 查询 */
function handleQuery(resetPage = false) {
  loading.value = true;

  if (queryParams.keywords) {
    queryParams.keywords = queryParams.keywords.replace("-", "");
  }

  getCdrPage(queryParams)
    .then(({ data }) => {
      cdrList.value = data.list;
      total.value = data.total;
    })
    .finally(() => {
      if (typeof resetPage === "boolean" && resetPage === true) {
        queryParams.pageNum = 1;
      }
      loading.value = false;
    });
}

/** 重置查询 */
function resetQuery() {
  queryFormRef.value.resetFields();
  dateTimeRange.value = "";
  queryParams.pageNum = 1;
  queryParams.startTime = undefined;
  queryParams.endTime = undefined;
  handleQuery();
}

function pad(number: number): string {
  return String(number).padStart(2, "0");
}

function formatDuration(value: number): string {
  const hours: number = Math.floor(value / 3600);
  const minutes: number = Math.floor((value % 3600) / 60);
  const seconds: number = value % 60;

  return `${hours}:${pad(minutes)}:${pad(seconds)}`;
}

function formatDurationTable(
  row: any,
  column: TableColumnCtx<any>,
  value: number,
  index: number
) {
  return formatDuration(value);
}

function formatInputPhoneNumber(phoneNumber: string): string {
  if (!phoneNumber) return "";

  if (phoneNumber.startsWith("0086")) {
    phoneNumber = phoneNumber.substring(4);
  }

  const regex = /^(0(([12]\d)|([^12]\d{2})))[^-]/;
  const matches = phoneNumber.match(regex);

  // 如果匹配到了区号，则返回提取到的区号；否则返回空字符串
  const code = matches ? matches[1] : "";
  phoneNumber = phoneNumber.substring(code.length);
  if (code.length == 0) {
    return phoneNumber;
  } else {
    return code + "-" + phoneNumber;
  }
}

// 自定义显示格式
function formatPhoneNumber(
  row: any,
  column: TableColumnCtx<any>,
  phoneNumber: string,
  index: number
): string {
  return formatInputPhoneNumber(phoneNumber);
}

const updateButtonRect = (event: MouseEvent) => {
  const target = event.target as HTMLElement;
  buttonRect = target.getBoundingClientRect();
};

function openAudioDialog(sessionId: string) {
  listCdrRecords(sessionId).then(({ data }) => {
    for (const record of data) {
      if (record.endpointUser.includes("@")) {
        audioSrc.value = record.recordUrl;
      }
    }

    if (buttonRect) {
      audioLeft.value = buttonRect.left - 320;
      audioTop.value = buttonRect.top - buttonRect.height;
    }

    audioVisible.value = true;
  });
}

function downloadMp3(mp3Url: string) {
  const link = document.createElement("a");
  link.href = mp3Url;

  link.download = "audio.mp3";
  document.body.appendChild(link);
  link.click();

  document.body.removeChild(link);
  ElMessage.success("MP3 文件下载成功！");
}

function onDownloadMp3(sessionId: string) {
  listCdrRecords(sessionId).then(({ data }) => {
    for (const record of data) {
      if (record.endpointUser.includes("@")) {
        downloadMp3(record.recordUrl);
        return;
      }
    }
  });
}

onMounted(() => {
  window.addEventListener("click", updateButtonRect);

  listSeat(null).then(({ data }) => {
    seatList.value = data;
    userList.value = data.filter((seat) => seat.userId != undefined);
  });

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
            placeholder="主叫号码/被叫号码"
            clearable
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item
          v-hasPerm="['cc:cdr:selectLawyer']"
          label="律师&助理"
          prop="userId"
        >
          <el-select
            v-model="queryParams.userId"
            filterable
            clearable
            placeholder="全部"
            class="!w-[100px]"
          >
            <el-option
              v-for="item in userList"
              :key="item.id"
              :label="item.userName"
              :value="item.userId"
            />
          </el-select>
        </el-form-item>
        <el-form-item
          v-hasPerm="['cc:cdr:selectLawyer']"
          label="坐席"
          prop="userId"
        >
          <el-select
            v-model="queryParams.seat"
            filterable
            clearable
            placeholder="全部"
            class="!w-[100px]"
          >
            <el-option
              v-for="item in seatList"
              :key="item.id"
              :label="item.seatName"
              :value="item.seatName"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="会话方向" prop="direction">
          <el-select
            v-model="queryParams.direction"
            placeholder="全部"
            clearable
            class="!w-[100px]"
          >
            <el-option label="呼入" value="呼入" />
            <el-option label="呼出" value="呼出" />
          </el-select>
        </el-form-item>
        <el-form-item label="通话结果" prop="endStatusString">
          <el-select
            v-model="queryParams.endStatusString"
            placeholder="全部"
            clearable
            class="!w-[100px]"
          >
            <el-option label="正常结束" value="正常结束" />
            <el-option label="系统错误" value="系统错误" />
            <el-option label="IVR期间用户放弃" value="IVR期间用户放弃" />
            <el-option
              label="会话排队期间用户放弃"
              value="会话排队期间用户放弃"
            />
            <el-option
              label="会话振铃期间用户放弃"
              value="会话振铃期间用户放弃"
            />
            <el-option label="无坐席在线" value="无坐席在线" />
            <el-option label="非工作时间" value="非工作时间" />
            <el-option label="IVR后直接结束" value="IVR后直接结束" />
            <el-option label="呼入黑名单" value="呼入黑名单" />
            <el-option label="未接通" value="未接通" />
            <el-option label="未知状态" value="未知状态" />
            <el-option label="未接听" value="未接听" />
            <el-option label="拒接挂断" value="拒接挂断" />
            <el-option label="关机" value="关机" />
            <el-option label="空号" value="空号" />
            <el-option label="通话中" value="通话中" />
            <el-option label="欠费" value="欠费" />
            <el-option label="运营商线路异常" value="运营商线路异常" />
            <el-option label="主叫取消" value="主叫取消" />
            <el-option label="不在服务区" value="不在服务区" />
            <el-option label="客户端错误" value="客户端错误" />
          </el-select>
        </el-form-item>

        <el-form-item label="通话时间">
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
        :data="cdrList"
        highlight-current-row
        border
      >
        <el-table-column
          label="律师&助理"
          align="center"
          prop="userName"
          min-width="100"
          fixed="left"
        />
        <el-table-column
          label="通话时长"
          align="center"
          prop="duration"
          :formatter="formatDurationTable"
          width="100"
          fixed="left"
        />
        <el-table-column
          label="会话方向"
          align="center"
          prop="direction"
          min-width="100"
          fixed="left"
        />
        <el-table-column
          label="通话结果"
          align="center"
          prop="endStatusString"
          min-width="100"
          fixed="left"
        />
        <el-table-column
          label="开始时间"
          align="center"
          prop="startTimestamp"
          min-width="170"
        />
        <el-table-column label="号码归属地" align="center" min-width="100">
          <template #default="{ row }">
            <span>{{
              row.telProvince
                ? row.telProvince + " / " + row.telCity
                : row.telCity
            }}</span>
          </template>
        </el-table-column>
        <el-table-column
          label="主叫号码"
          align="center"
          prop="caller"
          min-width="150"
          :formatter="formatPhoneNumber"
        />
        <el-table-column
          label="被叫号码"
          align="center"
          prop="callee"
          min-width="150"
          :formatter="formatPhoneNumber"
        />
        <el-table-column
          label="挂断方"
          align="center"
          prop="hungupSide"
          min-width="100"
        />
        <el-table-column
          label="坐席号码"
          align="center"
          prop="seatPhone"
          min-width="100"
          :formatter="formatPhoneNumber"
        />
        <el-table-column
          label="结束时间"
          align="center"
          prop="endedTimestamp"
          min-width="200"
        />
        <el-table-column
          align="center"
          fixed="right"
          label="操作"
          min-width="150"
        >
          <template #default="scope">
            <el-button
              type="primary"
              size="small"
              link
              @click="openAudioDialog(scope.row.sessionId)"
              >播放录音
            </el-button>
            <el-button
              type="primary"
              size="small"
              link
              @click="onDownloadMp3(scope.row.sessionId)"
              v-hasPerm="['cc:cdr:downloadRecord']"
              >下载
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <pagination
        v-if="total > 0"
        v-model:total="total"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        @pagination="handleQuery"
      />
    </el-card>
    <audio_player
      :isVisible="audioVisible"
      :top="audioTop"
      :left="audioLeft"
      :audioSrc="audioSrc"
      @hide="audioVisible = false"
    />
  </div>
</template>
