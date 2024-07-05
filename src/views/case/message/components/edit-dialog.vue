<template>
  <el-dialog
    v-model="visibleState"
    :title="title"
    width="1500px"
    @close="handleDialogClose"
    :close-on-click-modal="false"
  >
    <template #header>
      <div class="flex-row">
        <span>{{ title }}</span>
        <el-tooltip
          v-for="(tag, index) in preEntities"
          :key="index"
          :content="tag.tooltip"
        >
          <el-tag
            type="success"
            @click="copyToClipboard(tag.content)"
            style="margin-left: 10px; cursor: pointer"
            >{{ tag.content }}
          </el-tag>
        </el-tooltip>
      </div>
    </template>
    <el-form ref="formRef" :model="model" :rules="rules" label-width="90px">
      <el-row :gutter="20">
        <div style="width: 100%; margin-bottom: 10px">
          <el-text type="info">{{ model.content }}</el-text>
        </div>
        <div>
          <el-tag
            v-for="(tag, index) in model.entities"
            :key="index"
            @click="copyToClipboard(tag)"
            style="margin-top: 10px; margin-right: 10px; cursor: pointer"
            >{{ tag }}
          </el-tag>
        </div>
      </el-row>
      <el-divider v-if="model.predictedCaseId" content-position="left"
        >自动匹配案件</el-divider
      >
      <el-row :gutter="20" v-if="model.predictedCaseId">
        <el-col :span="24">
          <el-button
            @click="caseSelected"
            :disabled="model.caseId == model.smsId"
            >关联案件</el-button
          >
          <div
            class="el-form-item__error"
            style="margin-left: 3px"
            v-if="model.caseId == model.smsId"
          >
            「案件ID」和「短信ID」相同时，不允许关联案件
          </div>
          <el-text style="margin-left: 10px">
            {{ model.predictedCaseId }}
            <span
              style="margin-right: 5px; margin-left: 5px; font-weight: lighter"
              >|
            </span>
            {{ model.predictedCaseDefendantName }}
            <span
              style="margin-right: 5px; margin-left: 5px; font-weight: lighter"
              >|
            </span>
            {{ model.predictedCaseCourtName }}
            <span
              style="margin-right: 5px; margin-left: 5px; font-weight: lighter"
              >|
            </span>
            {{ model.predictedCaseCourtProvince }}
            {{ model.predictedCaseCourtCity }}
            <span
              style="margin-right: 5px; margin-left: 5px; font-weight: lighter"
              >|
            </span>
            {{ model.caseNumber }}
            <span
              style="margin-right: 5px; margin-left: 5px; font-weight: lighter"
              >|
            </span>
            {{ model.predictedCaseLawyerName }}
          </el-text>
        </el-col>
      </el-row>
      <el-divider />
      <div style="margin-bottom: 5px">
        <el-text v-if="model.caseLawyer" type="primary" size="small"
          >办案律师：{{ model.caseLawyer }}
        </el-text>
      </div>
      <el-row :gutter="20">
        <el-col :span="6">
          <el-form-item label="案件ID" prop="caseId">
            <el-input
              v-model="model.caseId"
              placeholder="请输入关联的案件ID"
              type="number"
              @input="handleCaseInput"
            >
              <template #prefix>
                <div
                  class="el-form-item__info"
                  v-show="
                    model.caseId &&
                    caseLoadingStatus === LoadingStatus.END &&
                    !model.hasCaseDetail
                  "
                >
                  未查询到对应案件ID的信息，请手动输入后续表单信息
                </div>
              </template>
              <template #suffix>
                <el-icon
                  :size="16"
                  v-if="caseLoadingStatus === LoadingStatus.START"
                  ><Loading />
                </el-icon>
              </template>
            </el-input>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="法院" prop="opsCourtName">
            <el-input
              v-model="model.opsCourtName"
              placeholder="请输入法院名称"
            />
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="原告" prop="opsPlaintiff">
            <el-input v-model="model.opsPlaintiff" placeholder="请输入原告" />
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="被告" prop="opsDefendant">
            <el-input v-model="model.opsDefendant" placeholder="请输入被告" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="6">
          <el-form-item label="案号" prop="opsCaseNumber">
            <el-input
              v-model="model.opsCaseNumber"
              placeholder="请输入案号"
              @input="normalizeCaseNumber"
            />
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="承办人" prop="opsExecutor">
            <el-input v-model="model.opsExecutor" placeholder="请输入承办人" />
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="承办人身份" prop="opsIdentity">
            <el-select
              v-model="model.opsIdentity"
              filterable
              fit-input-width
              placeholder="请选择身份类型"
              class="!w-[200px]"
            >
              <el-option
                v-for="item in IDENTITY_TYPE"
                :key="item"
                :label="item"
                :value="item"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="承办人电话" prop="opsPhone">
            <el-input v-model="model.opsPhone" placeholder="请输入承办人电话" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="6">
          <el-form-item
            :label="
              hasPermission(['case:fee:confirm']) ? '缴费状态' : '需要缴费？'
            "
            prop="isFeePayed"
          >
            <el-radio-group
              v-model="model.isFeePayed"
              v-if="hasPermission(['case:fee:confirm'])"
            >
              <el-radio-button label="忽略" value="忽略" />
              <el-radio-button label="待缴费" value="待缴费" />
              <el-radio-button label="已缴费" value="已缴费" />
            </el-radio-group>
            <el-switch
              v-else
              v-model="model.isFeePayed"
              inline-prompt
              active-text="是"
              active-value="待缴费"
              inactive-text="否"
              inactive-value="忽略"
            />
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="缴费原因" prop="opsFeeType">
            <el-select
              v-model="model.opsFeeType"
              filterable
              fit-input-width
              placeholder="请选择缴费类型"
            >
              <el-option
                v-for="item in FEE_TYPE"
                :key="item"
                :label="item"
                :value="item"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="缴费金额" prop="opsFeeAmount">
            <el-input
              v-model="model.opsFeeAmount"
              placeholder="请输入缴费金额"
              type="number"
            />
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="开庭时间" prop="opsCourtTime">
            <el-date-picker
              v-model="model.opsCourtTime"
              type="datetime"
              placeholder="请选择开庭时间"
              format="YYYY-MM-DD HH:mm"
              value-format="YYYY-MM-DD HH:mm"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="备注" prop="opsRemark">
        <el-input
          type="textarea"
          v-model="model.opsRemark"
          placeholder="请输入备注"
        />
      </el-form-item>
      <el-divider content-position="left">历史缴费记录</el-divider>
      <el-row :gutter="20">
        <div v-if="feePaymentVOs && feePaymentVOs.length > 0">
          <div v-for="feePayment of feePaymentVOs" :key="feePayment.id">
            <el-text style="margin-left: 10px">
              {{ feePayment.feePaymentDate }}
              <span
                style="
                  margin-right: 5px;
                  margin-left: 5px;
                  font-weight: lighter;
                "
                >|
              </span>
              {{ feePayment.feeType }}
              <span
                style="
                  margin-right: 5px;
                  margin-left: 5px;
                  font-weight: lighter;
                "
                >|
              </span>
              {{ feePayment.feeAmount }} 元
            </el-text>
          </div>
        </div>
        <div v-else>
          <el-text style="margin-left: 10px">无缴费记录</el-text>
        </div>
      </el-row>
      <el-divider />
      <el-form-item label="上传文书" prop="attachments">
        <div class="flex-column">
          <el-select
            filterable
            fit-input-width
            placeholder="请选择文书类型"
            class="!w-[200px]"
            v-model="fileType"
            style="margin-bottom: 5px"
          >
            <el-option
              v-for="item in FILE_TYPE"
              :key="item"
              :label="item"
              :value="item"
            />
          </el-select>
          <el-upload
            ref="uploadFileRef"
            v-model:file-list="model.attachments"
            :limit="20"
            :multiple="true"
            accept="application/pdf, image/*, .doc, .docx, .xls, .xlsx"
            :action="uploadPath"
            :before-upload="beforeUpload"
            :on-success="onFileUploadSuccess"
            :on-remove="onFileRemove"
            :on-error="onFileUploadError"
          >
            <el-button type="primary" :disabled="fileType.length == 0"
              >选择文件并上传</el-button
            >
            <template #file="{ file }">
              <div style="display: flex; align-items: center">
                <el-link
                  style="white-space: nowrap"
                  :icon="Document"
                  type="primary"
                  target="_blank"
                  :href="file.url"
                  >{{ file.name }}</el-link
                >
                <i-ep-close
                  style="margin-left: 15px; cursor: pointer"
                  @click="onFileRemove(file, undefined)"
                />
              </div>
            </template>
          </el-upload>
        </div>
      </el-form-item>
    </el-form>

    <template #footer>
      <div v-if="!model.caseId">
        <el-text type="warning" size="small">
          没有关联案件时不能点'确定'，可以点'待定'，表示有待进一步处理。
        </el-text>
      </div>
      <div class="dialog-footer">
        <el-button
          type="primary"
          @click="preSubmit('已处理', $parent)"
          :disabled="submiting || !model.caseId"
          >确 定</el-button
        >
        <el-button @click="preSubmit('待定', $parent)">待 定</el-button>
        <el-button @click="preSubmit('已忽略', $parent)">忽 略</el-button>
        <el-button @click="visibleState = false">取 消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, watch, reactive, onMounted } from "vue";
