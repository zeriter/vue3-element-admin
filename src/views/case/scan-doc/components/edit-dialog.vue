<template>
  <el-dialog
    v-model="visibleState"
    :title="title"
    width="1200px"
    style="
      position: absolute;
      top: 50%;
      left: 50%;
      margin: 0 auto;
      transform: translate(-50%, -50%);
    "
    @close="handleDialogClose"
  >
    <div class="dialog-container">
      <div class="preview">
        <iframe width="100%" height="100%" :src="model.url"></iframe>
      </div>
      <div class="form">
        <el-form ref="formRef" :model="model" :rules="rules">
          <el-divider v-if="model.ocrText" content-position="left"
            >文书内容
          </el-divider>
          <el-row :gutter="20">
            <div
              style="
                width: 100%;
                max-height: 200px;
                margin: 0 10px 10px;
                overflow-y: auto;
              "
            >
              <el-text type="info">{{ model.ocrText }}</el-text>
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
          <el-divider content-position="left">表单输入</el-divider>
          <div style="margin-bottom: 5px">
            <el-text v-if="model.caseLawyer" type="primary" size="small"
              >办案律师：{{ model.caseLawyer }}
            </el-text>
          </div>
          <el-row :gutter="20">
            <el-col :span="12">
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
                    >
                      <Loading />
                    </el-icon>
                  </template>
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="法院" prop="court">
                <el-input v-model="model.court" placeholder="请输入法院名称" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="原告" prop="plaintiff">
                <el-input v-model="model.plaintiff" placeholder="请输入原告" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="被告" prop="defendant">
                <el-input v-model="model.defendant" placeholder="请输入被告" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="案号" prop="caseNumber">
                <el-input v-model="model.caseNumber" placeholder="请输入案号" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="承办人" prop="executor">
                <el-input v-model="model.executor" placeholder="请输入承办人" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="承办人身份" prop="executorIdentity">
                <el-select
                  v-model="model.executorIdentity"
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
            <el-col :span="12">
              <el-form-item label="承办人电话" prop="executorPhone">
                <el-input
                  v-model="model.executorPhone"
                  placeholder="请输入承办人电话"
                />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="hasperm_confirm ? 14 : 12">
              <el-form-item
                :label="hasperm_confirm ? '缴费状态' : '需要缴费？'"
                prop="isFeePayed"
              >
                <el-radio-group
                  v-if="hasperm_confirm"
                  v-model="model.isFeePayed"
                  @click.prevent="clearValue"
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
            <el-col :span="hasperm_confirm ? 10 : 12">
              <el-form-item label="缴费原因" prop="feeType">
                <el-select
                  v-model="model.feeType"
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
          </el-row>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="缴费金额" prop="feeAmount">
                <el-input
                  v-model="model.feeAmount"
                  placeholder="请输入缴费金额"
                  type="number"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="开庭时间" prop="courtTime">
                <el-date-picker
                  v-model="model.courtTime"
                  type="datetime"
                  placeholder="请选择开庭时间"
                  format="YYYY-MM-DD HH:mm"
                  value-format="YYYY-MM-DD HH:mm"
                />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="文书类型" prop="docTypes">
                <el-select
                  filterable
                  fit-input-width
                  multiple
                  placeholder="请选择文书类型"
                  v-model="model.docTypes"
                  style="margin-bottom: 5px"
                >
                  <el-option
                    v-for="item in FILE_TYPE"
                    :key="item"
                    :label="item"
                    :value="item"
                  />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="备注" prop="remark">
                <el-input
                  type="textarea"
                  v-model="model.remark"
                  placeholder="请输入备注"
                />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button
          type="primary"
          @click="handleSubmit(false)"
          :disabled="submiting"
          >确 定
        </el-button>
        <el-button @click="handleSubmit(true)">待 定</el-button>
        <el-button @click="handleIgnore">忽 略</el-button>
        <el-button @click="handleDialogClose">取 消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { reactive, ref, watch } from "vue";
import type { FormInstance } from "element-plus";
import { IFileInfo } from "@/api/case/scan-doc/types";
import { updateRecord } from "@/api/case/scan-doc";
import { getCaseInfo } from "@/api/case/main/index";
import { debounce } from "lodash-es";
import { Loading, Document, CirclePlus, Delete } from "@element-plus/icons-vue";
import { hasPermission } from "@/common";

interface EditDialogProp {
  visible: boolean;
  title: string;
  record: IFileInfo | null;
  handleSuccess?: (record: IFileInfo | null) => void;
  handleClose?: () => void;
}

enum LoadingStatus {
  DEFAULT = "",
  START = "start",
  END = "end",
}

const props = defineProps<EditDialogProp>();
const formRef = ref<FormInstance>();
const hasperm_confirm = hasPermission(["case:scan_doc:confirm"]);
const cacheIsFeePayed = ref(null);

