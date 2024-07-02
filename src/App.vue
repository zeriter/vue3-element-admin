<script setup lang="ts">
import { useAppStore } from "@/store/modules/app";

const appStore = useAppStore();
</script>

<template>
  <el-config-provider :locale="appStore.locale" :size="appStore.size">
    <router-view />
  </el-config-provider>
</template>

<style>
.text-ellipsis {
  max-width: 200px; /* 根据需要调整宽度 */
  max-height: 65px;
  overflow: hidden;
  font-size: 12px;
  text-overflow: ellipsis;
  cursor: pointer; /* 设置鼠标指针为手型 */
}

.custom_tooltip {
  max-width: 500px;
  max-height: 800px; /* 设置 Tooltip 的最大高度 */
  overflow: auto; /* 启用垂直滚动 */
  word-wrap: break-word; /* 允许单词换行 */
}

.a-ellipsis {
  max-width: 590px;
  overflow: hidden;
  color: #409eff;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
