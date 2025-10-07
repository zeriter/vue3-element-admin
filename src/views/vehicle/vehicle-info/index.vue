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
          @click="handleOpenAdd()"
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
        <el-table-column fixed="right" label="操作" width="220" class-name="operation_cell">
          <template #default="scope">
            <el-button
              v-hasPerm="['vehicle:vehicle-info:edit']"
              type="primary"
              size="small"
              link
              icon="edit"
              @click="handleOpenEdit(scope.row.id)"
            >
              编辑
            </el-button>
            <el-button
              v-hasPerm="['vehicle:vehicle-info:delete']"
              type="primary"
              size="small"
              link
              icon="delete"
              @click="handleDelete(scope.row.id)"
            >
              删除
            </el-button>
            <el-dropdown class="mt4px">
              <el-button type="primary" size="small" link icon="ArrowDownBold">更多</el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item icon="Postcard">行驶证</el-dropdown-item>
                  <el-dropdown-item icon="DocumentChecked">年检合格证</el-dropdown-item>
                  <el-dropdown-item icon="DocumentAdd">保险单</el-dropdown-item>

                  <!-- <el-dropdown-item divided>Action 5</el-dropdown-item> -->
                </el-dropdown-menu>
              </template>
            </el-dropdown>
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
  </div>
</template>

<script setup lang="ts">
defineOptions({
  name: "VehicleInfo",
  inheritAttrs: false,
});

import VehicleInfoAPI, {
  VehicleInfoPageVO,
  VehicleInfoPageQuery,
} from "@/apijson/vehicle/vehicle-info-apijson";
import router from "@/router";
// import VehicleInfoAPI, { VehicleInfoPageVO, VehicleInfoForm, VehicleInfoPageQuery } from "@/api/vehicle/vehicle-info-api";

const queryFormRef = ref();

const loading = ref(false);
const removeIds = ref<number[]>([]);
const total = ref(0);

const queryParams = reactive<VehicleInfoPageQuery>({
  pageNum: 1,
  pageSize: 10,
});

// 车辆基本信息表格数据
const pageData = ref<VehicleInfoPageVO[]>([]);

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

function handleOpenAdd() {
  router.push("/vehicle/vehicle-info/add");
}
function handleOpenEdit(id?: number) {
  router.push(`/vehicle/vehicle-info/edit/${id}`);
}

onMounted(() => {
  handleQuery();
});
</script>

<style lang="scss" scoped>
.el-button + .el-dropdown {
  margin-left: 12px;
}
</style>