// 承办人身份类型
const IDENTITY_TYPE = ["调解员", "审判法官", "执行法官", "其他"];
// 缴费原因类型
const FEE_TYPE = ["受理费", "保全费", "公告费", "其他"];
// 文书类型
const FILE_TYPE = [
  "受理通知",
  "缴费通知",
  "传票",
  "民事判决书/裁定书/调解书",
  "执行受理通知",
  "终本裁定/结案通知",
  "查控结果",
  "其他",
];

const rules = reactive({
  caseNumber: [
    {
      pattern: "\\(\\d{4}\\)[\\u4e00-\\u9fa5]+\\d+[\\u4e00-\\u9fa5]+\\d+号",
      message: "请输入正确的案号，正确的案号示例'(2024)湘3101民初1877'",
      trigger: "blur",
    },
  ],
  feeAmount: [
    {
      validator: validateFeeAmount,
      message: "如果已缴费，缴费金额必填",
      trigger: "blur",
    },
  ],
  docTypes: [
    {
      required: true,
      message: "请选择文书类型",
      trigger: "blur",
    },
  ],
});

function clearValue(event: any) {
  if (event.target.innerText == cacheIsFeePayed.value) {
    model.value.isFeePayed = undefined;
  } else {
    model.value.isFeePayed = event.target.innerText;
  }
  cacheIsFeePayed.value = event.target.innerText;
}

function validateFeeAmount(rule: any, feeAmount: string, callback: any) {
  if (model.value.isFeePayed == "已缴费" && !feeAmount) {
    return false;
  }
  return true;
}

function validateFeeType(rule: any, callback: any) {
  return model.value.isFeePayed != "已缴费";
}

const submiting = ref(false);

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
let model = ref<IFileInfo>({
  ...(props.record || {}),
});
watch(
  () => props.record,
  (newVal: IFileInfo | null) => {
    if (newVal) {
      model.value = reactive<IFileInfo>({ ...newVal });

      if (!model.value.isFeePayed) {
        model.value.isFeePayed = "忽略";
      }
      if (!model.value.caseId) {
        model.value.caseId = model.value.ocrPredictedCaseId;
        model.value.caseNumber = model.value.ocrCaseNumber;
        if (model.value.caseId) {
          handleCaseInput(model.value.caseId);
        }
      }

      submiting.value = false;
    }
  }
);

// 案件ID输入，debounce 500ms后执行查询
const handleCaseInput = debounce((value: string | number) => {
  if (value) {
    caseLoadingStatus.value = LoadingStatus.START;
    getCaseInfo(String(value))
      .then(({ data }) => {
        if (data) {
          const detail = data;
          model.value.hasCaseDetail = true;
          model.value.court = detail.courtShortName;
          model.value.plaintiff = detail.spvName;
          model.value.defendant = detail.borrowerName;
          model.value.caseLawyer = detail.lawyer;
        } else {
          model.value.hasCaseDetail = false;
          model.value.court = "";
          model.value.plaintiff = "";
          model.value.defendant = "";
          model.value.caseLawyer = "";
        }
      })
      .finally(() => {
        caseLoadingStatus.value = LoadingStatus.END;
      });
  } else {
    model.value.court = "";
    model.value.plaintiff = "";
    model.value.defendant = "";
    model.value.caseLawyer = "";
  }
}, 500);

function handleDialogClose() {
  // 重置form
  formRef.value?.resetFields();
  model.value.hasCaseDetail = false;
  caseLoadingStatus.value = LoadingStatus.DEFAULT;
  // 关闭弹窗
  visibleState.value = false;
  // 通知父组件
  props.handleClose && props.handleClose();
}

function handleSubmit(pending: boolean) {
  formRef.value?.validate((valid: any) => {
    if (valid && model.value) {
      if (!pending && !model.value.caseId) {
        ElMessage.error(
          "操作失败，如果不能关联到案件，请保持未处理状态，或者明确不需要处理后选择忽略或待定。"
        );
        return;
      }

      submiting.value = true;
      if (pending) {
        model.value.state = "待定";
      } else {
        model.value.state = "已处理";
      }
      updateRecord(model.value)
        .then(() => {
          ElMessage.success("操作成功");

          // 关闭弹窗
          handleDialogClose();
          // 通知父组件
          props.handleSuccess && props.handleSuccess(model.value);
        })
        .finally(() => {
          submiting.value = false;
        });
    }
  });
}

function handleIgnore() {
  if (model.value) {
    ElMessageBox.confirm("确认忽文书?", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning",
      title: "警告",
    }).then(function () {
      model.value.state = "已忽略";
      updateRecord(model.value).then(() => {
        ElMessage.success("处理成功");
        // 关闭弹窗
        handleDialogClose();
        // 通知父组件
        props.handleSuccess && props.handleSuccess(model.value);
      });
    });
  }
}

function copyToClipboard(tag: string) {
  if (tag.startsWith("http")) {
    window.open(tag, "_blank");
  } else {
    navigator.clipboard.writeText(tag);
    ElMessage.success("已复制到剪贴板");
  }
}
</script>

<style>
.dialog-container {
  display: flex;
  flex-direction: row;
}

.dialog-container > div {
  flex: 1;
}

.form {
  padding: 20px;
}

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
