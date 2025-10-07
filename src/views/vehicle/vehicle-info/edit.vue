<template>
  <div class="app-container">
    <el-card v-if="loading" shadow="never" class="w900px !hfull !overflow-hidden">
      <el-skeleton animated>
        <template #template>
          <div v-for="value in 5" :key="value" class="mb-30px">
            <div class="flex gap-30px !h30px mb-15px">
              <div class="flex flex-1 gap-15px">
                <el-skeleton-item class="!hfull !w30%" />
                <el-skeleton-item class="!hfull !w-auto% flex-1" />
              </div>
              <div class="flex flex-1 gap-15px">
                <el-skeleton-item class="!hfull !w30%" />
                <el-skeleton-item class="!hfull !w-auto% flex-1" />
              </div>
            </div>
            <div class="flex gap-30px !h30px mb-15px">
              <div class="flex flex-1 gap-15px">
                <el-skeleton-item class="!hfull !w30%" />
                <el-skeleton-item class="!hfull !w-auto% flex-1" />
              </div>
              <div class="flex flex-1 gap-15px">
                <el-skeleton-item class="!hfull !w30%" />
                <el-skeleton-item class="!hfull !w-auto% flex-1" />
              </div>
            </div>
            <div class="flex gap-30px !h30px mb-15px">
              <div class="flex flex-1 gap-15px">
                <el-skeleton-item class="!hfull !w30%" />
                <el-skeleton-item class="!hfull !w-auto% flex-1" />
              </div>
              <div class="flex-1"></div>
            </div>
          </div>
        </template>
      </el-skeleton>
    </el-card>
    <el-card v-else-if="!loading && !formData.vehicleId" shadow="never" class="w900px h700px">
      <el-empty description="信息未找到" :image="EmptyImg" :image-size="300">
        <el-button type="primary" @click="handleCloseCurrentEmptyFormPage">关闭</el-button>
      </el-empty>
    </el-card>
    <el-card v-else shadow="never" class="w900px">
      <el-form
        ref="dataFormRef"
        :model="formData"
        :rules="rules"
        :label-width="labelWidth"
        flex
        flex-wrap
        :disabled="submitLoading"
      >
        <div class="h24px wfull"></div>
        <!-- 1. 车辆身份标识类（唯一性、法律性） -->
        <el-form-item label="车辆唯一编号" prop="vehicleId" class="w50%">
          <el-input
            v-model="formData.vehicleId"
            placeholder="请输入（内部系统编号）"
            maxlength="30"
            show-word-limit
            disabled
          />
        </el-form-item>

        <el-form-item label="车辆识别代号" prop="vin" class="w50%">
          <template #label>
            <HelpText
              label="车辆识别代号"
              content="车辆识别代号，又称为车辆识别号、车架号、车号、VIN等。"
              disabled
            />
          </template>
          <el-input
            v-model="formData.vin"
            placeholder="请输入（车架号）"
            maxlength="17"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="车牌号" prop="licensePlate" class="w50%">
          <el-input
            v-model="formData.licensePlate"
            placeholder="请输入"
            maxlength="8"
            show-word-limit
          />
        </el-form-item>

        <el-divider border-style="dotted" style="margin: 6px 0 24px"></el-divider>
        <!-- 2. 车辆基本信息（品牌型号） -->
        <el-form-item label="车辆品牌" prop="brand" class="w50%">
          <Dict
            v-model="formData.brand"
            code="vehicle_brand"
            type="selectV2"
            :more-props="{
              'allow-create': true,
              'default-first-option': true,
              filterable: true,
              clearable: true,
              'reserve-keyword': false,
            }"
          />
        </el-form-item>

        <el-form-item label="" prop="series" class="w50%">
          <template #label>
            <HelpText
              label="车系"
              content="同一品牌下，共享平台、设计和技术的一类车型的统称。例如：丰田凯美瑞、本田CR-V、宝马3系。"
            />
          </template>
          <el-input v-model="formData.series" placeholder="请输入" maxlength="30" show-word-limit />
        </el-form-item>

        <el-form-item label="" prop="model" class="w50%">
          <template #label>
            <HelpText
              label="车型"
              content="车系中具体的一款配置或版本，区分动力、配置和价格。例如：凯美瑞 2.5L 豪华版、CR-V 1.5T 两驱舒适型。"
            />
          </template>
          <el-input v-model="formData.model" placeholder="请输入" maxlength="50" show-word-limit />
        </el-form-item>

        <el-form-item label="车身颜色" prop="color" class="w50%">
          <Dict v-model="formData.color" code="vehicle_color" />
        </el-form-item>
        <el-divider border-style="dotted" style="margin: 6px 0 24px"></el-divider>
        <!-- 3. 动力系统信息 -->
        <el-form-item label="燃料类型" prop="fuelType" class="w50%">
          <Dict v-model="formData.fuelType" code="vehicle_fuel_type" />
        </el-form-item>

        <el-form-item label="发动机型号" prop="engineModel" class="w50%">
          <el-input v-model="formData.engineModel" placeholder="请输入" />
        </el-form-item>

        <el-form-item label="发动机号" prop="engineNumber" class="w50%">
          <el-input v-model="formData.engineNumber" placeholder="请输入" />
        </el-form-item>

        <el-form-item label="排量" prop="displacement" class="w50%">
          <el-input-number
            v-model="formData.displacement"
            placeholder="请输入"
            :min="0"
            controls-position="right"
            align="left"
            class="!wfull"
          >
            <template #suffix>
              <span>L</span>
            </template>
          </el-input-number>
        </el-form-item>

        <el-form-item label="功率" prop="power" class="w50%">
          <el-input-number
            v-model="formData.power"
            :min="0"
            placeholder="功率"
            controls-position="right"
            align="left"
            class="!wfull"
          >
            <template #suffix>
              <span>kW</span>
            </template>
          </el-input-number>
        </el-form-item>

        <el-form-item label="变速箱类型" prop="gearboxType" class="w50%">
          <Dict v-model="formData.gearboxType" code="vehicle_gearbox_type" />
        </el-form-item>
        <el-divider border-style="dotted" style="margin: 6px 0 24px"></el-divider>
        <!-- 5. 使用参数 -->
        <el-form-item label="核定载客数" prop="seats" class="w50%">
          <el-input-number
            v-model="formData.seats"
            :min="0"
            placeholder="请输入"
            controls-position="right"
            align="left"
            class="!wfull"
          >
            <template #suffix>
              <span>人</span>
            </template>
          </el-input-number>
        </el-form-item>

        <el-form-item label="核定载质量" prop="tonnage" class="w50%">
          <el-input-number
            v-model="formData.tonnage"
            :min="0"
            placeholder="请输入"
            controls-position="right"
            align="left"
            class="!wfull"
          >
            <template #suffix>
              <span>吨</span>
            </template>
          </el-input-number>
        </el-form-item>
        <el-divider border-style="dotted" style="margin: 6px 0 24px"></el-divider>
        <!-- 4. 注册与购置信息（时间 + 价格） -->
        <el-form-item label="购置日期" prop="purchaseDate" class="w50%">
          <el-date-picker
            v-model="formData.purchaseDate"
            class="!wfull"
            type="date"
            placeholder="购置日期"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>

        <el-form-item label="购置价格" prop="purchasePrice" class="w50%">
          <el-input-number
            v-model="formData.purchasePrice"
            :min="0"
            placeholder="请输入"
            controls-position="right"
            align="left"
            class="!wfull"
          >
            <template #suffix>
              <span>元</span>
            </template>
          </el-input-number>
        </el-form-item>

        <el-form-item label="购自单位/个人" prop="purchaseFrom" class="w50%">
          <el-input v-model="formData.purchaseFrom" placeholder="请输入" />
        </el-form-item>

        <el-form-item label="注册日期" prop="registrationDate" class="w50%">
          <el-date-picker
            v-model="formData.registrationDate"
            class="!wfull"
            type="date"
            placeholder="注册日期"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>

        <el-form-item label="首次上牌日期" prop="firstRegistrationDate" class="w50%">
          <el-date-picker
            v-model="formData.firstRegistrationDate"
            class="!wfull"
            type="date"
            placeholder="首次上牌日期"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>

        <el-divider border-style="dotted" style="margin: 6px 0 24px"></el-divider>
        <!-- 6. 状态与管理 -->
        <el-form-item label="车辆状态" prop="status" class="w50%">
          <Dict v-model="formData.status" code="vehicle_status" />
        </el-form-item>

        <el-form-item label="所属部门" prop="ownerDeptId" class="w50%">
          <el-tree-select
            v-model="formData.ownerDeptId"
            placeholder="请选择"
            :data="deptOptions"
            filterable
            check-strictly
            :render-after-expand="false"
          />
        </el-form-item>

        <el-form-item label="当前驾驶人" prop="currentDriverId" class="w50%">
          <el-input v-model="formData.currentDriverId" placeholder="请输入" />
        </el-form-item>

        <!-- <el-divider border-style="dotted" style="margin: 6px 0 24px"></el-divider>

        <el-form-item label="创建时间" prop="createdAt" class="w50%">
          <el-date-picker
            v-model="formData.createdAt"
            type="datetime"
            placeholder="创建时间"
            value-format="YYYY-MM-DD HH:mm:ss"
            class="!wfull"
          />
        </el-form-item>

        <el-form-item label="更新时间" prop="updatedAt" class="w50%">
          <el-date-picker
            v-model="formData.updatedAt"
            type="datetime"
            placeholder="更新时间"
            value-format="YYYY-MM-DD HH:mm:ss"
            class="!wfull"
          />
        </el-form-item>

        <el-form-item label="扩展字段1" prop="extendedField1" class="w50%">
          <el-input v-model="formData.extendedField1" placeholder="请输入" />
        </el-form-item>

        <el-form-item label="扩展字段2" prop="extendedField2" class="w50%">
          <el-input v-model="formData.extendedField2" placeholder="请输入" />
        </el-form-item>

        <el-form-item label="扩展字段3" prop="extendedField3" class="w50%">
          <el-input v-model="formData.extendedField3" placeholder="请输入" />
        </el-form-item> -->
      </el-form>

      <el-form
        ref="dataFormRef"
        :model="formData"
        :rules="rules"
        :label-width="labelWidth"
        flex
        flex-wrap
      >
        <div class="h24px wfull"></div>
      </el-form>

      <template #footer>
        <div class="footer text-align-right" :style="{ paddingLeft: `${labelWidth}px` }">
          <el-button :loading="loading" type="info" text bg @click="handleCloseCurrentFormPage()">
            关闭
          </el-button>
          <el-button :loading="loading" type="primary" @click="handleSubmit()">保存</el-button>
        </div>
      </template>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import VehicleInfoAPI, { VehicleInfoForm } from "@/apijson/vehicle/vehicle-info-apijson";
