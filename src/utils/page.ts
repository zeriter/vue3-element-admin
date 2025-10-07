import { useTagsViewStore } from "@/store";

export function closeCurrentFormPage() {
  const tagsViewStore = useTagsViewStore();
  ElMessageBox.confirm("当前表单存在未保存的更改，关闭页面将导致数据丢失，是否确认关闭？", "提示", {
    type: "warning",
    confirmButtonText: "关闭",
  })
    .then(() => {
      tagsViewStore.closeCurrentView();
    })
    .catch(() => {});
}
