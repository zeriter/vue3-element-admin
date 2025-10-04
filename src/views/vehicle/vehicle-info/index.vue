<template>
  <div class="app-container">
    <div class="search-container">
      <el-form ref="queryFormRef" :model="queryParams" :inline="true">
        <el-form-item label="车辆唯一编号（内部系统编号）" prop="vehicleId">
          <el-input
            v-model="queryParams.vehicleId"
            placeholder="车辆唯一编号（内部系统编号）"
            clearable
            @keyup.enter="handleQuery()"
          />
        </el-form-item>
        <el-form-item label="车牌号" prop="licensePlate">
          <el-input
            v-model="queryParams.licensePlate"
            placeholder="车牌号"
            clearable
            @keyup.enter="handleQuery()"
          />
        </el-form-item>
        <el-form-item class="search-buttons">
          <el-button type="primary" icon="search" @click="handleQuery">搜索</el-button>
          <el-button icon="refresh" @click="handleResetQuery">重置</el-button>
        </el-form-item>
      </el-form>
    </div>
    <el-card shadow="never">
      <div class="mb-10px">
        <el-button
          v-hasPerm="['vehicle:vehicle-info:add']"
          type="success"
          icon="plus"
          @click="handleOpenDialog()"
        >
          新增
        </el-button>
        <el-button
          v-hasPerm="['vehicle:vehicle-info:delete']"
          type="danger"
          :disabled="removeIds.length === 0"
          icon="delete"
          @click="handleDelete()"
        >
          删除
        </el-button>
      </div>

      <el-table
        ref="dataTableRef"
        v-loading="loading"
        :data="pageData"
        highlight-current-row
        border
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column key="id" label="主键ID" prop="id" min-width="150" align="center" />
        <el-table-column
          key="vehicleId"
          label="车辆唯一编号（内部系统编号）"
          prop="vehicleId"
          min-width="150"
          align="center"
        />
        <el-table-column
          key="licensePlate"
          label="车牌号"
          prop="licensePlate"
          min-width="150"
          align="center"
        />
        <el-table-column
          key="vin"
          label="车辆识别代号(VIN)"
          prop="vin"
          min-width="150"
          align="center"
        />
        <el-table-column key="brand" label="品牌" prop="brand" min-width="150" align="center" />
        <el-table-column key="model" label="车型" prop="model" min-width="150" align="center" />
        <el-table-column key="series" label="车系" prop="series" min-width="150" align="center" />
        <el-table-column
          key="engineModel"
          label="发动机型号"
          prop="engineModel"
          min-width="150"
          align="center"
        />
        <el-table-column
          key="engineNumber"
          label="发动机号"
          prop="engineNumber"
          min-width="150"
          align="center"
        />
        <el-table-column
          key="purchaseDate"
          label="购置日期"
          prop="purchaseDate"
          min-width="150"
          align="center"
        />
        <el-table-column
          key="purchasePrice"
          label="购置价格"
          prop="purchasePrice"
          min-width="150"
          align="center"
        />
        <el-table-column
          key="purchaseFrom"
          label="购自单位/个人"
          prop="purchaseFrom"
          min-width="150"
          align="center"
        />
        <el-table-column
          key="registrationDate"
          label="注册日期"
          prop="registrationDate"
          min-width="150"
          align="center"
        />
        <el-table-column
          key="firstRegistrationDate"
          label="首次上牌日期"
          prop="firstRegistrationDate"
          min-width="150"
          align="center"
        />
        <el-table-column label="燃料类型" width="150" align="center">
          <template #default="scope">
            <DictLabel v-model="scope.row.fuelType" code="vehicle_fuel_type" />
          </template>
        </el-table-column>
        <el-table-column
          key="displacement"
          label="排量(L)"
          prop="displacement"
          min-width="150"
          align="center"
        />
        <el-table-column key="power" label="功率(kW)" prop="power" min-width="150" align="center" />
        <el-table-column
          key="seats"
          label="核定载客数"
          prop="seats"
          min-width="150"
          align="center"
        />
        <el-table-column
          key="tonnage"
          label="核定载质量(吨)"
          prop="tonnage"
          min-width="150"
          align="center"
        />
        <el-table-column key="color" label="颜色" prop="color" min-width="150" align="center" />
        <el-table-column label="变速箱类型" width="150" align="center">
          <template #default="scope">
            <DictLabel v-model="scope.row.gearboxType" code="vehicle_gearbox_type" />
          </template>
        </el-table-column>
        <el-table-column label="车辆状态" width="150" align="center">
          <template #default="scope">
            <DictLabel v-model="scope.row.status" code="vehicle_status" />
          </template>
        </el-table-column>
        <el-table-column
          key="ownerDeptId"
          label="所属部门ID（无外键约束）"
          prop="ownerDeptId"
          min-width="150"
          align="center"
        />
        <el-table-column
          key="currentDriverId"
          label="当前驾驶人ID（无外键约束）"
          prop="currentDriverId"
          min-width="150"
          align="center"
        />
        <el-table-column
          key="createdAt"
          label="创建时间"
          prop="createdAt"
          min-width="150"
          align="center"
        />
        <el-table-column
          key="updatedAt"
          label="更新时间"
          prop="updatedAt"
          min-width="150"
          align="center"
        />
        <el-table-column
          key="extendedField1"
          label="扩展字段1"
          prop="extendedField1"
          min-width="150"
          align="center"
        />
        <el-table-column
          key="extendedField2"
          label="扩展字段2"
          prop="extendedField2"
          min-width="150"
          align="center"
        />
        <el-table-column
          key="extendedField3"
          label="扩展字段3"
          prop="extendedField3"
          min-width="150"
          align="center"
        />
        <el-table-column fixed="right" label="操作" width="220">
          <template #default="scope">
            <el-button
              v-hasPerm="['vehicle:vehicle-info:edit']"
              type="primary"
              size="small"
              link
              icon="edit"
              @click="handleOpenDialog(scope.row.id)"
            >
              编辑
            </el-button>
            <el-button
              v-hasPerm="['vehicle:vehicle-info:delete']"
              type="danger"
              size="small"
              link
              icon="delete"
              @click="handleDelete(scope.row.id)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <pagination
        v-if="total > 0"
        v-model:total="total"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        @pagination="handlePagerQuery()"
      />
    </el-card>

    <!-- 车辆基本信息表单弹窗 -->
    <el-dialog
      v-model="dialog.visible"
      :title="dialog.title"
      width="500px"
      @close="handleCloseDialog"
    >
      <el-form ref="dataFormRef" :model="formData" :rules="rules" label-width="100px">
        <el-form-item label="车辆唯一编号（内部系统编号）" prop="vehicleId">
          <el-input v-model="formData.vehicleId" placeholder="车辆唯一编号（内部系统编号）" />
        </el-form-item>

        <el-form-item label="车牌号" prop="licensePlate">
          <el-input v-model="formData.licensePlate" placeholder="车牌号" />
        </el-form-item>

        <el-form-item label="车辆识别代号(VIN)" prop="vin">
          <el-input v-model="formData.vin" placeholder="车辆识别代号(VIN)" />
        </el-form-item>

        <el-form-item label="品牌" prop="brand">
          <el-input v-model="formData.brand" placeholder="品牌" />
        </el-form-item>

        <el-form-item label="车型" prop="model">
          <el-input v-model="formData.model" placeholder="车型" />
        </el-form-item>

        <el-form-item label="车系" prop="series">
          <el-input v-model="formData.series" placeholder="车系" />
        </el-form-item>

        <el-form-item label="发动机型号" prop="engineModel">
          <el-input v-model="formData.engineModel" placeholder="发动机型号" />
        </el-form-item>

        <el-form-item label="发动机号" prop="engineNumber">
          <el-input v-model="formData.engineNumber" placeholder="发动机号" />
        </el-form-item>

        <el-form-item label="购置日期" prop="purchaseDate">
          <el-date-picker
            v-model="formData.purchaseDate"
            class="!w-[240px]"
            type="date"
            placeholder="购置日期"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>

        <el-form-item label="购置价格" prop="purchasePrice">
          <el-input v-model="formData.purchasePrice" placeholder="购置价格" />
        </el-form-item>

        <el-form-item label="购自单位/个人" prop="purchaseFrom">
          <el-input v-model="formData.purchaseFrom" placeholder="购自单位/个人" />
        </el-form-item>

        <el-form-item label="注册日期" prop="registrationDate">
          <el-date-picker
            v-model="formData.registrationDate"
            class="!w-[240px]"
            type="date"
            placeholder="注册日期"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>

        <el-form-item label="首次上牌日期" prop="firstRegistrationDate">
          <el-date-picker
            v-model="formData.firstRegistrationDate"
            class="!w-[240px]"
            type="date"
            placeholder="首次上牌日期"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>

        <el-form-item label="燃料类型" prop="fuelType">
          <Dict v-model="formData.fuelType" code="vehicle_fuel_type" />
        </el-form-item>

        <el-form-item label="排量(L)" prop="displacement">
          <el-input-number v-model="formData.displacement" placeholder="排量(L)" />
        </el-form-item>

        <el-form-item label="功率(kW)" prop="power">
          <el-input-number v-model="formData.power" placeholder="功率(kW)" />
        </el-form-item>

        <el-form-item label="核定载客数" prop="seats">
          <el-input-number v-model="formData.seats" placeholder="核定载客数" />
        </el-form-item>

        <el-form-item label="核定载质量(吨)" prop="tonnage">
          <el-input v-model="formData.tonnage" type="number" placeholder="核定载质量(吨)" />
        </el-form-item>

        <el-form-item label="颜色" prop="color">
          <el-input v-model="formData.color" placeholder="颜色" />
        </el-form-item>

        <el-form-item label="变速箱类型" prop="gearboxType">
          <Dict v-model="formData.gearboxType" code="vehicle_gearbox_type" />
        </el-form-item>

        <el-form-item label="车辆状态" prop="status">
          <Dict v-model="formData.status" code="vehicle_status" />
        </el-form-item>

        <el-form-item label="所属部门ID（无外键约束）" prop="ownerDeptId">
          <el-input v-model="formData.ownerDeptId" placeholder="所属部门ID（无外键约束）" />
        </el-form-item>

        <el-form-item label="当前驾驶人ID（无外键约束）" prop="currentDriverId">
          <el-input v-model="formData.currentDriverId" placeholder="当前驾驶人ID（无外键约束）" />
        </el-form-item>

        <el-form-item label="创建时间" prop="createdAt">
          <el-date-picker
            v-model="formData.createdAt"
            type="datetime"
            placeholder="创建时间"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>

        <el-form-item label="更新时间" prop="updatedAt">
          <el-date-picker
            v-model="formData.updatedAt"
            type="datetime"
            placeholder="更新时间"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>

        <el-form-item label="扩展字段1" prop="extendedField1">
          <el-input v-model="formData.extendedField1" placeholder="扩展字段1" />
        </el-form-item>

        <el-form-item label="扩展字段2" prop="extendedField2">
          <el-input v-model="formData.extendedField2" placeholder="扩展字段2" />
        </el-form-item>

        <el-form-item label="扩展字段3" prop="extendedField3">
          <el-input v-model="formData.extendedField3" placeholder="扩展字段3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="handleSubmit()">确定</el-button>
          <el-button @click="handleCloseDialog()">取消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
