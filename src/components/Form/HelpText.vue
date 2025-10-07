<template>
  <div class="flex items-center">
    <span>{{ props.label }}</span>
    <el-popover
      :placement="props.placement"
      :title="props.label"
      :width="250"
      trigger="hover"
      :content="props.content"
      effect="dark"
      popper-style="font-size: 12px;"
    >
      <template #reference>
        <el-icon
          class="ml-3px hover:c-primary cursor-pointer font-size-16px"
          color="var(--el-text-color-secondary)"
        >
          <QuestionFilled />
        </el-icon>
      </template>
    </el-popover>
  </div>
</template>

<script setup lang="ts">
defineOptions({
  name: "HelpText",
});

const props = defineProps({
  label: {
    type: String,
    default: "",
  },
  content: {
    type: String,
    default: "",
  },
  placement: {
    type: String,
    default: "top-start",
  },
});
</script>

<style lang="scss" scoped></style>