import HelpText from "@/components/Form/HelpText.vue";
import DeptAPI from "@/api/system/dept-api";
import { closeCurrentFormPage } from "@/utils/page";
import { useTagsViewStore } from "@/store";
import EmptyImg from "@/assets/icons/empty02.svg";

defineOptions({
  name: "VehicleInfoEdit",
});

const dataFormRef = ref();
const loading = ref(false);
const submitLoading = ref(false);
// 车辆基本信息表单数据
const formData = ref<VehicleInfoForm>({});
const labelWidth = ref(150);

// 车辆基本信息表单校验规则
const rules = reactive({
  vehicleId: [{ required: true, message: "请输入", trigger: "blur" }],
  licensePlate: [{ required: true, message: "请输入", trigger: "blur" }],
  vin: [{ required: true, message: "请输入", trigger: "blur" }],
  brand: [{ required: true, message: "请输入", trigger: "blur" }],
  model: [{ required: true, message: "请输入", trigger: "blur" }],
  seats: [{ required: true, message: "请输入", trigger: "blur" }],
  purchaseDate: [{ required: true, message: "请输入", trigger: "blur" }],
  purchasePrice: [{ required: true, message: "请输入", trigger: "blur" }],
  fuelType: [{ required: true, message: "请输入", trigger: "blur" }],
  status: [{ required: true, message: "请输入", trigger: "blur" }],
});

