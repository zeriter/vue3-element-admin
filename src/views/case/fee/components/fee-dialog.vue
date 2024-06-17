<template>
  <el-dialog
    v-model="visibleState"
    :title="title"
    width="800px"
    @close="handleDialogClose"
  >
    <el-form ref="formRef" :model="model" :rules="rules" label-width="100px">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="缴费日期" prop="feePaymentDate">
            <el-date-picker
              v-model="model.feePaymentDate"
              type="date"
              placeholder="选择日期"
              :default-value="new Date()"
              value-format="YYYY-MM-DD"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="缴费类型" prop="feeType">
            <el-select
              v-model="model.feeType"
              filterable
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
          <el-form-item
            :label="hasperm_confirm ? '缴费状态' : '需要缴费？'"
            prop="feeStatus"
          >
            <el-radio-group
              v-if="hasperm_confirm"
              v-model="model.feeStatus"
              @click.prevent="clearValue"
            >
              <el-radio-button label="忽略" value="忽略" />
              <el-radio-button label="待缴费" value="待缴费" />
              <el-radio-button label="已缴费" value="已缴费" />
            </el-radio-group>
            <el-switch
              v-else
              v-model="model.feeStatus"
              inline-prompt
              active-text="是"
              active-value="待缴费"
              inactive-text="否"
              inactive-value="忽略"
            />
          </el-form-item>
        </el-col>

        <el-col :span="12">
          <el-form-item label="特殊缴费标签" prop="feeLabel">
            <el-select
              v-model="model.feeLabel"
              filterable
              clearable
              allow-create
              default-first-option
              placeholder="全部"
              class="!w-[150px]"
            >
              <el-option
                v-for="item in feeLabelOptions"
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
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="金额" prop="feeAmount">
            <el-input v-model="model.feeAmount" placeholder="缴费金额" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="缴费截至日">
            <el-date-picker
              class="!w-[240px]"
              v-model="model.cutOffDateTime"
              type="datetime"
              range-separator="~"
              start-placeholder="开始时间"
              end-placeholder="截止时间"
              value-format="YYYY-MM-DD hh:mm:ss"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="备注" prop="remarks">
        <el-input v-model="model.remarks" placeholder="输入备注（短信）" />
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="案件ID" prop="caseId">
            <el-input
              v-model="model.caseId"
              :disabled="disableCaseInput"
              placeholder="输入案件ID后，会自动查询被告，律师助理，委案批次等信息"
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
                  未查询到对应案件ID的信息，请重新输入；或者手动录入被告，律师助理，委案批次等信息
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
          <el-form-item label="被告" prop="defendantName">
            <el-input
              v-model="model.defendantName"
              :disabled="true"
              laceholder="被告"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="律师助理" prop="lawyer">
            <el-input v-model="model.lawyerName" :disabled="true" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="委案批次" prop="batchName">
            <el-input v-model="model.batchName" :disabled="true" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="来源渠道" prop="infoSource">
        <el-select
          v-model="model.infoSource"
          filterable
          clearable
          class="!w-[150px]"
        >
          <el-option
            v-for="item in infoSourceOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="上传附件">
        <div class="flex-column">
          <el-select
            filterable
            fit-input-width
            placeholder="请选择文书类型"
            class="!w-[200px]"
            v-model="fileUpLoad.fileType"
            style="margin-bottom: 5px"
          >
            <el-option
              v-for="item in fileUpLoad.FILE_TYPE"
              :key="item"
              :label="item"
              :value="item"
            />
          </el-select>
          <el-upload
            ref="uploadFileRef"
            v-model:file-list="model.attachments"
            :limit="20"
            multiple
            accept="application/pdf, image/*, .doc, .docx, .xls, .xlsx"
            :action="uploadPath"
            :before-upload="(rawFile) => fileUpLoad.beforeUpload(rawFile)"
            :on-success="
              (response, uploadFile, fileList) =>
                fileUpLoad.onFileUploadSuccess(response, uploadFile, fileList)
            "
            :on-remove="(file) => fileUpLoad.onFileRemove(file)"
            :on-error="fileUpLoad.onFileUploadError"
          >
            <el-button type="primary" :disabled="!fileUpLoad.fileType">
              选择文件并上传
            </el-button>
            <template #file="{ file }">
              <div style="display: flex; align-items: center">
                <el-link
                  style="white-space: nowrap"
                  :icon="Document"
                  type="primary"
                  target="_blank"
                  :href="file.url"
                  >{{ file.name }}
                </el-link>
                <i-ep-close
                  style="margin-left: 15px; cursor: pointer"
                  @click="fileUpLoad.onFileRemove(file)"
                />
              </div>
            </template>
          </el-upload>
        </div>
      </el-form-item>
    </el-form>
    <!-- 弹窗底部操作按钮 -->
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="handleSubmit">确 定</el-button>
        <el-button @click="handleDialogClose">取 消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { reactive, ref, watch } from "vue";
import type { FormInstance } from "element-plus";
import { UploadFile } from "element-plus";
import { debounce } from "lodash-es";
import { getCaseInfo } from "@/api/case/main";
import { addFeePayment, updateFeePayment, listFeeLabel } from "@/api/fee";
import { FeePaymentForm } from "@/api/fee/types";
import { Loading, Document } from "@element-plus/icons-vue";
import {
  uploadPath,
  addAttachment,
  deleteAttachment,
} from "@/api/case/message";
import { hasPermission } from "@/common";

interface FeeDialogProp {
  visible: boolean;
  title: string;
  record: FeePaymentForm | null;
  disableCaseInput?: boolean;
  handleSuccess?: (record: FeePaymentForm | null) => void;
  handleClose?: () => void;
}

enum LoadingStatus {
  DEFAULT = "",
  START = "start",
  END = "end",
}

