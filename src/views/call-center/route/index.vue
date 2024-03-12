<script setup lang="ts">
import {
  getPhoneRoutePage,
  getPhoneRouteForm,
  listProject,
  listAreaCode,
  addPhoneRoute,
  updatePhoneRoute,
  deletePhoneRoute,
} from "@/api/call-center/route/index";

import { listSeat } from "@/api/call-center/seat/index";
import { Seat } from "@/api/call-center/seat/types";

import {
  PhoneRouteQuery,
  PhoneRoutePageVO,
  PhoneRouteForm,
  PhoneRoutePageResult,
  Project,
  AreaCode,
} from "@/api/call-center/route/types";
import { TableColumnCtx } from "element-plus";

defineOptions({
  name: "Role",
  inheritAttrs: false,
});

const queryFormRef = ref(ElForm);
const phoneRouteFormRef = ref(ElForm);
const menuRef = ref(ElTree);

const loading = ref(false);
const ids = ref<number[]>([]);
const total = ref(0);

const queryParams = reactive<PhoneRouteQuery>({
  pageNum: 1,
  pageSize: 10,
});

const phoneRouteList = ref<PhoneRoutePageVO[]>();

const projectList = ref<Project[]>();

let areaCodeListStatic: AreaCode[] = [];
const areaCodeList = ref<AreaCode[]>();

const seatList = ref<Seat[]>();

const dialog = reactive({
  title: "",
  visible: false,
});

const formData = reactive<PhoneRouteForm>({});
const isMultiple = ref<boolean>(true);

const rules = reactive({
  project: [{ required: true, message: "请输入项目名", trigger: "blur" }],
  userName: [{ required: true, message: "请选择律师&助理", trigger: "blur" }],
  callerNumber: [
    {
      validator: validatePhoneNumber,
      message: "请输入正确的电话号码",
      trigger: "blur",
    },
  ],
});

/** 查询 */
function handleQuery() {
  loading.value = true;
  getPhoneRoutePage(queryParams)
    .then(({ data }) => {
      phoneRouteList.value = data.list;
      total.value = data.total;
    })
    .finally(() => {
      loading.value = false;
    });
}

/** 重置查询 */
function resetQuery() {
  queryFormRef.value.resetFields();
  queryParams.pageNum = 1;
  queryParams.keywords = undefined;
  queryParams.project = undefined;
  queryParams.userId = undefined;
  handleQuery();
}

/** 行checkbox 选中事件 */
function handleSelectionChange(selection: any) {
  ids.value = selection.map((item: any) => item.id);
}

/** 删除角色 */
function handleDelete(routeUserId?: number) {
  const routeUserIds = [routeUserId || ids.value].join(",");
  if (!routeUserIds) {
    ElMessage.warning("请勾选删除项");
    return;
  }

  ElMessageBox.confirm("确认删除已选中的数据项?", "警告", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  }).then(() => {
    loading.value = true;
    deletePhoneRoute(routeUserIds)
      .then(() => {
        ElMessage.success("删除成功");
        handleQuery();
      })
      .finally(() => (loading.value = false));
  });
}

/** 打开路由项表单弹窗 */
function openDialog(phoneRouteId?: number, multiple = true) {
  dialog.visible = true;
  if (phoneRouteId) {
    dialog.title = "修改路由";
    getPhoneRouteForm(phoneRouteId).then(({ data }) => {
      Object.assign(formData, data);
      formData.projectAlias = undefined;
      formData.userId = undefined;
    });
  } else {
    dialog.title = "新增路由";
    formData.areaCode = [];
    formData.project = undefined;
    formData.projectAlias = undefined;
    formData.userId = undefined;
    formData.userName = undefined;
  }
  isMultiple.value = multiple;
}

