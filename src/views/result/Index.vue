<template>
  <div class="app-container h-full">
    <el-card shadow="never" class="w900px h-full">
      <el-result :title="params.title" :sub-title="params.subTitle">
        <template #icon>
          <el-image :src="ResSaccess" style="width: 500px" />
        </template>
        <template #extra>
          <el-button type="primary" round @click="closeCurrentFormPage()">返回</el-button>
        </template>
      </el-result>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import ResSaccess from "@/assets/icons/res-success.svg";
import { useTagsViewStore } from "@/store";
import { useRoute } from "vue-router";

defineOptions({
  name: "Result",
});
const tagsViewStore = useTagsViewStore();
const route = useRoute();
const params = ref<ResultPageParams>({
  title: "完成",
  subTitle: "操作成功",
  type: "success",
  backUrl: "",
});

function closeCurrentFormPage() {
  tagsViewStore.closeCurrentView();
}
onMounted(() => {
  if (Object.keys(route.params).length > 0) {
    params.value = route.params;
    console.log(params.value);
  }
});
</script>

<style lang="scss" scoped></style>
