<script setup lang="ts">
import { useRoute } from "vue-router";
import { useUserStore } from "@/store/modules/user";

const route = useRoute();
const userStore = useUserStore();
const font = reactive({
  color: "rgba(0, 0, 0, .1)",
});
</script>

<template>
  <el-watermark
    :font="font"
    :content="[userStore.user?.nickname || '', userStore.user?.mobile || '']"
  >
    <div class="app-container">
      <iframe
        v-if="!!route.meta.externalUrl"
        width="100%"
        height="1080"
        seamless
        :src="route.meta.externalUrl"
      ></iframe>
      <p v-else>页面配置不正确，请检查配置</p>
    </div>
  </el-watermark>
</template>
