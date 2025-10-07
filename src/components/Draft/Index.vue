<!-- 草稿模块 -->
<template>
  <el-popover placement="top-start" :width="450" trigger="hover" @show="handleGetAllDraftData">
    <template #reference>
      <el-button type="info" icon="Files" text bg @click="handleDraftTable()">草稿</el-button>
    </template>
    <el-table :data="draftData" size="small">
      <el-table-column property="name" label="草稿名称" show-overflow-tooltip />
      <el-table-column width="130" property="date" label="创建时间" />
      <el-table-column width="130" label="使用草稿">
        <template #default="scope">
          <el-button size="small" type="primary" @click="handleUseDraft(scope.row)">使用</el-button>
          <el-button size="small" type="info" text bg @click="handleDeleteDraft(scope.row)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
  </el-popover>
  <el-tooltip content="" placement="top">
    <template #content>
      您的草稿只保存在这台电脑的当前浏览器里。
      <br />
      更换电脑或浏览器后将无法查看之前的草稿。
    </template>
    <el-button type="info" text bg icon="Notification" @click="handleDraftTable()">
      暂存为草稿
    </el-button>
  </el-tooltip>
</template>

<script setup lang="ts">
import { db, DraftTable } from "@/utils/db";
import { cloneDeep } from "lodash-es";

defineOptions({
  name: "Draft",
});

const model = defineModel<object>();

const props = defineProps({
  module: {
    type: String,
    default: "",
  },
});

// ---------------------------------------------------------------------
// 草稿模块
function handleDraftTable() {
  ElMessageBox.prompt("给草稿取一个名字", "暂存为草稿", {
    confirmButtonText: "保存",
    cancelButtonText: "取消",
    inputPattern: /\S/,
    inputErrorMessage: "请输入",
    beforeClose: (action, instance, done) => {
      if (action === "cancel") return done();
      const value = instance.inputValue;
      db.getDraftByName(value, props.module).then((d) => {
        if (d) {
          ElMessageBox.confirm("已存在同名草稿，要替换它吗？", "提醒", {
            confirmButtonText: "替换为新内容",
            cancelButtonText: "再想想",
            type: "warning",
          })
            .then(() => {
              db.updateDraft<any>(d.id as number, cloneDeep(model.value), true);
              ElMessage({
                type: "success",
                grouping: true,
                message: `草稿已保存`,
              });
              done();
            })
            .catch(() => {});
        } else {
          db.addDraft<any>(props.module, value, cloneDeep(model.value), "", true);
          ElMessage({
            type: "success",
            grouping: true,
            message: `草稿已保存`,
          });
          done();
        }
      });
    },
  })
    .then(() => {})
    .catch(() => {
      ElMessage({
        type: "info",
        message: "取消了暂存",
      });
    });
}

const draftData = ref<DraftTable<any>[]>();
/** 获取所有草稿数据 */
function handleGetAllDraftData() {
  db.getAllDraft<any>(props.module, true).then((d: DraftTable<any>[]) => {
    draftData.value = d;
  });
}
handleGetAllDraftData();

/** 使用草稿数据 */
function handleUseDraft(row: DraftTable<any>) {
  model.value = row.data;
  ElMessage({
    type: "success",
    grouping: true,
    message: `草稿已加载`,
  });
}

function handleDeleteDraft(row: DraftTable<any>) {
  ElMessageBox.confirm(`确定要删除“${row.name}”草稿吗?`, "提醒", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    customStyle: {
      width: "300px",
    },
    type: "warning",
  }).then(() => {
    db.deleteDraftById(row.id as number);
    ElMessage({
      type: "success",
      message: `草稿已删除`,
      grouping: true,
    });
  });
}
// ---------------------------------------------------------------------
</script>

<style lang="scss" scoped></style>
