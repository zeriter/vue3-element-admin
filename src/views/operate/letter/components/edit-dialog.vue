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
      <el-form-item label="盖章所函" prop="letterUrl">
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
import { changeStatus, doEdit } from "@/api/operate/letter";
import myUpload from "./upload.vue";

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
  letterNumberType: "",
  letter: "",
  remark: "",
};
// 监听props的变化
const model = reactive<any>({ ...props.record });
watch(
  () => props.record,
  (newVal: LetterVO | null) => {
    if (newVal) {
      const { id, letterUrl, remark, letterNumberType } = newVal;
      model.id = id;
      model.letterNumberType = letterNumberType;
      model.letterUrl = letterUrl;
      model.remark = remark;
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
        visibleState.value = false;
        $parent.state.handleQuery();
      });
      if (model.letterUrl) {
        model.status = 2;
        changeStatus(model);
      }
    }
  });
}
</script>