import { hasPermission } from "@/common";
import type {
  FormRules,
  FormInstance,
  UploadInstance,
  UploadFile,
  UploadFiles,
} from "element-plus";
import { IMessageInfo, TagWithTooltip } from "@/api/case/message/types";
import {
  uploadPath,
  addRecord,
  updateRecord,
  addAttachment,
  deleteAttachment,
  // batchIgoreRecords,
} from "@/api/case/message";
import { getCaseInfo } from "@/api/case/main/index";

import { FeePaymentVO } from "@/api/fee/types";
import { listCaseFeePayments } from "@/api/fee/index";

import { debounce } from "lodash-es";
import { Loading, Document } from "@element-plus/icons-vue";

interface EditDialogProp {
  visible: boolean;
  title: string;
  record: IMessageInfo | null;
  // handleSuccess?: (record: IMessageInfo | null) => void;
  handleClose?: () => void;
}

interface RuleForm {
  caseId: number;
}

enum LoadingStatus {
  DEFAULT = "",
  START = "start",
  END = "end",
}

const props = defineProps<EditDialogProp>();
const formRef = ref<FormInstance>();
// 承办人身份类型
const IDENTITY_TYPE = ["调解员", "审判法官", "执行法官", "其他"];
// 缴费原因类型
const FEE_TYPE = ["受理费", "保全费", "公告费", "其他"];
// 文书类型
const FILE_TYPE = [
  "受理通知",
  "缴费通知",
  "缴费凭证",
  "传票",
  "民事判决书/裁定书/调解书",
  "执行受理通知",
  "终本裁定/结案通知",
  "查控结果",
  "其他",
];

