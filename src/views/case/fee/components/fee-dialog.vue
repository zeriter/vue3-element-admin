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
              :default-value="new Date()"
              placeholder="选择日期"
              class="!w-[274px]"
              type="date"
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
                v-for="item in pageSelectOptions.feeTypeOption"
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
              style="width: 274px"
            >
              <el-radio-button label="忽略" value="忽略" />
              <el-radio-button label="待缴费" value="待缴费" />
              <el-radio-button label="已缴费" value="已缴费" />
            </el-radio-group>
            <el-switch
              v-else
              v-model="model.feeStatus"
              active-text="是"
              active-value="待缴费"
              inactive-text="否"
              inactive-value="忽略"
              inline-prompt
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="特殊缴费标签" prop="feeLabel">
            <el-select
              v-model.trim="model.feeLabel"
              allow-create
              clearable
              filterable
            >
              <el-option
                v-for="item in pageSelectOptions.feeLabelOption"
                :key="item.name"
                :label="`${item.name ? item.name : '未设置'}`"
                :value="item.name ? item.name : '未设置'"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="金额" prop="feeAmount">
            <el-input-number
              v-model="model.feeAmount"
              class="!w-[274px]"
              :controls="false"
              placeholder="缴费金额"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="缴费截至日">
            <el-date-picker
              v-model="model.cutOffDateTime"
              class="!w-[274px]"
              end-placeholder="截止时间"
              range-separator="~"
              start-placeholder="开始时间"
              type="datetime"
              value-format="YYYY-MM-DD hh:mm:ss"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="备注" prop="remarks">
        <el-input
          v-model="model.remarks"
          placeholder="输入备注"
          rows="2"
          type="textarea"
        />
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
                  v-show="
                    model.caseId &&
                    caseLoadingStatus === LoadingStatus.END &&
                    !model.hasCaseDetail
                  "
                  class="el-form-item__info"
                >
                  未查询到对应案件ID的信息，请重新输入；或者手动录入被告，律师助理，委案批次等信息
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
        <el-col :span="12">
          <el-form-item label="被告" prop="defendantName">
            <el-input
              v-model="model.defendantName"
              disabled
              laceholder="被告"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="律师助理" prop="lawyer">
            <el-input v-model="model.lawyerName" disabled />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="委案批次" prop="batchName">
            <el-input v-model="model.batchName" disabled />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="缴费记录" prop="lishi">
        <div v-for="feePayment of model.lishi" :key="feePayment.id">
          <el-text>
            {{ feePayment.feePaymentDate }}
            <span class="fengefu">|</span>
            {{ feePayment.feeType }}
            <span class="fengefu">|</span>
            {{ feePayment.feeAmount }} 元
          </el-text>
        </div>
      </el-form-item>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="附件展示" prop="attachments">
            <el-select
              v-model="fileUpLoad.fileType"
              class="!w-[274px]"
              filterable
              fit-input-width
              placeholder="请选择附件类型"
              style="display: inline-block; margin-bottom: 5px"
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
              :action="uploadPath"
              :before-upload="(rawFile) => fileUpLoad.beforeUpload(rawFile)"
              :limit="20"
              :on-error="fileUpLoad.onFileUploadError"
              :on-remove="(file) => fileUpLoad.onFileRemove(file)"
              :on-success="
                (response, uploadFile, fileList) =>
                  fileUpLoad.onFileUploadSuccess(response, uploadFile, fileList)
              "
              accept="application/pdf, image/*, .doc, .docx, .xls, .xlsx"
              multiple
            >
              <el-button :disabled="!fileUpLoad.fileType" type="primary">
                上传附件
              </el-button>
              <template #file="{ file }">
                <div style="display: flex; align-items: center">
                  <a class="a-ellipsis" :href="file.url" target="_blank"
                    >{{ file.type }}（{{ file.name }}）</a
                  >
                  <i-ep-close
                    style="margin-left: 15px; cursor: pointer"
                    @click="fileUpLoad.onFileRemove(file)"
                  />
                </div>
              </template>
            </el-upload>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="来源信息" prop="infoSource">
            <div>
              <div>ID：{{ model.infoId }}，渠道：{{ model.infoSource }}</div>
              <template v-for="i in model.otherAttachments" :key="i.url">
                <a
                  :href="i.url"
                  target="_blank"
                  style=" display: block;color: #409eff"
                  >{{ i.type }}</a
                >
              </template>
            </div>
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item
        label="短信内容"
        prop="content"
        v-if="model.infoSource === '短信'"
      >
        <el-input type="textarea" v-model="model.content" readonly />
        缴费链接：
        <a
          v-if="model.links[0]"
          :href="model.links[0]"
          class="a-ellipsis"
          target="_blank"
          >{{ model.links[0] }}
        </a>
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="handleSubmit">确 定</el-button>
        <el-button @click="handleDialogClose">取 消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import { reactive, ref, watch } from "vue";
