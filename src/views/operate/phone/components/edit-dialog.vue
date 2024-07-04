<template>
  <el-dialog
    v-model="visibleState"
    :title="title"
    width="800px"
    @close="handleDialogClose"
  >
    <el-form ref="formRef" :model="model" :rules="rules" label-width="110px">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="持卡人" prop="phonePerson">
            <el-input v-model="model.phonePerson" clearable />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="手机号" prop="phone">
            <el-input v-model="model.phone" clearable />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="主卡/副卡" prop="cardType">
            <el-select v-model="model.cardType" clearable>
              <el-option
                v-for="item in pageSelectOptions.cardTypeOption"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item
            label="主卡手机号"
            prop="parentPhone"
            v-show="model.cardType == 1"
          >
            <el-input v-model="model.parentPhone" clearable />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="运营商" prop="cardOperator">
            <el-select v-model="model.cardOperator" clearable>
              <el-option
                v-for="item in pageSelectOptions.cardOperatorOption"
                :key="item"
                :label="item"
                :value="item"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="用途" prop="phoneUses">
            <el-select
              v-model="model.phoneUses"
              allow-create
              default-first-option
              filterable
              multiple
              clearable
            >
              <el-option
                v-for="item in pageSelectOptions.phoneUsesOption"
                :key="item.id"
                :label="item.name"
                :value="item.name"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="手机型号" prop="phoneModel">
            <el-select
              v-model="model.phoneModel"
              allow-create
              default-first-option
              filterable
              clearable
            >
              <el-option
                v-for="item in pageSelectOptions.phoneModelOption"
                :key="item.name"
                :label="item.name"
                :value="item.name"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="手机存放点" prop="storagePoint">
            <el-input v-model="model.storagePoint" clearable />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="原告" prop="plaintiffId">
            <el-select
              v-model="model.plaintiffId"
              clearable
              filterable
              @change="(value)=>{model.plaintiffName = pageSelectOptions.plaintiffNameOption.find((item:any)=>item.id === value).name}"
            >
              <el-option
                v-for="item in pageSelectOptions.plaintiffNameOption"
                :key="item.id"
                :label="item.name"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="批次" prop="batchId">
            <el-select
              v-model="model.batchId"
              clearable
              filterable
              @change="(value)=>{model.batchOpsName = pageSelectOptions.batchNameOption.find((item:any)=>item.id === value).name}"
            >
              <el-option
                v-for="item in pageSelectOptions.batchNameOption"
                :key="item.id"
                :label="item.name"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="绑定立案人" prop="lawyerId">
            <el-select
              v-model="model.lawyerId"
              clearable
              filterable
              @change="(value)=>{model.lawyerName = pageSelectOptions.lawyerNameOption.find((item:any)=>item.id === value).name}"
            >
              <el-option
                v-for="item in pageSelectOptions.lawyerNameOption"
                :key="item.id"
                :label="item.name"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="微信账号/密码" prop="wxData">
            <el-input v-model="model.wxData" clearable />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="巡检时间" prop="checkDate">
            <el-date-picker
              v-model="model.checkDate"
              type="date"
              placeholder="请选择巡检时间"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="余额" prop="balance">
            <el-input-number v-model="model.balance" @change="changeBalance" />
            <span style="color: red">修改余额会延长巡检时间一个月</span>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="状态" prop="status">
            <el-select v-model="model.status" clearable>
              <el-option
                v-for="item in pageSelectOptions.statusOption"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="月租说明" prop="description">
        <el-input v-model="model.description" rows="2" type="textarea" />
      </el-form-item>
    </el-form>
    <!-- 弹窗底部操作按钮 -->
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="handleSubmit()">确 定</el-button>
        <el-button @click="visibleState = false">取 消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import { reactive, ref, watch } from "vue";
import type { FormInstance } from "element-plus";
import { formatDate, keyToValue } from "@/utils";
import { PhoneForm } from "@/api/operate/phone/types";
import { doCreate, doEdit } from "@/api/operate/phone";

