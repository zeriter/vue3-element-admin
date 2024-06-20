<template>
  <el-dialog
    v-model="visibleState"
    :title="title"
    width="900px"
    @close="handleDialogClose"
  >
    <el-form ref="formRef" :model="model" :rules="rules" label-width="90px">
      <el-upload
        ref="uploadFileRef"
        v-model:file-list="model.file"
        accept=".xls, .xlsx"
        :action="uploadPath"
        :before-upload="(rawFile) => fileUpLoad.beforeUpload(rawFile)"
        :limit="1"
        :on-error="fileUpLoad.onFileUploadError"
        :on-remove="(file) => fileUpLoad.onFileRemove(file)"
        :on-success="
          (response, uploadFile, fileList) =>
            fileUpLoad.onFileUploadSuccess(response, uploadFile, fileList)
        "
      >
        <!--        accept=".xls, .xlsx"-->
        <el-button type="primary">上传</el-button>
        <div v-if="model.file" style="display: inline-block; margin-left: 20px">
          文件大小：1.2M，行数：90，被告数量：100
        </div>

        <template #file="{ file }">
          <div style="display: flex; align-items: center">
            <el-link
              :href="file.url"
              :icon="Document"
              style="white-space: nowrap"
              target="_blank"
              type="primary"
            >
              <span style="margin-left: 5px">{{ file.name }}</span>
            </el-link>
            <i-ep-close
              style="margin-left: 15px; cursor: pointer"
              @click="fileUpLoad.onFileRemove(file)"
            />
          </div>
        </template>
      </el-upload>
      <el-row :gutter="20">
        <el-col :span="2">
          <el-checkbox v-model="model.shesuCheck" label="涉诉筛查" disabled />
        </el-col>
        <el-col :span="8">
          <el-form-item label="姓名" prop="name">
            <el-select
              v-model="model.name"
              class="!w-[150px]"
              clearable
              filterable
              placeholder="请选择姓名列"
            >
              <el-option
                v-for="item in selectOptions.nameOption"
                :key="item.id"
                :label="item.name"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="14">
          <el-form-item label="身份证号" prop="shenId">
            <el-select
              v-model="model.shenId"
              class="!w-[200px]"
              clearable
              filterable
              placeholder="请选择身份证号列"
            >
              <el-option
                v-for="item in selectOptions.shenIdOption"
                :key="item.id"
                :label="item.name"
                :value="item.id"
              />
            </el-select>
            <el-checkbox
              style="margin-left: 20px"
              v-model="model.shenAddress"
              label="从身份证提取地址"
            />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20" style="height: 50px">
        <el-col :span="2">
          <el-checkbox v-model="model.areaCheck" label="区域筛查" />
        </el-col>
        <el-col :span="9" v-show="model.areaCheck">
          <el-form-item label="详细住址" prop="address">
            <el-select
              v-model="model.address"
              clearable
              filterable
              placeholder="请选择详细住址列"
            >
              <el-option
                v-for="item in selectOptions.addressOption"
                :key="item.id"
                :label="item.name"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20" style="height: 50px">
        <el-col :span="2">
          <el-checkbox v-model="model.kelianCheck" label="可联筛查" />
        </el-col>
        <el-col :span="9" v-show="model.kelianCheck">
          <el-form-item label="手机号" prop="phone">
            <el-select
              v-model="model.phone"
              multiple
              clearable
              filterable
              placeholder="可多选手机号"
            >
              <el-option
                v-for="item in selectOptions.phoneOption"
                :key="item.id"
                :label="item.name"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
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

<script lang="ts" setup>
import { reactive, ref, watch } from "vue";
import type { FormInstance } from "element-plus";
import { UploadFile } from "element-plus";
import { FeePaymentForm } from "@/api/fee/types";
import { keyToValue } from "@/utils";
import { AnswerForm } from "@/api/answer/types";
import { doCreate, doEdit } from "@/api/answer";
import { uploadPath } from "@/api/case/message";
import { Document } from "@element-plus/icons-vue";

interface FeeDialogProp {
  visible: boolean;
  title: string;
  record: FeePaymentForm | null;
  selectOptions: any;
  disableCaseInput?: boolean;
  handleSuccess: (record: FeePaymentForm | null) => void;
  handleClose: () => void;
}

const props = defineProps<FeeDialogProp>();
const formRef = ref<FormInstance>();
// 案件ID信息查询状态

const pageSelectOptions = reactive<any>({
  nameOption: [],
  shenIdOption: [],
  addressOption: [],
  phoneOption: [],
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
  shesuCheck: true,
  name: "",
  shenId: "",
  areaCheck: false,
  address: "",
  kelianCheck: false,
  phone: "",
  file: "",
};
// 监听props的变化
// AnswerForm
const model = reactive<any>({ ...props.record });
watch(
  () => props.record,
  (newVal: AnswerForm | null) => {
    if (newVal) {
      Object.assign(model, newVal);
    }
  }
);
model.shesuCheck = true;

// 校验规则
const rules = reactive({
  /*feePaymentDate: [
    {
      required: true,
      message: "请输入正确的日期",
      trigger: "blur",
    },
  ],*/
});

// 文件上传
const fileUpLoad = reactive({
  beforeUpload: function (rawFile: any) {
    /*console.log("beforeUpload");
    if (!this.fileType || this.fileType.trim() == "") {
      ElMessage.error("上传文书之前请选择文书类型。");
      return false;
    } else if (rawFile.size / 1024 / 1024 > 10) {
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
      for (let attachment of fileList) {
        if (attachment.name === uploadFile.name) {
          attachment.smsId = response.data.smsId;
          attachment.smsEntranceId = response.data.smsEntranceId;
          attachment.name = uploadFile.name;
          attachment.ossKey = response.data.ossKey;
          attachment.url = response.data.url;
          attachment.raw = undefined;
          attachment.response = undefined;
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
    model.file = model.file.filter((item: any) => item.uid !== file.uid);
    ElMessage.success("文书删除成功。");
  },
  onFileUploadError: function () {
    console.log("error");
    ElMessage.error("上传失败，请重试");
  },
});

function handleDialogClose() {
  // 重置form
  formRef.value?.resetFields();
  Object.assign(model, initModel);
  // 关闭弹窗
  visibleState.value = false;
}

function handleSubmit() {
  formRef.value?.validate((valid: any) => {
    if (valid && model) {
      let submitAction = model.id ? doEdit : doCreate;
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