const hasperm_confirm = hasPermission(["case:scan_doc:confirm"]);
const FEE_TYPE = ["受理费", "保全费", "公告费", "其他"];
const infoSourceOptions = [
  { label: "案件", value: "案件" },
  { label: "短信", value: "短信" },
  { label: "文书", value: "文书" },
];
let feeLabelOptions: any[] = [];
listFeeLabel().then((res) => {
  feeLabelOptions = res.data.map((item: any) => ({
    name: item.name,
    count: item.count,
  }));
});

const props = defineProps<FeeDialogProp>();
const formRef = ref<FormInstance>();
// 案件ID信息查询状态
const caseLoadingStatus = ref<LoadingStatus>(LoadingStatus.DEFAULT);

// 文件上传
const fileUpLoad = reactive({
  fileType: "",
  FILE_TYPE: ["缴费通知", "缴费凭证", "发票"],
  beforeUpload: function (rawFile: any) {
    console.log("beforeUpload");
    if (!this.fileType || this.fileType.trim() == "") {
      ElMessage.error("上传文书之前请选择文书类型。");
      return false;
    } else if (rawFile.size / 1024 / 1024 > 10) {
      ElMessage.error("文件大小不能超过10MB");
      return false;
    }
    /*if (this.fileType && this.fileType.trim() !== "") {

    } else {
      ElMessage.error("上传文书之前请选择文书类型。");
      return false;
    }
    if (rawFile.size / 1024 / 1024 > 10) {
      ElMessage.error("文件大小不能超过10MB");
      return false;
    }*/
    return true;
  },
  onFileUploadSuccess: function (
    response: any,
    uploadFile: UploadFile,
    fileList: any[]
  ) {
    console.log("upload");
    if (response?.data && uploadFile) {
      const fixedFileType = this.fileType;
      for (let attachment of fileList) {
        if (attachment.name === uploadFile.name) {
          attachment.smsId = response.data.smsId;
          attachment.smsEntranceId = response.data.smsEntranceId;
          attachment.name = uploadFile.name;
          attachment.type = fixedFileType;
          attachment.ossKey = response.data.ossKey;
          attachment.url = response.data.url;
          attachment.raw = undefined;
          attachment.response = undefined;
          addAttachment(attachment).then(({ data }) => {
            // model.attachments.push({
            //   uid: data.uid,
            //   name: data.name,
            //   type: fixedFileType,
            //   ossKey: data.ossKey,
            //   url: data.url,
            // })
            this.fileType = "";
            ElMessage.success("文书上传成功: " + data.name);
          });
        }
      }
    }
  },
  onFileRemove: function (file: any) {
    console.log(file);
    deleteAttachment(file.uid).then(({ data }) => {
      if (model.value && model.value.attachments) {
        model.value.attachments = model.value.attachments.filter(
          (item: any) => item.id !== file.id
        );
        ElMessage.success("文书删除成功。");
      }
    });
  },
  onFileUploadError: () => {
    console.log("error");
    ElMessage.error("上传失败，请重试");
  },
});

const cacheIsFeePayed = ref(null);
function clearValue(event: any) {
  if (event.target.innerText == cacheIsFeePayed.value) {
    model.value.feeStatus = undefined;
  } else {
    model.value.feeStatus = event.target.innerText;
  }
  cacheIsFeePayed.value = event.target.innerText;
}

// 跟父组件的props.visible进行双向绑定
const emit = defineEmits(["update:visible"]);
let visibleState = computed({
  get: () => props.visible,
  set: (val) => {
    emit("update:visible", val);
  },
});

const initModel = {
  feePaymentDate: formatDate(),
  feeAmount: 0,
  feeType: "",
  feeStatus: "",
  cutOffDateTime: "",
  remarks: "",
  caseId: "",
  defendantName: "",
  lawyerName: "",
  batchName: "",
  infoSource: "",
  attachments: [],
};

// 监听props的变化
const model = reactive<FeePaymentForm>({ ...props.record });
if (!model.feePaymentDate) {
  model.feePaymentDate = formatDate();
}
watch(
  () => props.record,
  (newVal: FeePaymentForm | null) => {
    if (newVal) {
      Object.assign(model, newVal);
      model.feePaymentDate = newVal.feePaymentDate ?? formatDate();
      console.log(model);
      // model.id = newVal.id;
      // model.feeAmount = newVal.feeAmount;
      // model.feeType = newVal.feeType;
      // model.remarks = newVal.remarks;
      // model.caseId = newVal.caseId;
      // model.defendantName = newVal.defendantName;
      // model.lawyerName = newVal.lawyerName;
      // model.batchName = newVal.batchName;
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

function formatDate(date?: Date) {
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
          model.lawyerName = detail.lawyer;
          model.defendantName = detail.borrowerName;
          model.batchName = detail.opsBatchName;
        } else {
          model.hasCaseDetail = false;
          model.lawyerName = "";
          model.defendantName = "";
          model.batchName = "";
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
  Object.assign(model, initModel);
  // model.feePaymentDate = initModel.feePaymentDate;
  // model.feeAmount = initModel.feeAmount;
  // model.feeType = initModel.feeType;
  // model.remarks = initModel.remarks;
  // model.attachments = initModel.attachments;

  // model.caseId = initModel.caseId;
  // model.defendantName = initModel.defendantName;
  // model.lawyerName = initModel.lawyerName;
  // model.batchName = initModel.batchName;
  // 关闭弹窗
  visibleState.value = false;
  // 通知父组件
  props.handleClose && props.handleClose();
}

function handleSubmit() {
  formRef.value?.validate((valid: any) => {
    if (valid && model) {
      let submitAction = model.id ? updateFeePayment : addFeePayment;
      submitAction(model as any as FeePaymentForm).then(() => {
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