interface FeeDialogProp {
  visible: boolean;
  title: string;
  record: any;
  selectOptions: any;
  disableCaseInput?: boolean;
  handleSuccess: (record: any) => void;
  handleClose: () => void;
}

enum LoadingStatus {
  DEFAULT = "",
  START = "start",
  END = "end",
}

const props = defineProps<FeeDialogProp>();
const formRef = ref<FormInstance>();
// 案件ID信息查询状态
const caseLoadingStatus = ref<LoadingStatus>(LoadingStatus.DEFAULT);

const changeBalanceBool = ref(false);
const changeBalance = () => {
  if (!caseLoadingStatus.value) {
    changeBalanceBool.value = true;
    let d = new Date();
    model.checkDate = formatDate(d.setMonth(d.getMonth() + 1));
  }
};
const pageSelectOptions = reactive<any>({
  phoneUsesOption: [],
  phoneModelOption: [],
  cardOperatorOption: [],
  cardTypeOption: [],
  plaintiffNameOption: [],
  batchNameOption: [],
  lawyerNameOption: [],
  statusOption: [],
});

watch(
  () => props.selectOptions,
  (newVal: any) => {
    keyToValue(pageSelectOptions, newVal);
    // console.log(pageSelectOptions)
  },
  { deep: true }
);

// 跟父组件的props.visible进行双向绑定
const emit = defineEmits(["update:visible"]);
let visibleState = computed({
  get: () => props.visible,
  set: (val) => {
    emit("update:visible", val);
  },
});

const initModel = {
  id: 0,
  phonePerson: "",
  phone: "",
  cardOperator: "",
  cardType: 0,
  status: 0,
  phoneModel: "",
  phoneUses: [],
  plaintiffId: undefined,
  batchId: undefined,
  lawyerId: undefined,
  balance: 0,
  checkDate: "",
  storagePoint: "",
  wxData: "",
  description: "",
};
// 监听props的变化
const model = reactive<PhoneForm>({ ...props.record });
watch(
  () => props.record,
  (newVal) => Object.assign(model, newVal)
);

// 校验规则
const rules = reactive({
  phonePerson: [{ required: true, message: "持卡人必填", trigger: "blur" }],
  phone: [
    {
      required: true,
      message: "请输入正确的手机号码",
      trigger: "blur",
      pattern: /^1[3|4|5|6|7|8|9][0-9]\d{8}$/,
    },
  ],
  parentPhone: [
    {
      required: true,
      message: "请输入正确的主卡手机号",
      trigger: "blur",
      pattern: /^1[3|4|5|6|7|8|9][0-9]\d{8}$/,
      validator: (rule: any, value: string, callback: any) => {
        if (model.cardType == 1 && (!value || !rule.pattern.test(value))) {
          callback(new Error());
        } else {
          callback();
        }
      },
    },
  ],
  cardType: [{ required: true, message: "主卡/副卡必填", trigger: "blur" }],
  checkDate: [{ required: true, message: "巡检时间必填", trigger: "blur" }],
  cardOperator: [{ required: true, message: "运营商必填", trigger: "blur" }],
  status: [{ required: true, message: "状态必填", trigger: "blur" }],
  balance: [
    {
      required: true,
      validator: (rule: any, value: number, callback: any) => {
        if (value == undefined || value < 0) {
          callback(new Error("数量必须大于等于0"));
        } else {
          callback();
        }
      },
      message: "请输入正确的余额",
      trigger: "blur",
    },
  ],
});

function handleDialogClose() {
  // 重置form
  changeBalanceBool.value = false;
  formRef.value?.resetFields();
  Object.assign(model, initModel);
}

function handleSubmit() {
  formRef.value?.validate((valid: any) => {
    if (valid && model) {
      let submitAction = model.id ? doEdit : doCreate;
      submitAction(model as any as PhoneForm).then(() => {
        ElMessage.success("操作成功");
        // 关闭弹窗
        visibleState.value = false;
        // 通知父组件
        props.handleSuccess && props.handleSuccess(model);
      });
    }
  });
}
</script>
