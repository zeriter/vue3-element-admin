<template>
  <el-dialog
    v-model="visibleState"
    :title="title"
    width="800px"
    @close="handleDialogClose"
  >
    <el-form ref="formRef" :model="model" :rules="rules" label-width="90px">
      <el-divider content-position="left">自动关联区域</el-divider>
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="接听号码" prop="calleePhone">
            <el-input v-model="model.calleePhone" :disabled="!!model.id" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="来电号码" prop="callPhone">
            <el-input v-model="model.callPhone" :disabled="!!model.id" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="来电类型" prop="callType">
            <el-select
              v-model="model.callType"
              :disabled="!!model.id"
              clearable
            >
              <el-option
                v-for="item in pageSelectOptions.callTypeOption"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="案件ID" prop="caseId">
            <el-input
              v-model="model.caseId"
              :disabled="disableCaseInput"
              placeholder="输入案件ID后，会自动查询被告等信息"
              @input="handleCaseInput"
            >
              <template #prefix>
                <div
                  v-show="
                    model.caseId &&
                    caseLoadingStatus === LoadingStatus.END &&
                    !model.hasCaseDetail
                  "
                  class="el-form-item__info"
                >
                  未查询到对应案件ID的信息，请重新输入
                </div>
              </template>
              <template #suffix>
                <el-icon
                  v-if="caseLoadingStatus === LoadingStatus.START"
                  :size="16"
                >
                  <Loading />
                </el-icon>
              </template>
            </el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="被告" prop="borrowerName">
            <el-input v-model="model.borrowerName" disabled />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="原告" prop="plaintiffName">
            <el-input v-model="model.plaintiffName" disabled />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="法院" prop="courtName">
            <el-input v-model="model.courtName" disabled />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="律师" prop="lawyerName">
            <el-input v-model="model.lawyerName" disabled />
          </el-form-item>
        </el-col>
      </el-row>
      <el-divider content-position="left">信息登记区域</el-divider>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="来电人姓名" prop="callName">
            <el-input v-model="model.callName" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="自定义标签" prop="label">
            <el-select v-model="model.label" clearable filterable>
              <el-option
                v-for="item in pageSelectOptions.labelOption"
                :key="item.name"
                :label="`${item.name ? item.name : '未设置'}（${
                  item.count
                }案）`"
                :value="item.name ? item.name : '未设置'"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="来电诉求" prop="callDemands">
        <el-input v-model="model.callDemands" rows="2" type="textarea" />
      </el-form-item>
      <el-divider content-position="left">信息推送操作区域</el-divider>
      <el-form-item label="推送对象" prop="pushUserIds">
        <el-select v-model="model.pushUserIds" clearable filterable multiple>
          <el-option
            v-for="item in pageSelectOptions.pushUserIdOption"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="推送案管" prop="ifPushCaseManage">
        <el-switch
          v-model="model.ifPushCaseManage"
          :active-value="1"
          :inactive-value="0"
          active-text="是"
          inactive-text="否"
        />
      </el-form-item>
      <el-form-item label="录音回放" prop="recordUrl">
        <el-link
          :href="model.recordUrl"
          :icon="Document"
          target="_blank"
          type="primary"
        >
          录音
        </el-link>
      </el-form-item>
    </el-form>
    <!-- 弹窗底部操作按钮 -->
    <template #footer>
      <div class="dialog-footer">
        <el-button type="info" @click="handleSubmit(1)">推 送</el-button>
        <el-button type="primary" @click="handleSubmit(0)">确 定</el-button>
        <el-button @click="handleDialogClose">取 消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import { reactive, ref, watch } from "vue";
import type { FormInstance } from "element-plus";
import { debounce } from "lodash-es";
import { getCaseInfo } from "@/api/case/main";
import { addFeePayment, updateFeePayment } from "@/api/fee";
import { FeePaymentForm } from "@/api/fee/types";
import { Document, Loading } from "@element-plus/icons-vue";
import { keyToValue } from "@/utils";
import { AnswerForm } from "@/api/answer/types";
import { doCreate, doEdit } from "@/api/answer";

interface FeeDialogProp {
  visible: boolean;
  title: string;
  record: FeePaymentForm | null;
  selectOptions: any;
  disableCaseInput?: boolean;
  handleSuccess: (record: FeePaymentForm | null) => void;
  handleClose: () => void;
}

enum LoadingStatus {
  DEFAULT = "",
  START = "start",
  END = "end",
}

const props = defineProps<FeeDialogProp>();
const formRef = ref<FormInstance>();
// 案件ID信息查询状态
const caseLoadingStatus = ref<LoadingStatus>(LoadingStatus.DEFAULT);

const pageSelectOptions = reactive<any>({
  labelOption: [],
  pushUserIdOption: [],
  callTypeOption: [],
});

watch(
  () => props.selectOptions,
  (newVal: any) => {
    keyToValue(pageSelectOptions, newVal);
  },
  { deep: true }
);

// 跟父组件的props.visible进行双向绑定
const emit = defineEmits(["update:visible"]);
let visibleState = computed({
  get: () => props.visible,
  set: (val) => {
    emit("update:visible", val);
  },
});

const initModel = {
  id: 0,
  callTime: "",
  callPhone: "",
  calleePhone: "",
  callType: "",
  callName: "",
  callDemands: "",
  caseId: 0,
  plaintiffName: "",
  borrowerName: "",
  courtId: 0,
  courtName: "",
  lawyerId: 0,
  lawyerName: "",
  pushUserId: "",
  answerUserId: 0,
  answerUserName: "",
  label: "",
  pushUserIds: [],
  type: "",
  hasCaseDetail: false,
  recordUrl: "",
  ifPushCaseManage: 0,
};
// 监听props的变化
const model = reactive<AnswerForm>({ ...props.record });
watch(
  () => props.record,
  (newVal: AnswerForm | null) => {
    if (newVal) {
      Object.assign(model, newVal);
    }
  }
);

// 校验规则
const rules = reactive({
  feePaymentDate: [
    {
      required: true,
      message: "请输入正确的日期",
      trigger: "blur",
    },
  ],
  feeAmount: [
    {
      required: true,
      // pattern: /\d+(\.\d+)?/,
      validator: (rule: any, value: number, callback: any) => {
        if (!value || value <= 0) {
          callback(new Error("数量必须大于0"));
        } else {
          callback();
        }
      },
      message: "请输入正确的金额",
      trigger: "blur",
    },
  ],
  feeType: [
    {
      required: true,
      message: "请选择缴费类型",
      trigger: "blur",
    },
  ],
});

function formatDate(date: Date) {
  date = date || new Date();
  const year: number = date.getFullYear();
  const month: number = date.getMonth() + 1;
  const day: number = date.getDate();
  return `${year}-${month.toString().padStart(2, "0")}-${day
    .toString()
    .padStart(2, "0")}`;
}

// 案件ID输入，debounce 500ms后执行查询
const handleCaseInput = debounce((value: string | number) => {
  if (value) {
    caseLoadingStatus.value = LoadingStatus.START;
    getCaseInfo(String(value))
      .then(({ data }) => {
        if (data) {
          const detail = data;
          model.hasCaseDetail = true;
          model.lawyerId = detail.lawyerId;
          model.lawyerName = detail.lawyer;
          model.borrowerName = detail.borrowerName;
          model.plaintiffName = detail.spvName;
          model.courtName = detail.courtShortName;
        } else {
          model.hasCaseDetail = false;
          model.lawyerId = 0;
          model.lawyerName = "";
          model.borrowerName = "";
          model.plaintiffName = "";
          model.courtName = "";
        }
      })
      .finally(() => {
        caseLoadingStatus.value = LoadingStatus.END;
      });
  }
}, 500);

const instance = getCurrentInstance()?.appContext.config.globalProperties;
function handleDialogClose() {
  if (!!instance?.$route) {
    instance.$router.push({ path: "/case/answer" });
    // return
  }
  // 重置form
  formRef.value?.resetFields();
  Object.assign(model, initModel);
  // 关闭弹窗
  visibleState.value = false;
  // 通知父组件
  props.handleClose && props.handleClose();
}

function handleSubmit(push: number) {
  formRef.value?.validate((valid: any) => {
    if (valid && model) {
      let submitAction;
      if (model.id) {
        submitAction = doEdit;
      } else {
        submitAction = doCreate;
        model.type = "人工生成";
      }
      if (!model.pushUserIds?.length) model.ifPushCaseManage = 1;
      model.ifPush = push ? 1 : 0;
      submitAction(model as any as AnswerForm).then(() => {
        ElMessage.success("操作成功");
        // 关闭弹窗
        handleDialogClose();
        // 通知父组件
        props.handleSuccess && props.handleSuccess(model);
      });
    }
  });
}
</script>
