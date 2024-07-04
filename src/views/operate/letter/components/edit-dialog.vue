<template>
  <el-dialog
    v-model="visibleState"
    :title="title"
    width="500px"
    @close="handleDialogClose"
  >
    <el-form ref="formRef" :model="model" label-width="80px">
      <el-form-item label="备注" prop="remark">
        <el-input v-model="model.remark" type="textarea" clearable />
      </el-form-item>
      <el-form-item
        label="盖章所函"
        prop="letterUrl"
        v-if="
          (model.letterNumberType != 2 || model.levelType == 1) &&
          model.numStatus != 2
        "
      >
        <myUpload
          v-model:file-list="model.letter"
          :data="{ fileType: 4 }"
          v-model:contractUrl="model.letterUrl"
        />
      </el-form-item>
    </el-form>
    <!-- 弹窗底部操作按钮 -->
    <template #footer>
      <el-button type="primary" @click="handleSubmit($parent)"
        >确 定
      </el-button>
      <el-button @click="visibleState = false">取 消</el-button>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import { reactive, ref, watch } from "vue";
import type { FormInstance } from "element-plus";
import { LetterVO } from "@/api/operate/letter/types";
import { changeSuccessStatus, doEdit } from "@/api/operate/letter";
import myUpload from "./upload.vue";
import { keyToValue } from "@/utils";

interface editDialogProp {
  visible: boolean;
  title: string;
  record: LetterVO | null;
}

const props = defineProps<editDialogProp>();
const formRef = ref<FormInstance>();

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
  firstLevelNum: "",
  letterNumberType: "",
  letter: "",
  letterUrl: "",
  levelType: 0,
  numStatus: 0,
  remark: "",
};
// 监听props的变化
const model = reactive<any>({ ...props.record });
watch(
  () => props.record,
  (newVal: LetterVO | null) => {
    if (newVal) {
      Object.assign(model, initModel);
      keyToValue(model, newVal);
    }
  }
);

function handleDialogClose() {
  // 重置form
  formRef.value?.resetFields();
  Object.assign(model, initModel);
}

function handleSubmit($parent: any) {
  formRef.value?.validate((valid: any) => {
    if (valid && model) {
      doEdit(model).then(() => {
        ElMessage.success("操作成功");
        // 没有上传所函
        if (!model.letter) {
          $parent.state.handleQuery(
            model.levelType == 0 ? undefined : model.firstLevelNum
          );
          visibleState.value = false;
        } else {
          delete model.letter;
          // 生效
          changeSuccessStatus(model).then(() => {
            $parent.state.handleQuery(
              model.levelType == 0 ? undefined : model.firstLevelNum
            );
            visibleState.value = false;
          });
        }
      });
    }
  });
}
</script>