const rules = reactive({
  opsCaseNumber: [
    {
      pattern: "\\(\\d{4}\\)[\\u4e00-\\u9fa5]+\\d+[\\u4e00-\\u9fa5]+\\d+号",
      message: "请输入正确的案号，案号示例'(2024)湘3101民初1877号'",
      trigger: "blur",
    },
  ],
  opsFeeAmount: [
    {
      validator: validateFeeAmount,
      message: "如果已缴费，缴费金额必填",
      trigger: "blur",
    },
    {
      validator: checkFileType,
      message: "附件为缴费时，缴费金额必填",
      trigger: "blur",
    },
  ],
  opsFeeType: [
    {
      validator: validateFeeType,
      message: "如果已缴费，缴费类型必填",
      trigger: "blur",
    },
    {
      validator: checkFileType,
      message: "附件为缴费时，缴费类型必填",
      trigger: "blur",
    },
  ],
  isFeePayed: [
    {
      validator: hasLinkMessage,
      message: "短信内容有交费信息，缴费状态或上传文书必填",
      trigger: "blur",
    },
    {
      validator: checkFileType,
      message: "附件为缴费时，缴费状态必填",
      trigger: "blur",
    },
  ],
  attachments: [
    {
      validator: hasLinkMessage,
      message: "短信内容有交费信息，缴费状态或上传文书必填",
      trigger: "blur",
    },
  ],
  opsRemark: [{ validator: checkRemark, trigger: "blur" }],
  opsExecutor: [
    {
      validator: checkFileType,
      message: "附件为传票时，承办人必填",
      trigger: "blur",
    },
  ],
  opsCourtTime: [
    {
      validator: checkFileType,
      message: "附件为传票时，开庭时间必填",
      trigger: "blur",
    },
  ],
});

