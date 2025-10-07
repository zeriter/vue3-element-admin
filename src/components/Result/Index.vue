<template>
  <el-card shadow="never">
    <el-result title="404" sub-title="Sorry, request error">
      <template #icon>
        <el-image :src="ResSaccess" />
      </template>
      <template #extra>
        <el-button type="primary">Back</el-button>
      </template>
    </el-result>
  </el-card>
</template>

<script setup lang="ts">
import ResSaccess from "@/assets/icons/res-success.svg";

defineOptions({
  name: "ResultIndex",
});
</script>

<style lang="scss" scoped></style>
