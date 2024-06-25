<template>
  <el-dialog
    v-model="visibleState"
    :title="title"
    width="800px"
    @close="handleDialogClose"
  >
    <el-form ref="formRef" :model="model" :rules="rules" label-width="100px">
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="接听号码" prop="calleePhone">
            <el-input v-model="model.calleePhone" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="来电号码" prop="callPhone">
            <el-input v-model="model.callPhone" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="来电类型" prop="callType">
            <el-select v-model="model.callType" clearable>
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
                  v-if="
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
            <el-input v-model="model.borrowerName" :disabled="!!model.caseId" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="原告" prop="plaintiffName">
            <el-input
              v-model="model.plaintiffName"
              :disabled="!!model.caseId"
            />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="法院" prop="courtName">
            <el-input v-model="model.courtName" :disabled="!!model.caseId" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="律师" prop="lawyerName">
            <el-input v-model="model.lawyerName" :disabled="!!model.caseId" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="来电人姓名" prop="callName">
            <el-input v-model="model.callName" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="自定义标签" prop="label">
            <el-select v-model="model.label" allow-create clearable filterable>
              <el-option
                v-for="item in pageSelectOptions.labelOption"
                :key="item.id"
                :label="`${item.name ? item.name : '未设置'}`"
                :value="item.name ? item.name : '未设置'"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="来电诉求" prop="callDemands">
        <el-input v-model="model.callDemands" rows="2" type="textarea" />
      </el-form-item>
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
      <el-form-item label="录音回放" prop="recordUrl" v-if="!!model.recordUrl">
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
        <el-button type="success" @click="handleSubmit(1)">推 送</el-button>
        <el-button type="primary" @click="handleSubmit(0)">保 存</el-button>
        <el-button @click="visibleState = false">取 消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import { reactive, ref, watch } from "vue";
import type { FormInstance } from "element-plus";
import { debounce } from "lodash-es";
import { getCaseInfo } from "@/api/case/main";
import { Document, Loading } from "@element-plus/icons-vue";
import { keyToValue } from "@/utils";
import { AnswerForm } from "@/api/case/answer/types";
import { doCreate, doEdit } from "@/api/case/answer";

interface FeeDialogProp {
  visible: boolean;
  title: string;
  record: AnswerForm | null;
  selectOptions: any;
  disableCaseInput?: boolean;
  handleSuccess: (record: AnswerForm | null) => void;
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
      caseLoadingStatus.value = LoadingStatus.START;
      Object.assign(model, newVal);
      handleCaseInput(model.caseId);
    }
  }
);

// 校验规则
const rules = reactive({
  calleePhone: [{ required: true, message: "接听号码必填", trigger: "blur" }],
  callPhone: [{ required: true, message: "来电号码必填", trigger: "blur" }],
  callType: [{ required: true, message: "来电类型必填", trigger: "blur" }],
  // caseId: [{ required: true, message: "案件ID必填", trigger: "blur" }],
  // borrowerName: [{ required: true, message: "被告必填", trigger: "blur" }],
  // plaintiffName: [{ required: true, message: "原告必填", trigger: "blur" }],
  // courtName: [{ required: true, message: "法院必填", trigger: "blur" }],
  // lawyerName: [{ required: true, message: "律师必填", trigger: "blur" }],
  // callName: [{ required: true, message: "来电人姓名必填", trigger: "blur" }],
  // callDemands: [{ required: true, message: "来电诉求必填", trigger: "blur" }],
});

// 案件ID输入，debounce 500ms后执行查询
const handleCaseInput = debounce((value: string | number | undefined) => {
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
  } else {
    caseLoadingStatus.value = LoadingStatus.END;
  }
}, 500);

const instance = getCurrentInstance()?.appContext.config.globalProperties;

function handleDialogClose() {
  console.log(instance?.$route.query);
  if (instance?.$route.query.hasOwnProperty("openId")) {
    console.log("清空query");
    instance?.$router.push({ path: "/case/answer" });
    return;
  }
  // 重置form
  formRef.value?.resetFields();
  Object.assign(model, initModel);
  // 通知父组件
  // props.handleClose && props.handleClose();
}

function handleSubmit(push: number) {
  formRef.value?.validate((valid: any) => {
    if (valid && model) {
      let submitAction: any;
      if (model.id) {
        submitAction = doEdit;
      } else {
        submitAction = doCreate;
        model.type = "人工生成";
      }

      model.ifPush = push ? 1 : 0;
      if (
        model.ifPush &&
        !model.pushUserIds?.length &&
        model.ifPushCaseManage === 0
      ) {
        ElMessageBox.confirm("推送对象和推送案管必选其一，点确定推送案管", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
          title: "警告",
        }).then(function () {
          model.ifPushCaseManage = 1;
          submitAction(model as any as AnswerForm)
            .then((res: any) => {
              ElMessage.success("操作成功");
              visibleState.value = false;
              ElNotification({
                title: "推送成功",
                message: res.msg,
                duration: 0,
                type: "success",
              });
              // 通知父组件
              props.handleSuccess && props.handleSuccess(model);
            })
            .catch((res2: any) => {
              ElNotification({
                title: "推送失败",
                message: res2.msg,
                duration: 0,
                type: "error",
              });
            });
        });
      } else {
        submitAction(model as any as AnswerForm)
          .then((res: any) => {
            ElMessage.success("操作成功");
            visibleState.value = false;
            if (model.ifPush) {
              ElNotification({
                title: "推送成功",
                message: res.msg,
                duration: 0,
                type: "success",
              });
            }

            // 通知父组件
            props.handleSuccess && props.handleSuccess(model);
          })
          .catch((res2: any) => {
            if (model.ifPush) {
              ElNotification({
                title: "推送失败",
                message: res2.msg,
                duration: 0,
                type: "error",
              });
            }
          });
      }
    }
  });
}
</script>