const feePaymentVOs = ref<FeePaymentVO[]>();

function updateFeepayment(caseId: number | string) {
  listCaseFeePayments(caseId).then(({ data }) => {
    feePaymentVOs.value = data;
  });
}

function resetFeepayment() {
  feePaymentVOs.value = undefined;
}

function normalizeCaseNumber(value: string) {
  const replacedValue = value
    .replace(/（/g, "(")
    .replace(/）/g, ")")
    .replace(/\s+/g, "");
  model.value.opsCaseNumber = replacedValue;
}

function validateFeeAmount(rule: any, opsFeeAmount: string, callback: any) {
  return !(model.value.isFeePayed == "已缴费" && !opsFeeAmount);
}

function validateFeeType(rule: any, opsFeeType: string, callback: any) {
  return !(model.value.isFeePayed == "已缴费" && !opsFeeType);
}

function hasLinkMessage(rule: any, val: any, callback: any) {
  // 短信内容含关键字「交费」「诉讼费」「受理费」「传票」「文书」并带链接
  if (!model.value.content) return false;
  const keyWord1 = RegExp(/交费|诉讼费|受理费|传票|文书/);
  const keyWord2 = RegExp(/http/);
  // const keyWord2 = RegExp(/http|.cn|.com/)
  // console.log(keyWord1.exec(model.value.content));
  // console.log(keyWord2.exec(model.value.content));
  // 校验是否有上传文书或缴费状态，如未有无法点确定
  if (
    ((!val && model.value.attachments.length == 0) ||
      (rule.field == "attachments" &&
        val.length == 0 &&
        !model.value.isFeePayed)) &&
    keyWord1.test(model.value.content) &&
    keyWord2.test(model.value.content)
  ) {
    return callback(new Error());
  }
  return callback();
}

function checkRemark(rule: any, val: any, callback: any) {
  const keyWord1 = RegExp(/交费|诉讼费|受理费|传票|文书/);
  const keyWord2 = RegExp(/http/);
  // const keyWord2 = RegExp(/http|.cn|.com/)
  if (
    !val &&
    keyWord1.test(model.value.content) &&
    keyWord2.test(model.value.content)
  ) {
    return callback(
      new Error("短信内容有交费信息，如执行待定、忽略操作备注不能为空")
    );
  } else if (!val && fileType.value == "传票") {
    return callback(
      new Error("上传附件为传票时，如执行待定、忽略操作备注不能为空")
    );
  } else if (
    !val &&
    fileType.value.includes("缴费") &&
    model.value.state == "已忽略"
  ) {
    return callback(new Error("上传附件为缴费时，如执行忽略操作备注不能为空"));
  }
  return callback();
}

function checkFileType(rule: any, val: any, callback: any) {
  if (
    !val &&
    fileType.value == "传票" &&
    ["opsExecutor", "opsCourtTime"].includes(rule.field)
  ) {
    // 点「确定」校验承办人、开庭时间非空
    return callback(new Error());
  } else if (
    !val &&
    fileType.value.includes("缴费") &&
    model.value.state == "已处理" &&
    ["opsFeeAmount", "opsFeeType", "isFeePayed"].includes(rule.field)
  ) {
    // 点「确定」校验缴费费项、缴费金额是否有录入，缴费状态有否勾选
    return callback(new Error());
  }
  return callback();
}