const tagsViewStore = useTagsViewStore();
/** 提交车辆基本信息表单 */
function handleSubmit() {
  dataFormRef.value.validate((valid: any) => {
    if (valid) {
      submitLoading.value = true;
      const id = formData.value.id as number;
      if (id) {
        VehicleInfoAPI.update(id.toString(), formData.value)
          .then(() => {
            ElMessage.success("修改成功");
            tagsViewStore.closeCurrentView();
          })
          .finally(() => (submitLoading.value = false));
      }
    }
  });
}

/**
 * 关闭当前表单页面
 */
function handleCloseCurrentFormPage() {
  closeCurrentFormPage();
}
/**
 * 关闭当前空表单页面
 */
function handleCloseCurrentEmptyFormPage() {
  tagsViewStore.closeCurrentView();
}

// ---------------------------------------------------------------------
// 部门下拉数据源
const deptOptions = ref<OptionType[]>();

/** 初始化部门模块 */
async function initDeptModule() {
  try {
    // 加载部门下拉数据源
    deptOptions.value = await DeptAPI.getOptions();
  } catch (error: any) {
    ElMessage.error(error.message);
  }
}
/** 打开车辆基本信息弹窗 */
function handleGetFormData(id: number) {
  loading.value = true;
  VehicleInfoAPI.getFormData(id)
    .then((data) => {
      if (data.list.length > 0) {
        data.list[0].purchasePrice = Number(data.list[0].purchasePrice);
        data.list[0].seats = Number(data.list[0].seats);
        data.list[0].displacement = Number(data.list[0].displacement);
        formData.value = data.list[0];
      }
    })
    .finally(() => (loading.value = false));
}
const route = useRoute();
function init() {
  const id = route.params.id;
  if (id !== undefined && id !== null) {
    handleGetFormData(Number(id));
  } else {
    closeCurrentFormPage();
  }
}
init();
// ---------------------------------------------------------------------
function handleBeforeunload(event: BeforeUnloadEvent) {
  // 显示确认对话框
  event.preventDefault();
  event.returnValue = "";
}
onMounted(() => {
  window.addEventListener("beforeunload", handleBeforeunload);

  initDeptModule();
});
onUnmounted(() => {
  window.removeEventListener("beforeunload", handleBeforeunload);
});
</script>

<style lang="scss" scoped></style>
