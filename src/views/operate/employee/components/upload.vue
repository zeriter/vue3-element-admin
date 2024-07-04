<template>
  <el-dialog
    v-model="visibleState"
    :title="title"
    width="800px"
    @close="handleDialogClose"
  >
    <el-form ref="formRef" :model="form" label-width="80px">
      <el-row :gutter="20">
        <el-col :span="8" v-if="viewCurriculum">
          <el-form-item label="简历" prop="jianliFile">
            <el-upload
              v-model:file-list="form.jianliFile"
              action="/prod-api/api/v1/files/other"
              :data="{ fileType: 1 }"
              :limit="10"
              multiple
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
              accept="application/pdf, image/*, .doc, .docx, .xls, .xlsx, .zip"
            >
              <el-button type="primary" :disabled="!uploadCurriculum">
                上传附件</el-button
              >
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
                    v-if="deleteCurriculum"
                  />
                </div>
              </template>
            </el-upload>
          </el-form-item>
        </el-col>
        <el-col :span="8" v-if="viewEntryMaterials">
          <el-form-item label="入职材料" prop="ruzhicailiaoFile">
            <el-upload
              v-model:file-list="form.ruzhicailiaoFile"
              :action="uploadPath"
              :limit="10"
              multiple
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
              <el-button type="primary" :disabled="!uploadEntryMaterials">
                上传附件</el-button
              >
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
                    @click="fileUpLoad.onFileRemove(file, 2)"
                    v-if="deleteEntryMaterials"
                  />
                </div>
              </template>
            </el-upload>
          </el-form-item>
        </el-col>
        <el-col :span="8" v-if="viewContract">
          <el-form-item label="合同" prop="hetongFile">
            <el-upload
              v-model:file-list="form.hetongFile"
              :action="uploadPath"
              :limit="10"
              multiple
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
              <el-button type="primary" :disabled="!uploadContract">
                上传附件</el-button
              >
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
                    v-if="deleteContract"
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
import { saveFile } from "@/api/operate/employee";
import { ref } from "vue";
import { hasPermission } from "@/common";

const props = defineProps([
  "visible",
  "title",
  "rowId",
  "fileData",
  "handleSuccess",
]);

const emit = defineEmits(["update:visible"]);

//权限
const viewContract = hasPermission(["operate:employee:viewContract"]);
const uploadContract = hasPermission(["operate:employee:uploadContract"]);
const deleteContract = hasPermission(["operate:employee:deleteContract"]);
const viewEntryMaterials = hasPermission([
  "operate:employee:viewEntryMaterials",
]);
const uploadEntryMaterials = hasPermission([
  "operate:employee:uploadEntryMaterials",
]);
const deleteEntryMaterials = hasPermission([
  "operate:employee:deleteEntryMaterials",
]);
const viewCurriculum = hasPermission(["operate:employee:viewCurriculum"]);
const uploadCurriculum = hasPermission(["operate:employee:uploadCurriculum"]);
const deleteCurriculum = hasPermission(["operate:employee:deleteCurriculum"]);

let visibleState = computed({
  get: () => props.visible,
  set: (val) => {
    emit("update:visible", val);
  },
});
const formRef = ref<FormInstance>();

const initForm = () => {
  return {
    jianliFile: [],
    ruzhicailiaoFile: [],
    hetongFile: [],
  };
};
const form = reactive<any>(initForm());
watch(
  () => props.fileData,
  (newVal) => {
    newVal.forEach((item: any) => {
      if (item.type == 3) {
        form.jianliFile.push(item);
      }
      if (item.type == 2) {
        form.ruzhicailiaoFile.push(item);
      }
      if (item.type == 1) {
        form.hetongFile.push(item);
      }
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
    if (response?.data && uploadFile && response.code == "00000") {
      for (let attachment of fileList) {
        if (attachment.name === uploadFile.name) {
          // console.log(response.data)
          attachment.type = type;
          attachment.ossKey = response.data.ossKey;
          attachment.url = response.data.url;
          delete attachment.response;
          delete attachment.raw;
          ElMessage.success("文书上传成功: " + attachment.name);
        }
      }
    } else {
      ElMessage.success("文书上传失败");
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
  Object.assign(form, initForm());
}

function handleSubmit() {
  let data: any = [];
  form.jianliFile.length && data.push(...form.jianliFile);
  form.ruzhicailiaoFile.length && data.push(...form.ruzhicailiaoFile);
  form.hetongFile.length && data.push(...form.hetongFile);
  saveFile({ id: props.rowId, caseManageLabels: data }).then(() => {
    ElMessage.success("操作成功");
    // 关闭弹窗
    visibleState.value = false;
    // 通知父组件
    props.handleSuccess && props.handleSuccess();
  });
}
</script>
