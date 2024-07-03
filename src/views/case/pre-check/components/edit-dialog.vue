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
        action="/prod-api/api/v1/preCommissionScreening/upload"
        :data="model"
        :limit="1"
        :headers="{ Authorization: userStore.token }"
        :before-upload="(rawFile:any) => fileUpLoad.beforeUpload(rawFile)"
        :on-error="fileUpLoad.onFileUploadError"
        :on-remove="(file:any) => fileUpLoad.onFileRemove(file)"
        :on-success="
          (response:any, uploadFile:any, fileList:any) =>
            fileUpLoad.onFileUploadSuccess(response, uploadFile, fileList)
        "
      >
        <el-button type="primary">上传</el-button>
        <div v-if="model.file" style="display: inline-block; margin-left: 20px">
          行数：{{ model.fileLine }}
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
      <el-row :gutter="20" style="height: 50px">
        <el-col :span="2">
          <el-checkbox
            v-model="model.shesuCheck"
            label="涉诉筛查"
            @change="changeShesuCheck"
          />
        </el-col>
        <el-col :span="8" v-show="model.shesuCheck">
          <el-form-item label="姓名" prop="nameHead">
            <el-select
              v-model="model.nameHead"
              class="!w-[150px]"
              clearable
              filterable
              placeholder="请选择姓名列"
            >
              <el-option
                v-for="item in pageSelectOptions.headOption"
                :key="item"
                :label="item"
                :value="item"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="14" v-show="model.shesuCheck">
          <el-form-item label="身份证号" prop="idCardHead">
            <el-select
              v-model="model.idCardHead"
              class="!w-[200px]"
              clearable
              filterable
              placeholder="请选择身份证号列"
            >
              <el-option
                v-for="item in pageSelectOptions.headOption"
                :key="item"
                :label="item"
                :value="item"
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
          <el-checkbox
            v-model="model.areaCheck"
            label="区域筛查"
            @change="changeAreaCheck"
          />
        </el-col>
        <el-col :span="9" v-show="model.areaCheck">
          <el-form-item label="详细住址" prop="areaHead">
            <el-select
              v-model="model.areaHead"
              clearable
              filterable
              placeholder="请选择详细住址列"
            >
              <el-option
                v-for="item in pageSelectOptions.headOption"
                :key="item"
                :label="item"
                :value="item"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20" style="height: 50px">
        <el-col :span="2">
          <el-checkbox
            v-model="model.kelianCheck"
            label="可联筛查"
            @change="changeKelianCheck"
          />
        </el-col>
        <el-col :span="9" v-show="model.kelianCheck">
          <el-form-item label="手机号" prop="phoneHead">
            <el-select
              v-model="model.phoneHead"
              clearable
              filterable
              placeholder="请选择手机号列"
            >
              <el-option
                v-for="item in pageSelectOptions.headOption"
                :key="item"
                :label="item"
                :value="item"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <!-- 弹窗底部操作按钮 -->
    <template #footer>
      <div class="dialog-footer">
        <el-button
          type="primary"
          v-loading="submitLoading"
          @click="handleSubmit($parent)"
          >确 定
        </el-button>
        <el-button @click="visibleState = false">取 消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import { reactive, ref, watch } from "vue";
import type { FormInstance } from "element-plus";
import { UploadFile } from "element-plus";
import { PreCheckForm, PreCheckVO } from "@/api/case/pre-check/types";
import { keyToValue } from "@/utils";
import { upload } from "@/api/case/pre-check";
import { Document } from "@element-plus/icons-vue";
import { useUserStoreHook } from "@/store/modules/user";

const userStore = useUserStoreHook();

interface editDialogProp {
  visible: boolean;
  title: string;
  record: PreCheckVO | null;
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
  flag: 1,
  shesuCheck: true,
  nameHead: "",
  idCardHead: "",
  areaCheck: false,
  areaHead: "",
  kelianCheck: false,
  phoneHead: "",
  file: "",
};
// 监听props的变化
const model = reactive<any>({ ...props.record });
watch(
  () => props.record,
  (newVal: PreCheckForm | null) => {
    if (newVal) {
      Object.assign(model, newVal);
    }
  }
);
model.shesuCheck = true;
model.areaCheck = false;
model.kelianCheck = false;
// 校验规则
const rules = reactive({
  nameHead: [
    {
      required: true,
      message: "姓名列必填",
      trigger: "blur",
      validator: (rule: any, value: String, callback: any) => {
        if (value == undefined && model.shesuCheck) {
          callback(new Error());
        } else {
          callback();
        }
      },
    },
  ],
  idCardHead: [
    {
      required: true,
      message: "身份证号列必填",
      trigger: "blur",
      validator: (rule: any, value: String, callback: any) => {
        if (value == undefined && model.shesuCheck) {
          callback(new Error());
        } else {
          rule.required = false;
          callback();
        }
      },
    },
  ],
  areaHead: [
    {
      required: true,
      message: "详细住址列必填",
      trigger: "blur",
      validator: (rule: any, value: String, callback: any) => {
        if (value == undefined && model.areaCheck) {
          callback(new Error());
        } else {
          callback();
        }
      },
    },
  ],
  phoneHead: [
    {
      required: true,
      message: "手机号列必填",
      trigger: "blur",
      validator: (rule: any, value: String, callback: any) => {
        if (value == undefined && model.kelianCheck) {
          callback(new Error());
        } else {
          callback();
        }
      },
    },
  ],
});

// 文件上传
const fileUpLoad = reactive({
  beforeUpload: function (rawFile: any) {
    model.flag = 1;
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
      model.flag = 2;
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
// 涉诉筛选
function changeShesuCheck(value: boolean) {
  if (model.areaCheck == false && model.kelianCheck == false) {
    model.shesuCheck = true;
  }
}
// 区域筛选
function changeAreaCheck(value: boolean) {
  if (model.shesuCheck == false && model.kelianCheck == false) {
    model.areaCheck = true;
  }
}
// 可联筛选
function changeKelianCheck(value: boolean) {
  if (model.shesuCheck == false && model.areaCheck == false) {
    model.kelianCheck = true;
  }
}

// 确 定
function handleSubmit($parent: any) {
  formRef.value?.validate((valid: any) => {
    if (valid && model) {
      submitLoading.value = true;
      let data: any = {
        file: "",
        flag: "",
        nameHead: "",
        idCardHead: "",
        areaHead: "",
        phoneHead: "",
      };
      keyToValue(data, model);
      !model.areaCheck && delete data.areaHead;
      !model.kelianCheck && delete data.phoneHead;
      /*if (!data.phoneHead.length || !model.kelianCheck) {
        delete data.phoneHead;
      } else {
        data.phoneHead = data.phoneHead.join();
      }*/
      const reader = new FileReader();
      reader.readAsArrayBuffer(model.raw);
      reader.onload = async (theFile: any) => {
        let blob = new Blob([theFile.target.result]);
        data.file = new File([blob], model.raw.name);
        upload(data).then(() => {
          submitLoading.value = false;
          ElMessage.success("操作成功");
          visibleState.value = false;
          props.handleSuccess
            ? props.handleSuccess()
            : $parent.state.handleQuery();
        });
      };
    }
  });
}
</script>