/** 坐席路由提交 */
function handleSubmit() {
  phoneRouteFormRef.value.validate((valid: any) => {
    if (valid) {
      if (formData.areaCode || formData.callerNumber) {
        loading.value = true;
        const phoneUserId = formData.id;

        formData.callerNumber = formData.callerNumber?.replace(/-/g, "");
        if (formData.callerNumber) {
          formData.callerNumber = "0086" + formData.callerNumber;
        }

        if (phoneUserId) {
          formData.areaCode = [formData.areaCode as unknown as string];
          updatePhoneRoute(phoneUserId, formData)
            .then(() => {
              ElMessage.success("修改成功");
              closeDialog();
              handleQuery();
            })
            .finally(() => (loading.value = false));
        } else {
          addPhoneRoute(formData)
            .then(() => {
              ElMessage.success("新增成功");
              closeDialog();
              handleQuery();
            })
            .finally(() => (loading.value = false));
        }
      } else {
        ElMessage.error("区号和主叫号码至少选择一项");
      }
    }
  });
}

/** 重置表单 */
function resetForm() {
  phoneRouteFormRef.value.resetFields();
  phoneRouteFormRef.value.clearValidate();

  formData.id = undefined;
  formData.project = undefined;
  formData.areaCode = undefined;
  formData.callerNumber = "";
  formData.userName = undefined;

  isMultiple.value = true;
}

function formatInputPhoneNumber(phoneNumber: string): string {
  if (!phoneNumber) return "";

  if (phoneNumber.startsWith("0086")) {
    phoneNumber = phoneNumber.substring(4);
  }

  const regex = /^(0(([12]\d)|([^12]\d{2})))[^-]/;
  const matches = phoneNumber.match(regex);

  // 如果匹配到了区号，则返回提取到的区号；否则返回空字符串
  const code = matches ? matches[1] : "";
  phoneNumber = phoneNumber.substring(code.length);
  if (code.length == 0) {
    return phoneNumber;
  } else {
    return code + "-" + phoneNumber;
  }
}

// 自定义显示格式
function formatPhoneNumber(
  row: any,
  column: TableColumnCtx<any>,
  phoneNumber: string,
  index: number
): string {
  return formatInputPhoneNumber(phoneNumber);
}

function validatePhoneNumber(rule: any, phoneNumber: string, callback: any) {
  if (!phoneNumber || phoneNumber.length == 0) {
    return true;
  }

  const phoneRegex = /(^0\d{2,3}[-]?\d{7,8}$)|(^1\d{10}$)/;
  if (phoneRegex.test(phoneNumber)) {
    return true;
  } else {
    return false;
  }
}

function filterAreaCode(query: string) {
  if (query) {
    areaCodeList.value = areaCodeListStatic.filter((item) => {
      let label = `${item.code} - ${item.province} / ${item.city}`;
      return label.indexOf(query) > -1;
    });
  } else {
    areaCodeList.value = areaCodeListStatic;
  }
}

/** 关闭表单弹窗 */
function closeDialog() {
  dialog.visible = false;
  resetForm();
}

onMounted(() => {
  listProject().then(({ data }) => {
    projectList.value = data;
  });
  listAreaCode().then(({ data }) => {
    areaCodeListStatic = data;
    areaCodeList.value = data;
  });
  const seatQuery = { status: 0 };
  listSeat(seatQuery).then(({ data }) => {
    seatList.value = data;
  });

  handleQuery();
});
</script>

