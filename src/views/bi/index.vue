<script setup lang="ts">
import { useRoute } from "vue-router";

const route = useRoute();
</script>

<template>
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
</template>
