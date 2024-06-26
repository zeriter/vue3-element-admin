<script setup lang="ts">
import { useRoute } from "vue-router";
import { ref } from "vue";

const route = useRoute();
const tableHeight = ref(840);
const dataTableRef = ref(ElForm);
onMounted(() => {
  // 设置表格初始高度为innerHeight-offsetTop-表格底部与浏览器底部距离85-表格顶底padding距离20
  tableHeight.value =
    window.innerHeight - [dataTableRef.value][0].offsetTop - 85 - 20;
  // 监听浏览器高度变化
  window.onresize = () => {
    tableHeight.value =
      window.innerHeight - [dataTableRef.value][0].offsetTop - 85 - 20;
  };
});
</script>

<template>
  <div class="app-container">
    <iframe
      v-if="!!route.meta.externalUrl"
      ref="dataTableRef"
      width="100%"
      :height="tableHeight"
      seamless
      :src="route.meta.externalUrl"
    ></iframe>
    <p v-else>页面配置不正确，请检查配置</p>
  </div>
</template>