<template>
  <div class="app-container">
    <div class="search-container">
      <el-form ref="queryFormRef" :model="queryParams" :inline="true">
        <el-form-item prop="keywords" label="关键字">
          <el-input
            v-model="queryParams.keywords"
            placeholder="项目|律师|区号|省份|城市|电话号码"
            clearable
            @keyup.enter="handleQuery"
            style="width: 210px"
          />
        </el-form-item>
        <el-form-item label="项目" prop="project">
          <el-select
            v-model="queryParams.project"
            filterable
            clearable
            default-first-option
            style="width: 100px"
            placeholder="选择项目"
          >
            <el-option
              v-for="item in projectList"
              :key="item.id"
              :label="item.alias"
              :value="item.name"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="律师&助理" prop="userId">
          <el-select
            v-model="queryParams.userId"
            filterable
            clearable
            placeholder="全部"
            class="!w-[100px]"
          >
            <el-option
              v-for="item in seatList"
              :key="item.id"
              :label="item.userName"
              :value="item.userId"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery"
            ><i-ep-search />搜索</el-button
          >
          <el-button @click="resetQuery"><i-ep-refresh />重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <el-card shadow="never" class="table-container">
      <template #header>
        <el-button type="success" @click="openDialog()"
          ><i-ep-plus />新增</el-button
        >
        <el-button
          type="danger"
          :disabled="ids.length === 0"
          @click="handleDelete()"
          ><i-ep-delete />删除</el-button
        >
      </template>

      <el-table
        ref="dataTableRef"
        v-loading="loading"
        :data="phoneRouteList"
        highlight-current-row
        border
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" align="center" width="55" />
        <el-table-column
          label="项目名称"
          align="center"
          prop="projectAlias"
          min-width="150"
        />
        <el-table-column
          label="区号"
          align="center"
          prop="areaCode"
          min-width="60"
        />
        <el-table-column
          label="省份"
          align="center"
          prop="province"
          min-width="100"
        />
        <el-table-column label="城市" align="center" prop="city" width="100" />
        <el-table-column
          label="主叫电话"
          align="center"
          prop="callerNumber"
          :formatter="formatPhoneNumber"
          min-width="100"
        />
        <el-table-column
          label="律师&助理"
          align="center"
          prop="userName"
          min-width="100"
        />
        <el-table-column
          label="内部坐席"
          align="center"
          prop="innerNumber"
          min-width="250"
        />
        <el-table-column label="状态" align="center" width="100">
          <template #default="scope">
            <el-tag v-if="scope.row.deleted === 0" type="success">正常</el-tag>
            <el-tag v-else type="info">禁用</el-tag>
          </template>
        </el-table-column>

        <el-table-column fixed="right" label="操作" width="100">
          <template #default="scope">
            <el-button
              type="primary"
              size="small"
              link
              @click="openDialog(scope.row.id, false)"
            >
              <i-ep-edit />编辑
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <pagination
        v-if="total > 0"
        v-model:total="total"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        @pagination="handleQuery"
      />
    </el-card>

    <el-dialog
      v-model="dialog.visible"
      :title="dialog.title"
      width="500px"
      @close="closeDialog"
    >
      <el-form
        ref="phoneRouteFormRef"
        :model="formData"
        :rules="rules"
        label-width="100px"
      >
        <el-form-item label="项目名称" prop="project">
          <el-select
            v-model="formData.project"
            filterable
            default-first-option
            placeholder="请选择项目"
          >
            <el-option
              v-for="item in projectList"
              :key="item.id"
              :label="item.alias"
              :value="item.name"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="区号" prop="areaCode">
          <el-select
            v-model="formData.areaCode"
            filterable
            default-first-option
            :multiple="isMultiple"
            :filter-method="filterAreaCode"
            placeholder="请选择区域编码"
          >
            <el-option
              v-for="item in areaCodeList"
              :key="item.id"
              :label="`${item.code} - ${item.province} / ${item.city}`"
              :value="item.code"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="主叫号码" prop="callerNumber">
          <el-input
            v-model="formData.callerNumber"
            :formatter="formatInputPhoneNumber"
            placeholder="请输入主叫号码"
          />
        </el-form-item>

        <el-form-item label="律师&助理" prop="userName">
          <el-select
            v-model="formData.userName"
            filterable
            default-first-option
            placeholder="请选择律师&助理"
          >
            <el-option
              v-for="item in seatList"
              :key="item.id"
              :label="`${item.userName} / ${item.seatName}`"
              :value="item.userName"
            />
          </el-select>
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="handleSubmit">确 定</el-button>
          <el-button @click="closeDialog">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>