const uploadFileRef = ref<UploadInstance>();
const fileType = ref("");
const submiting = ref(false);
// 预处理的一些tag，如短信id，手机号后四位
let preEntities = reactive<TagWithTooltip[]>([]);

// 跟父组件的props.visible进行双向绑定
const emit = defineEmits(["update:visible"]);
let visibleState = computed({
  get: () => props.visible,
  set: (val) => {
    emit("update:visible", val);
  },
});

// 案件ID信息查询状态
const caseLoadingStatus = ref<LoadingStatus>(LoadingStatus.DEFAULT);

// 监听props的变化
let model = ref<IMessageInfo>({
  ...(props.record || {}),
});
watch(
  () => props.record,
  (newVal: IMessageInfo | null) => {
    if (newVal) {
      model.value = reactive<IMessageInfo>({ ...newVal });

      if (!model.value.attachments) {
        model.value.attachments = [];
      } else {
        model.value.attachments.forEach((attachment: any) => {
          attachment.name = attachment.type;
        });
      }

      if (model.value.caseId) {
        updateFeepayment(model.value.caseId);
      } else {
        feePaymentVOs.value = undefined;
      }

      fileType.value = "";
      submiting.value = false;

      // 预处理部分快捷复制的tag
      preEntities = reactive<TagWithTooltip[]>(newVal.tagWithTooltips || []);
      if (newVal.phoneNumber) {
        // 后四位
        const numberSuffix = newVal.phoneNumber.match(/(\d{4})$/);
        if (numberSuffix && numberSuffix.length > 1) {
          preEntities.unshift({
            tooltip:
              "接收手机号码: " + newVal.phoneName + ", " + newVal.phoneNumber,
            content: numberSuffix[0],
          });
        }
      }
      newVal.smsId &&
        preEntities.unshift({
          tooltip: "短信ID",
          content: String(newVal.smsId),
        });
    }
  }
);

// 案件ID输入，debounce 500ms后执行查询
const handleCaseInput = debounce((value: number | string) => {
  if (value) {
    caseLoadingStatus.value = LoadingStatus.START;
    getCaseInfo(String(value))
      .then(({ data }) => {
        updateFeepayment(value);

        if (data) {
          const detail = data;
          model.value.hasCaseDetail = true;
          model.value.opsCourtName = detail.courtShortName;
          model.value.opsPlaintiff = detail.spvName;
          model.value.opsDefendant = detail.borrowerName;
          model.value.caseLawyer = detail.lawyer;
        } else {
          model.value.hasCaseDetail = false;
          model.value.opsCourtName = "";
          model.value.opsPlaintiff = "";
          model.value.opsDefendant = "";
          model.value.caseLawyer = "";
        }
      })
      .finally(() => {
        caseLoadingStatus.value = LoadingStatus.END;
      });
  } else {
    model.value.opsCourtName = "";
    model.value.opsPlaintiff = "";
    model.value.opsDefendant = "";
    model.value.caseLawyer = "";
    resetFeepayment();
  }
}, 500);

function handleDialogClose() {
  // 重置form
  formRef.value?.resetFields();
  model.value.hasCaseDetail = false;
  caseLoadingStatus.value = LoadingStatus.DEFAULT;
  feePaymentVOs.value = undefined;
  // 通知父组件
  // props.handleClose?.();
}

