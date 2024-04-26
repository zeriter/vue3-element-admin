<template>
  <el-dialog
    v-model="visibleState"
    :title="title"
    width="1000px"
    @close="handleDialogClose"
  >
    <el-form ref="formRef" :model="model" :rules="rules">
      <el-row :gutter="20">
        <div style="margin-bottom: 10px">
          <el-text type="info">{{ model.content }}</el-text>
        </div>
        <div>
          <el-tag
            v-for="(tag, index) in model.entities"
            :key="index"
            @click="copyToClipboard(tag)"
            style="margin-top: 10px; margin-right: 10px; cursor: pointer"
            >{{ tag }}</el-tag
          >
        </div>
      </el-row>
      <el-divider />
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
                  ><Loading
                /></el-icon>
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
      <el-row :gutter="20" style="margin-bottom: 20px">
        <el-col :span="6">
          <el-form-item label="案号" prop="opsCaseNumber">
            <el-input v-model="model.opsCaseNumber" placeholder="请输入案号" />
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
        <el-col :span="8">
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
        <el-col :span="8">
          <el-form-item label="缴费金额" prop="opsFeeAmount">
            <el-input
              v-model="model.opsFeeAmount"
              placeholder="请输入缴费金额"
              type="number"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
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
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="备注" prop="opsRemark">
            <el-input
              type="textarea"
              v-model="model.opsRemark"
              placeholder="请输入备注"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-divider />
      <el-form-item label="上传文书">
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
          </el-upload>
        </div>
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="handleSubmit" :disabled="submiting"
          >确 定</el-button
        >
        <el-button @click="handleDialogClose">取 消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, watch, reactive, onMounted } from "vue";
import type {
  FormRules,
  FormInstance,
  UploadInstance,
  UploadFile,
  UploadFiles,
} from "element-plus";
import { IMessageInfo } from "@/api/case/message/types";
import {
  uploadPath,
  addRecord,
  updateRecord,
  addAttachment,
  deleteAttachment,
} from "@/api/case/message";
import { getCaseInfo } from "@/api/fulfill/real/index";
import { OpsCaseVO } from "@/api/fulfill/real/types";
import { debounce } from "lodash-es";
import { Loading, Document, CirclePlus, Delete } from "@element-plus/icons-vue";

interface EditDialogProp {
  visible: boolean;
  title: string;
  record: IMessageInfo | null;
  handleSuccess?: (record: IMessageInfo | null) => void;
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
  "传票",
  "民事判决书/裁定书/调解书",
  "执行受理通知",
  "终本裁定/结案通知",
  "查控结果",
];

const rules = reactive<FormRules<RuleForm>>({});
const uploadFileRef = ref<UploadInstance>();
const fileType = ref("");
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
let model = ref<IMessageInfo>({
  ...(props.record || {}),
});
watch(
  () => props.record,
  (newVal: IMessageInfo | null) => {
    if (newVal) {
      model.value = reactive<IMessageInfo>({ ...newVal });
      if (!model.value.opsCaseNumber) {
        model.value.opsCaseNumber = model.value.caseNumber;
      }

      if (!model.value.attachments) {
        model.value.attachments = [];
      } else {
        model.value.attachments.forEach((attachment: any) => {
          attachment.name = attachment.type;
        });
      }

      fileType.value = "";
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
          const detail = data as OpsCaseVO;
          model.value.hasCaseDetail = true;
          model.value.opsCourtName = detail.courtShortName;
          model.value.opsPlaintiff = detail.spvName;
          model.value.opsDefendant = detail.borrowerName;
        } else {
          model.value.hasCaseDetail = false;
          model.value.opsCourtName = "";
          model.value.opsPlaintiff = "";
          model.value.opsDefendant = "";
        }
      })
      .finally(() => {
        caseLoadingStatus.value = LoadingStatus.END;
      });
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

function handleSubmit() {
  formRef.value?.validate((valid: any) => {
    if (valid && model.value) {
      submiting.value = true;
      model.value.state = "已处理";
      let submitAction = model.value.id ? updateRecord : addRecord;
      submitAction(model.value)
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
    let attachment = fileList[fileList.length - 1];
    attachment.smsId = model.value.smsId;
    attachment.smsEntranceId = model.value.id;
    attachment.type = fileType.value;
    attachment.ossKey = response.data.ossKey;
    attachment.url = response.data.url;
    attachment.response = undefined;

    addAttachment(attachment).then(({ data }) => {
      attachment.id = data.id;
      attachment.name = data.type;
      fileType.value = "";
      ElMessage.success("文书上传成功。");
    });
  }
}

function onFileRemove(file: any, uploadFiles: any) {
  deleteAttachment(file.id).then(({ data }) => {
    ElMessage.success("文书删除成功。");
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
