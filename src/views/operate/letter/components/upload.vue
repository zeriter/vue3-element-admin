<template>
  <el-upload
    ref="uploadFileRef"
    v-model:file-list="fileUpLoad.file"
    :accept="props.obj?.accept || 'application/pdf'"
    action="/prod-api/api/v1/files/other"
    :data="props.data"
    :limit="props.obj?.limit || 1"
    :headers="{ Authorization: userStore.token }"
    :on-error="fileUpLoad.onFileUploadError"
    :on-remove="(file) => fileUpLoad.onFileRemove(file)"
    :before-upload="(rawFile) => fileUpLoad.beforeUpload(rawFile)"
    :on-success="
      (response, uploadFile, uploadFiles) =>
        fileUpLoad.onFileUploadSuccess(response, uploadFile, uploadFiles)
    "
  >
    <el-button type="primary">{{ props.obj?.buttonTitle || "上传" }}</el-button>
    <template #file="{ file }">
      <div style="display: flex; align-items: center">
        <el-link
          :href="file.url"
          :icon="Document"
          style="white-space: nowrap"
          target="_blank"
          type="primary"
        >
          <span class="a-ellipsis" style="max-width: 340px">{{
            file.name
          }}</span>
        </el-link>
        <i-ep-close
          style="margin-left: 15px; cursor: pointer"
          @click="fileUpLoad.onFileRemove(file)"
        />
      </div>
    </template>
  </el-upload>
</template>
<script setup lang="ts">
import { useUserStoreHook } from "@/store/modules/user";
import { Document } from "@element-plus/icons-vue";
import { UploadFile, UploadFiles } from "element-plus";

const userStore = useUserStoreHook();

const props = defineProps(["file-list", "data", "obj", "contractUrl"]);
const emit = defineEmits(["update:file-list", "update:contractUrl"]);

// 文件上传
const fileUpLoad = reactive({
  file: [],
  beforeUpload: function (rawFile: any) {
    return true;
  },
  onFileUploadSuccess: function (
    response: any,
    uploadFile: UploadFile,
    uploadFiles: UploadFiles
  ) {
    if (response.data && uploadFile) {
      for (let attachment of uploadFiles) {
        if (attachment.name === uploadFile.name) {
          emit("update:file-list", this.file);
          emit("update:contractUrl", response.data.url);
          ElMessage.success("文书上传成功: " + attachment.name);
        }
      }
    }
  },
  onFileRemove: function (file: any) {
    if (!this.file) return;
    this.file = this.file?.filter((item: any) => item.uid !== file.uid);
    emit("update:file-list", this.file);
    emit("update:contractUrl", "");
    ElMessage.success("文书删除成功。");
  },
  onFileUploadError: function () {
    ElMessage.error("上传失败，请重试");
  },
});
</script>