import type { FormInstance } from "element-plus";
import { UploadFile } from "element-plus";
import { debounce } from "lodash-es";
import { getCaseInfo } from "@/api/case/main";
import {
  addFeePayment,
  listCaseFeePayments,
  updateFeePayment,
} from "@/api/fee";
import { FeePaymentForm } from "@/api/fee/types";
import { Document, Loading } from "@element-plus/icons-vue";
import { deleteAttachment, uploadPath } from "@/api/case/message";
import { hasPermission } from "@/common";
import { keyToValue } from "@/utils";

interface FeeDialogProp {
  visible: boolean;
  title: string;
  record: FeePaymentForm | null;
  selectOptions?: any;
  disableCaseInput?: boolean;
  handleSuccess?: (record: FeePaymentForm | null) => void;
  handleClose?: () => void;
}

enum LoadingStatus {
  DEFAULT = "",
  START = "start",
  END = "end",
}

const hasperm_confirm = hasPermission(["case:fee:confirm"]);

const props = defineProps<FeeDialogProp>();
const formRef = ref<FormInstance>();
// 案件ID信息查询状态
const caseLoadingStatus = ref<LoadingStatus>(LoadingStatus.DEFAULT);

const pageSelectOptions = reactive<any>({
  feeTypeOption: ["受理费", "保全费", "公告费", "其他"],
  feeLabelOption: [],
});

watch(
  () => props.selectOptions,
  (newVal: any) => {
    keyToValue(pageSelectOptions, newVal);
  },
  { deep: true }
);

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
          this.fileType = "";
          ElMessage.success("文书上传成功: " + attachment.name);
          /*addAttachment(attachment).then(({ data }) => {
            // model.attachments.push({
            //   uid: data.uid,
            //   name: data.name,
            //   type: fixedFileType,
            //   ossKey: data.ossKey,
            //   url: data.url,
            // })
            this.fileType = "";
            ElMessage.success("文书上传成功: " + data.name);
          });*/
        }
      }
    }
  },
  onFileRemove: function (file: any) {
    /*deleteAttachment(file.uid).then(({data}) => {
      if (data) {

      } else {
        ElMessage.warning("文书删除失败。");
      }
    });*/
    model.attachments = model.attachments.filter(
      (item: any) => item.uid !== file.uid
    );
    ElMessage.success("文书删除成功。");
  },
  onFileUploadError: function () {
    console.log("error");
    ElMessage.error("上传失败，请重试");
  },
});

// 跟父组件的props.visible进行双向绑定
const emit = defineEmits(["update:visible"]);
let visibleState = computed({
  get: () => props.visible,
  set: (val) => {
    emit("update:visible", val);
  },
});

const initModel = {
  id: "",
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
  attachments: [],
  otherAttachments: [],
  isEdit: "",
};
const cachefeeStatus = ref<any>({});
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
      cachefeeStatus.value = newVal.feeStatus;
      model.attachments = model.feeAttachments || [];
      updateFeepayment(model.caseId);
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
  feeStatus: [
    {
      required: true,
      message: "请选择缴费状态",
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

function updateFeepayment(caseId: number | string | undefined) {
  if (!caseId) return;
  listCaseFeePayments(caseId).then(({ data }) => {
    model.lishi = data.map((item) => {
      return {
        feePaymentDate: item.feePaymentDate,
        feeType: item.feeType,
        feeAmount: item.feeAmount,
      };
    });
  });
}

// 案件ID输入，debounce 500ms后执行查询
const handleCaseInput = debounce((value: string | number) => {
  if (value) {
    caseLoadingStatus.value = LoadingStatus.START;
    getCaseInfo(String(value))
      .then(({ data }) => {
        updateFeepayment(value);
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
  model.attachments = [];
  model.otherAttachments = [];
  fileUpLoad.fileType = "";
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
<style lang="scss">
.a-ellipsis {
  max-width: 590px;
  overflow: hidden;
  color: #409eff;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.fengefu {
  margin-right: 5px;
  margin-left: 5px;
  font-weight: lighter;
}
</style>