function preSubmit(state: string, $parent: any) {
  formRef.value?.clearValidate(Object.keys(rules));
  model.value.state = state;
  const sub = [
    "opsCaseNumber",
    "opsFeeAmount",
    "opsFeeType",
    "isFeePayed",
    "attachments",
    "opsExecutor",
    "opsCourtTime",
  ];
  const daiDing = ["opsCaseNumber", "opsFeeAmount", "opsFeeType", "opsRemark"];
  const huLue = ["opsCaseNumber", "opsFeeAmount", "opsFeeType", "opsRemark"];
  let ruleType;
  if (state == "已处理") {
    ruleType = sub;
  } else if (state == "待定") {
    ruleType = daiDing;
  } else {
    ruleType = huLue;
  }
  formRef.value?.validateField(ruleType, (valid: any) => {
    console.log("valid", valid);
    if (!valid) return;
    if (!model.value.caseId && state == "已处理") {
      ElMessage.error(
        "操作失败，如果不能关联到案件，请保持未处理状态，或者明确不需要处理后选择待定。"
      );
      return;
    }
    submiting.value = true;
    if (state == "待定" || model.value.isFeePayed == "待缴费") {
      model.value.state = "待定";
    } else {
      model.value.state = state;
    }
    if (
      (state == "已处理" &&
        model.value.entities.includes(model.value.opsDefendant)) ||
      model.value.entities.includes(model.value.opsCourtName)
    ) {
      ElMessageBox.confirm(
        "当前「被告」或「法院信息」与短信内容不匹配，是否保存?",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
          title: "警告",
        }
      ).then(function () {
        handleSubmit($parent);
      });
    } else {
      handleSubmit($parent);
    }
  });
}

function handleSubmit($parent: any) {
  let submitAction = model.value.id ? updateRecord : addRecord;
  submitAction(model.value)
    .then(() => {
      ElMessage.success("操作成功");
      visibleState.value = false;
      $parent.handleQuery();
    })
    .finally(() => {
      submiting.value = false;
    });
}

function beforeUpload(rawFile: any) {
  if (fileType.value && fileType.value.trim() !== "") {
  } else {
    ElMessage.error("上传文书之前请选择文书类型。");
    return false;
  }
  if (rawFile.size / 1024 / 1024 > 10) {
    ElMessage.error("文件大小不能超过10MB");
    return false;
  }
  return true;
}

function onFileUploadSuccess(
  response: any,
  uploadFile: UploadFile,
  fileList: any[]
) {
  if (response && response.data && uploadFile) {
    const fixedFileType = fileType.value;
    for (let attachment of fileList) {
      if (attachment.name === uploadFile.name) {
        let filename = uploadFile.name;
        attachment.smsId = model.value.smsId;
        attachment.smsEntranceId = model.value.id;
        attachment.type = fixedFileType;
        attachment.ossKey = response.data.ossKey;
        attachment.url = response.data.url;
        attachment.response = undefined;

        addAttachment(attachment).then(({ data }) => {
          attachment.id = data.id;
          attachment.name = data.type;
          fileType.value = "";
          ElMessage.success("文书上传成功: " + filename);
        });
      }
    }
  }
}

function onFileRemove(file: any, uploadFiles: any) {
  deleteAttachment(file.id).then(({ data }) => {
    if (model.value && model.value.attachments) {
      model.value.attachments = model.value.attachments.filter(
        (item) => item.id !== file.id
      );
      ElMessage.success("文书删除成功。");
    }
  });
}

function onFileUploadError(
  error: Error,
  uploadFile: UploadFile,
  uploadFiles: UploadFiles
) {
  ElMessage.error("上传失败，请重试");
}

function copyToClipboard(tag: string) {
  if (tag.startsWith("http")) {
    window.open(tag, "_blank");
  } else {
    navigator.clipboard.writeText(tag);
    ElMessage.success("已复制到剪贴板");
  }
}

function caseSelected() {
  model.value.opsCaseNumber = model.value.caseNumber;
  model.value.caseId = model.value.predictedCaseId;
  if (model.value.caseId) {
    handleCaseInput(model.value.caseId);
  }
}
</script>

<style>
.el-form-item__info {
  position: absolute;
  top: 100%;
  left: 0;
  margin-top: 3px;
  margin-left: 0 !important;
  font-size: 12px;
  line-height: 1;
  color: var(--el-text-color-placeholder);
}

.flex-row {
  display: flex;
  flex-direction: row;
  align-items: center;
}

.flex-column {
  display: flex;
  flex-direction: column;
  align-items: start;
  justify-content: center;
}

.add-file {
  margin: 5px 0 10px;
}

.upload-file {
  margin-bottom: 10px;
}
</style>
