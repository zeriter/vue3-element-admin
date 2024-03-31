<template>
  <el-dialog
    v-model="visibleState"
    :title="title"
    width="500px"
    @close="handleClose"
  >
    <el-form ref="formRef" :model="record" label-width="120px">
      <el-form-item label="有效行动" prop="content">
        <el-text class="mx-1" type="primary">{{ record.content }}</el-text>
      </el-form-item>
      <el-form-item label="有效行动备注" prop="labelKey">
        <el-select
          v-model="remark"
          filterable
          clearable
          allow-create
          fit-input-width
          default-first-option
          placeholder="请选择有效跟进备注"
        >
          <el-option
            v-for="item in labels"
            :key="item.name"
            :label="item.name"
            :value="item.name ? item.name : ''"
          />
        </el-select>
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="handleSubmit">确 定</el-button>
        <el-button @click="handleClose">取 消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, watch, onUpdated } from "vue";
import { LlmEffectiveActionVO } from "@/api/case/llm/types";
import { OptionVO } from "@/api/case/misc/types";
import {
  addEffectiveAction,
  updateEffectiveAction,
} from "@/api/case/llm/index";

interface EffectiveActionDialogProp {
  visible: boolean;
  title: string;
  record: LlmEffectiveActionVO;
  labels: OptionVO[] | undefined;
  rowOperating: any;
}

const props = defineProps<EffectiveActionDialogProp>();
const formRef = ref(ElForm);

// 跟父组件的props.visible进行双向绑定
const emit = defineEmits(["update:visible"]);
let visibleState = computed({
  get: () => props.visible,
  set: (val) => {
    emit("update:visible", val);
  },
});
// 监听props中属性的变化
const remark = ref(props.record.remark);
watch(
  () => props.record.remark,
  (newVal: string | undefined) => {
    remark.value = newVal;
  }
);

function handleClose() {
  visibleState.value = false;
  formRef.value.resetFields();
}

function handleSubmit() {
  const rowOperating = props.rowOperating;
  if (!rowOperating.effectiveActions) {
    rowOperating.effectiveActions = [];
  }

  const modifiedRecord = {
    ...props.record,
    remark: remark.value,
  };

  // 存在remark则更新，否则新增
  // let submitAction = props.record.remark
  //   ? updateEffectiveAction
  //   : addEffectiveAction;
  // TODO: 更新有个删除不干净的bug，暂时先支持新增
  let submitAction = addEffectiveAction;
  submitAction(modifiedRecord).then(({ data }) => {
    modifiedRecord.id = data;
    // 判断当前日志是否有remark
    const findIndex = rowOperating.effectiveActions.findIndex(
      (item: any) => item.followRecordId === modifiedRecord?.followRecordId
    );
    if (findIndex !== -1) {
      // 存在更新
      rowOperating.effectiveActions.splice(findIndex, 1, modifiedRecord);
    } else {
      rowOperating.effectiveActions.unshift(modifiedRecord);
    }
    rowOperating.effectiveActions.sort(
      (a: any, b: any) =>
        new Date(b.actionTime).getTime() - new Date(a.actionTime).getTime()
    );

    // 关闭弹窗
    handleClose();
  });
}

onUpdated(() => {
  // console.log("---onUpdated props", props);
});
</script>