defineOptions({
  name: "VehicleInfo",
  inheritAttrs: false,
});

import VehicleInfoAPI, {
  VehicleInfoPageVO,
  VehicleInfoForm,
  VehicleInfoPageQuery,
} from "@/apijson/vehicle/vehicle-info-apijson";
// import VehicleInfoAPI, { VehicleInfoPageVO, VehicleInfoForm, VehicleInfoPageQuery } from "@/api/vehicle/vehicle-info-api";

const queryFormRef = ref();
const dataFormRef = ref();

const loading = ref(false);
const removeIds = ref<number[]>([]);
const total = ref(0);

const queryParams = reactive<VehicleInfoPageQuery>({
  pageNum: 1,
  pageSize: 10,
});

// 车辆基本信息表格数据
const pageData = ref<VehicleInfoPageVO[]>([]);

// 弹窗
const dialog = reactive({
  title: "",
  visible: false,
});

// 车辆基本信息表单数据
const formData = reactive<VehicleInfoForm>({});

// 车辆基本信息表单校验规则
const rules = reactive({
  vehicleId: [{ required: true, message: "请输入车辆唯一编号（内部系统编号）", trigger: "blur" }],
  licensePlate: [{ required: true, message: "请输入车牌号", trigger: "blur" }],
  vin: [{ required: true, message: "请输入车辆识别代号(VIN)", trigger: "blur" }],
  brand: [{ required: true, message: "请输入品牌", trigger: "blur" }],
  model: [{ required: true, message: "请输入车型", trigger: "blur" }],
  purchaseDate: [{ required: true, message: "请输入购置日期", trigger: "blur" }],
  fuelType: [{ required: true, message: "请输入燃料类型", trigger: "blur" }],
  status: [{ required: true, message: "请输入车辆状态", trigger: "blur" }],
});

