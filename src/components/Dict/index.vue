<template>
  <el-select
    v-if="type === 'select'"
    v-model="modelValue"
    :placeholder="placeholder"
    :disabled="disabled"
    clearable
    :style="style"
    v-bind="moreProps"
  >
    <el-option
      v-for="option in options"
      :key="option.value"
      :label="option.label"
      :value="option.value"
    />
  </el-select>
  <el-select-v2
    v-if="type === 'selectV2'"
    v-model="modelValue"
    :options="options"
    :placeholder="placeholder"
    :disabled="disabled"
    clearable
    v-bind="moreProps"
    :style="style"
  />
  <el-radio-group
    v-else-if="type === 'radio'"
    v-model="modelValue as string | number"
    :disabled="disabled"
    v-bind="moreProps"
    :style="style"
  >
    <el-radio v-for="option in options" :key="option.value" :value="option.value">
      {{ option.label }}
    </el-radio>
  </el-radio-group>

  <el-checkbox-group
    v-else-if="type === 'checkbox'"
    v-model="modelValue as string[] | number[]"
    :disabled="disabled"
    v-bind="moreProps"
    :style="style"
  >
    <el-checkbox v-for="option in options" :key="option.value" :value="option.value">
      {{ option.label }}
    </el-checkbox>
  </el-checkbox-group>
</template>

<script setup lang="ts">
import { useDictStore } from "@/store";

const dictStore = useDictStore();

const props = defineProps({
  code: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    default: "select",
    validator: (value: string) => ["select", "radio", "checkbox", "selectV2"].includes(value),
  },
  placeholder: {
    type: String,
    default: "请选择",
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  style: {
    type: Object,
    default: () => {
      return {
        width: "300px",
      };
    },
  },
  moreProps: {
    type: Object,
    default: () => {
      return {};
    },
  },
});
const modelValue = defineModel<string | number | any[] | undefined>();
const options = ref<Array<{ label: string; value: string | number }>>([]);

const selectedValue = ref<any>(
  typeof modelValue.value === "string" || typeof modelValue.value === "number"
    ? modelValue.value
    : Array.isArray(modelValue.value)
      ? modelValue.value
      : undefined
);

// 监听 modelValue 和 options 的变化
watch(
  [() => modelValue.value, () => options.value],
  ([newValue, newOptions]) => {
    if (newOptions.length > 0 && newValue !== undefined) {
      if (props.type === "checkbox") {
        selectedValue.value = Array.isArray(newValue) ? newValue : [];
      } else {
        const matchedOption = newOptions.find(
          (option) => String(option.value) === String(newValue)
        );
        selectedValue.value = matchedOption?.value;
      }
    } else {
      selectedValue.value = undefined;
    }
  },
  { immediate: true }
);

// 获取字典数据
onMounted(async () => {
  await dictStore.loadDictItems(props.code);
  options.value = dictStore.getDictItems(props.code);
});
</script>
