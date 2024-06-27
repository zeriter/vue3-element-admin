<template>
  <el-dialog
    v-model="visibleState"
    :title="title"
    width="500px"
    @close="handleDialogClose"
  >
    <el-form ref="formRef" :model="model" :rules="rules" label-width="120px">
      <el-form-item label="律师助理" prop="record.userId">
        <el-select
          v-model="selectModel"
          filterable
          fit-input-width
          placeholder="请选择律师助理"
          class="!w-[200px]"
        >
          <el-option
            v-for="item in dispatchLawyerList?.filter((i) => !!i.id)"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="沟通时间" prop="record.pushTime">
        <el-date-picker
          v-model="model.pushTime"
          type="datetime"
          placeholder="请选择沟通时间"
          format="YYYY-MM-DD HH:mm:ss"
          value-format="YYYY-MM-DD HH:mm:ss"
        />
      </el-form-item>
      <el-form-item label="沟通内容" prop="record.content">
        <el-input
          v-model="model.content"
          :autosize="{ minRows: 10 }"
          type="textarea"
          placeholder="请输入沟通内容"
        />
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

<script setup lang="ts">
import { ref, watch, reactive, onMounted } from "vue";
import type { FormInstance } from "element-plus";
import { LawyerVO } from "@/api/case/misc/types";
import { IOpsCasePushLog } from "@/api/case/push/types";
import { listAllCaseLawyers } from "@/api/case/misc/index";
import { addRecord, updateRecord } from "@/api/case/push";

interface EditDialogProp {
  visible: boolean;
  title: string;
  record: IOpsCasePushLog | null;
  handleSuccess?: (record: IOpsCasePushLog | null) => void;
  handleClose?: () => void;
}
type TSelect = Pick<IOpsCasePushLog, "userId" | "userName">;

const props = defineProps<EditDialogProp>();
const formRef = ref<FormInstance>();
// 律师助理列表
const dispatchLawyerList = ref<LawyerVO[]>();

// 跟父组件的props.visible进行双向绑定
const emit = defineEmits(["update:visible"]);
let visibleState = computed({
  get: () => props.visible,
  set: (val) => {
    emit("update:visible", val);
  },
});

const initModel = {
  userId: 0,
  userName: "",
  pushTime: new Date(),
  content: "",
};
// 助理select
const selectModel = ref(props.record?.userId);
// 监听props的变化
const model = reactive<IOpsCasePushLog>({ ...(props.record || initModel) });
watch(
  () => props.record,
  (newVal: IOpsCasePushLog | null) => {
    if (newVal) {
      model.id = newVal.id;
      model.userId = newVal.userId;
      model.userName = newVal.userName;
      model.pushTime = newVal.pushTime;
      model.content = newVal.content;
      model.createTime = newVal.createTime;
      selectModel.value = model.userId;
    }
  }
);
// 监听selectModel的变化
watch(
  () => selectModel.value,
  (newVal: number | undefined) => {
    if (newVal) {
      model.userId = newVal;
      const matched = dispatchLawyerList?.value?.filter(
        (item) => item.id === newVal
      );
      if (matched && matched.length > 0 && matched[0].name) {
        model.userName = matched[0].name;
      }
    }
  }
);

// 校验规则
const rules = reactive({
  userId: [
    {
      required: true,
      pattern: /\d/,
      message: "请选择律师助理",
      trigger: "blur",
    },
  ],
  content: [
    {
      required: true,
      message: "请输入内容",
      trigger: "blur",
    },
    {
      max: 60000,
      message: "内容长度请控制在 60000 个字符以内",
      trigger: "blur",
    },
  ],
});

function handleDialogClose() {
  // 重置form
  formRef.value?.resetFields();
  model.userId = initModel.userId;
  model.userName = initModel.userName;
  model.pushTime = initModel.pushTime;
  model.content = initModel.content;
  selectModel.value = undefined;
  // 关闭弹窗
  visibleState.value = false;
  // 通知父组件
  props.handleClose && props.handleClose();
}

function handleSubmit() {
  formRef.value?.validate((valid: any) => {
    if (valid && model) {
      let submitAction = model.id ? updateRecord : addRecord;
      submitAction(model).then(() => {
        ElMessage.success("操作成功");

        // 关闭弹窗
        handleDialogClose();
        // 通知父组件
        props.handleSuccess && props.handleSuccess(model);
      });
    }
  });
}

onMounted(() => {
  listAllCaseLawyers().then(({ data }) => {
    dispatchLawyerList.value = data;
  });
});
</script>
