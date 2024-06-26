<template>
  <el-dialog
    v-model="visibleState"
    :title="title"
    width="800px"
    @close="handleDialogClose"
  >
    <el-form ref="formRef" :model="form" label-width="80px">
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="简历" prop="jianliFile">
            <el-upload
              v-model:file-list="form.jianliFile"
              action="/prod-api/api/v1/files/other"
              :data="{ fileType: 1 }"
              :limit="1"
              :before-upload="(rawFile) => fileUpLoad.beforeUpload(rawFile)"
              :on-error="fileUpLoad.onFileUploadError"
              :on-remove="(file) => fileUpLoad.onFileRemove(file, 3)"
              :on-success="
                (response, uploadFile, fileList) =>
                  fileUpLoad.onFileUploadSuccess(
                    response,
                    uploadFile,
                    fileList,
                    3
                  )
              "
              accept="application/pdf, image/*, .doc, .docx, .xls, .xlsx"
            >
              <el-button type="primary"> 上传附件</el-button>
              <template #file="{ file }">
                <div style="display: flex; align-items: center">
                  <a
                    class="a-ellipsis"
                    style="max-width: 160px"
                    :href="file.url"
                    target="_blank"
                  >
                    {{ file.name }}
                  </a>
                  <i-ep-close
                    style="margin-left: 15px; cursor: pointer"
                    @click="fileUpLoad.onFileRemove(file, 3)"
                  />
                </div>
              </template>
            </el-upload>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="入职材料" prop="ruzhicailiaoFile">
            <el-upload
              v-model:file-list="form.ruzhicailiaoFile"
              :action="uploadPath"
              :limit="1"
              :before-upload="(rawFile) => fileUpLoad.beforeUpload(rawFile)"
              :on-error="fileUpLoad.onFileUploadError"
              :on-remove="(file) => fileUpLoad.onFileRemove(file, 2)"
              :on-success="
                (response, uploadFile, fileList) =>
                  fileUpLoad.onFileUploadSuccess(
                    response,
                    uploadFile,
                    fileList,
                    2
                  )
              "
              accept="application/pdf, image/*, .doc, .docx, .xls, .xlsx"
            >
              <el-button type="primary"> 上传附件</el-button>
              <template #file="{ file }">
                {{ file }}
                <div style="display: flex; align-items: center">
                  <a
                    class="a-ellipsis"
                    style="max-width: 160px"
                    :href="file.url"
                    target="_blank"
                  >
                    {{ file.name }}
                  </a>
                  <i-ep-close
                    style="margin-left: 15px; cursor: pointer"
                    @click="fileUpLoad.onFileRemove(file, 2)"
                  />
                </div>
              </template>
            </el-upload>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="合同" prop="hetongFile">
            <el-upload
              v-model:file-list="form.hetongFile"
              :action="uploadPath"
              :limit="1"
              :before-upload="(rawFile) => fileUpLoad.beforeUpload(rawFile)"
              :on-error="fileUpLoad.onFileUploadError"
              :on-remove="(file) => fileUpLoad.onFileRemove(file, 1)"
              :on-success="
                (response, uploadFile, fileList) =>
                  fileUpLoad.onFileUploadSuccess(
                    response,
                    uploadFile,
                    fileList,
                    1
                  )
              "
              accept="application/pdf, image/*, .doc, .docx, .xls, .xlsx"
            >
              <el-button type="primary"> 上传附件</el-button>
              <template #file="{ file }">
                <div style="display: flex; align-items: center">
                  <a
                    class="a-ellipsis"
                    style="max-width: 160px"
                    :href="file.url"
                    target="_blank"
                  >
                    {{ file.name }}
                  </a>
                  <i-ep-close
                    style="margin-left: 15px; cursor: pointer"
                    @click="fileUpLoad.onFileRemove(file, 1)"
                  />
                </div>
              </template>
            </el-upload>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="handleSubmit()">确 定</el-button>
        <el-button @click="visibleState = false">取 消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { uploadPath } from "@/api/case/message";
import { type FormInstance, UploadFile } from "element-plus";
import { saveFile, uploadFileApi } from "@/api/operate/employee";
import { ref } from "vue";
import { keyToValue } from "@/utils";

const props = defineProps(["visible", "title", "rowId", "fileData"]);

const emit = defineEmits(["update:visible"]);
let visibleState = computed({
  get: () => props.visible,
  set: (val) => {
    emit("update:visible", val);
  },
});
const formRef = ref<FormInstance>();

const initForm = {
  jianliFile: [],
  ruzhicailiaoFile: [],
  hetongFile: [],
};
const form = reactive<any>({ ...initForm });
watch(
  () => props.fileData,
  (newVal) => {
    newVal.forEach((item: any) => {
      console.log(item);
      if (item.type == 3) {
        form.jianliFile.push(item);
      }
      /*if(item.type==2){
      form.ruzhicailiaoFile[0] = item;
    }
    if(item.type==1){
      form.hetongFile[0] = item;
    }*/
    });
    console.log(form);
  }
);

// 文件上传
const fileUpLoad = reactive({
  beforeUpload: function (rawFile: any) {
    if (rawFile.size / 1024 / 1024 > 10) {
      ElMessage.error("文件大小不能超过10MB");
      return false;
    }
    return true;
  },
  onFileUploadSuccess: function (
    response: any,
    uploadFile: UploadFile,
    fileList: any[],
    type: number
  ) {
    if (response?.data && uploadFile) {
      for (let attachment of fileList) {
        if (attachment.name === uploadFile.name) {
          let formName =
            type == 1
              ? form.hetongFile
              : type == 2
              ? form.ruzhicailiaoFile
              : form.jianliFile;
          console.log(response.data);
          // formName.type = type;
          // formName.push(response.data)
          formName[formName.length - 1].type = type;
          // keyToValue(formName,response.data);
          // formName.name = uploadFile.name;
          console.log(formName);
          ElMessage.success("文书上传成功: " + attachment.name);
        }
      }
    }
  },
  onFileRemove: function (file: any, type: number) {
    let formName =
      type == 1
        ? form.hetongFile
        : type == 2
        ? form.ruzhicailiaoFile
        : form.jianliFile;
    if (type == 1) {
      form.hetongFile = formName.filter((item: any) => item.uid !== file.uid);
    } else if (type == 2) {
      form.ruzhicailiaoFile = formName.filter(
        (item: any) => item.uid !== file.uid
      );
    } else if (type == 3) {
      form.jianliFile = formName.filter((item: any) => item.uid !== file.uid);
    }

    ElMessage.success("文书删除成功。");
  },
  onFileUploadError: function () {
    ElMessage.error("上传失败，请重试");
  },
});

function handleDialogClose() {
  // 重置form
  formRef.value?.resetFields();
  Object.assign(form, initForm);
  console.log(initForm);
  console.log(form);
}

function handleSubmit() {
  let data = [];
  form.jianliFile.name && data.push(form.jianliFile);
  form.ruzhicailiaoFile.name && data.push(form.ruzhicailiaoFile);
  form.hetongFile.name && data.push(form.hetongFile);
  saveFile({ id: props.rowId, caseManageLabels: data }).then(() => {
    ElMessage.success("操作成功");
    // 关闭弹窗
    visibleState.value = false;
    // 通知父组件
    // props.handleSuccess && props.handleSuccess(model);
  });
}
</script>
