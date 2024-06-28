<template>
  <el-dialog
    v-model="visibleState"
    :title="title"
    width="800px"
    @close="handleDialogClose"
  >
    <el-form ref="formRef" :model="model" :rules="rules" label-width="90px">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="用途" prop="letterNumberType">
            <el-select
              v-model="model.letterNumberType"
              clearable
              @change="
                (val) => {
                  if (val === 3) {
                    model.defendant = null;
                  } else if (val == 1) {
                    model.anjianId = null;
                  }
                }
              "
            >
              <el-option
                v-for="item in pageSelectOptions.letterNumberTypeOption"
                :key="item.id"
                :label="item.name"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="原告/委托人" prop="plaintiff">
            <el-select v-model="model.plaintiff" clearable filterable>
              <el-option
                v-for="item in pageSelectOptions.headOption"
                :key="item.id"
                :label="item.name"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="批次" prop="batchName">
            <el-select v-model="model.batchName" clearable filterable>
              <el-option
                v-for="item in pageSelectOptions.batchNameOption"
                :key="item.id"
                :label="item.name"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="被告" prop="defendant">
            <el-input
              v-model="model.defendant"
              clearable
              :disabled="model.yontu == 3"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="案件ID" prop="anjianID">
            <el-input
              v-model="model.anjianID"
              clearable
              :disabled="model.yontu == 1"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="一级所函号">
            <el-button type="primary">自动生成</el-button>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="二级所函号" prop="secondLevelNumStr">
            <el-button type="primary" :disabled="model.letterNumberType !== 3"
              >关联案件</el-button
            >
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="是否生效" prop="shengxiao">
            <el-switch
              v-model="model.shengxiao"
              active-text="是"
              :active-value="1"
              inactive-text="否"
              :inactive-value="0"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-upload
            ref="uploadFileRef"
            v-model:file-list="model.file"
            accept=".pdf"
            action="/prod-api/api/v1/preCommissionScreening/upload"
            :data="model"
            :limit="1"
            :before-upload="(rawFile) => fileUpLoad.beforeUpload(rawFile)"
            :on-error="fileUpLoad.onFileUploadError"
            :on-remove="(file) => fileUpLoad.onFileRemove(file)"
            :on-success="
              (response, uploadFile, fileList) =>
                fileUpLoad.onFileUploadSuccess(response, uploadFile, fileList)
            "
          >
            <el-button type="primary">上传盖章合同</el-button>
            <template #file="{ file }">
              <!--              <div style="display: flex; align-items: center">-->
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
              <!--              </div>-->
            </template>
          </el-upload>
        </el-col>
        <el-col :span="12">
          <el-button type="primary">上传盖章所函</el-button>
        </el-col>
      </el-row>
    </el-form>
    <!-- 弹窗底部操作按钮 -->
    <template #footer>
      <el-button
        type="primary"
        v-loading="submitLoading"
        @click="handleSubmit($parent)"
        >确 定
      </el-button>
      <el-button @click="visibleState = false">取 消</el-button>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import { reactive, ref, watch } from "vue";
import type { FormInstance } from "element-plus";
import { UploadFile } from "element-plus";
import { LetterForm, LetterVO } from "@/api/operate/letter/types";
import { keyToValue } from "@/utils";
import { upload } from "@/api/case/pre-check";
import { Document } from "@element-plus/icons-vue";

interface editDialogProp {
  visible: boolean;
  title: string;
  record: LetterVO | null;
  selectOptions: any;
  disableCaseInput?: boolean;
  handleSuccess?: () => void;
  handleClose?: () => void;
}

const props = defineProps<editDialogProp>();
const formRef = ref<FormInstance>();
// 案件ID信息查询状态
const submitLoading = ref(false);
const pageSelectOptions = reactive<any>({
  headOption: [],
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
  letterNumberType: "",
  plaintiff: "",
  batchName: "",
  defendant: "",
  anjianID: "",
  shengxiao: "",
  yijifirstLevelNumStr: "",
  secondLevelNumStr: "",
};
// 监听props的变化
const model = reactive<any>({ ...props.record });
watch(
  () => props.record,
  (newVal: LetterForm | null) => {
    if (newVal) {
      Object.assign(model, newVal);
    }
  }
);
model.shesuCheck = true;

// 校验规则
const rules = reactive({
  nameHead: [{ required: true, message: "姓名列必填", trigger: "blur" }],
  idCardHead: [{ required: true, message: "身份证号列必填", trigger: "blur" }],
});

/*const newsuohanhao = (lv: number) => {
  const year = new Date().getFullYear()
  let lv1 = 'xxx号';
}*/

// 文件上传
const fileUpLoad = reactive({
  beforeUpload: function (rawFile: any) {
    return true;
  },
  onFileUploadSuccess: function (
    response: any,
    uploadFile: UploadFile,
    fileList: any
  ) {
    if (response?.data && uploadFile) {
      model.fileLine = response.data.fileLine;
      pageSelectOptions.headOption = response.data.heads;
      model.raw = uploadFile.raw;
      ElMessage.success("文件上传成功: " + uploadFile.name);
    }
  },
  onFileRemove: function (file: any) {
    model.file = model.file.filter((item: any) => item.uid !== file.uid);
    ElMessage.success("文书删除成功。");
  },
  onFileUploadError: function () {
    ElMessage.error("上传失败，请重试");
  },
});

function handleDialogClose() {
  // 重置form
  formRef.value?.resetFields();
  Object.assign(model, initModel);
}

function handleSubmit($parent: any) {
  formRef.value?.validate((valid: any) => {
    if (valid && model) {
      upload(model).then(() => {
        ElMessage.success("操作成功");
        visibleState.value = false;
        /*props.handleSuccess
          ? props.handleSuccess()
          : $parent.state.handleQuery();*/
        props.handleSuccess?.() || $parent.state.handleQuery();
      });
    }
  });
}
</script>