/** 查询车辆基本信息 */
function handlePagerQuery() {
  loading.value = true;
  VehicleInfoAPI.getPage(queryParams)
    .then((data) => {
      pageData.value = data.list;
      total.value = data.total;
    })
    .finally(() => {
      loading.value = false;
    });
}

function handleQuery() {
  queryParams.pageNum = 1;
  handlePagerQuery();
}

/** 重置车辆基本信息查询 */
function handleResetQuery() {
  queryFormRef.value!.resetFields();
  queryParams.pageNum = 1;
  handleQuery();
}

/** 行复选框选中记录选中ID集合 */
function handleSelectionChange(selection: any) {
  removeIds.value = selection.map((item: any) => item.id);
}

/** 打开车辆基本信息弹窗 */
function handleOpenDialog(id?: number) {
  dialog.visible = true;
  if (id) {
    dialog.title = "修改车辆基本信息";
    VehicleInfoAPI.getFormData(id).then((data) => {
      if (data.list.length > 0) {
        Object.assign(formData, data.list[0]);
      }
    });
  } else {
    dialog.title = "新增车辆基本信息";
  }
}

/** 提交车辆基本信息表单 */
function handleSubmit() {
  dataFormRef.value.validate((valid: any) => {
    if (valid) {
      loading.value = true;
      const id = formData.id;
      if (id) {
        VehicleInfoAPI.update(id, formData)
          .then(() => {
            ElMessage.success("修改成功");
            handleCloseDialog();
            handleResetQuery();
          })
          .finally(() => (loading.value = false));
      } else {
        VehicleInfoAPI.create(formData)
          .then(() => {
            ElMessage.success("新增成功");
            handleCloseDialog();
            handleResetQuery();
          })
          .finally(() => (loading.value = false));
      }
    }
  });
}

/** 关闭车辆基本信息弹窗 */
function handleCloseDialog() {
  dialog.visible = false;
  dataFormRef.value.resetFields();
  dataFormRef.value.clearValidate();
  formData.id = undefined;
}

/** 删除车辆基本信息 */
function handleDelete(id?: number) {
  const ids = [id || removeIds.value].join(",");
  if (!ids) {
    ElMessage.warning("请勾选删除项");
    return;
  }

  ElMessageBox.confirm("确认删除已选中的数据项?", "警告", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  }).then(
    () => {
      loading.value = true;
      VehicleInfoAPI.deleteByIds(ids)
        .then(() => {
          ElMessage.success("删除成功");
          handleResetQuery();
        })
        .finally(() => (loading.value = false));
    },
    () => {
      ElMessage.info("已取消删除");
    }
  );
}

onMounted(() => {
  handleQuery();
});
</script>
