<template>
  <el-dialog
    v-model="visibleState"
    :title="title"
    width="1000px"
    @close="handleDialogClose"
    top="2vh"
  >
    <el-form ref="formRef" :model="model" :rules="rules" label-width="120px">
      <el-collapse v-model="collapseConfig">
        <el-collapse-item title="入职" name="ruzhi">
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="姓名" prop="userName">
                <el-input v-model="model.userName" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="身份证号" prop="idCard">
                <el-input
                  v-model="model.idCard"
                  @change="
                    () => {
                      sex();
                      age();
                    }
                  "
                  clearable
                />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="性别" prop="sex">
                <el-select v-model="model.sex" disabled>
                  <el-option
                    v-for="item in pageSelectOptions.sexOption"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="年龄" prop="age">
                <el-input v-model="model.age" disabled />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="手机号" prop="phone">
                <el-input v-model="model.phone" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="政治面貌" prop="politicalOutlook">
                <el-select v-model="model.politicalOutlook" clearable>
                  <el-option
                    v-for="item in pageSelectOptions.politicalOutlookOption"
                    :key="item"
                    :label="item"
                    :value="item"
                  />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="职位" prop="positionId">
                <el-select
                  v-model="model.positionId"
                  clearable
                  @change="(val)=>model.positionName=pageSelectOptions.positionNameOption.find((i: any) => i.id == val).name"
                >
                  <el-option
                    v-for="item in pageSelectOptions.positionNameOption"
                    :key="item.id"
                    :label="item.name"
                    :value="item.id"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="在职状态" prop="positionStatus">
                <el-select v-model="model.positionStatus" clearable>
                  <el-option
                    v-for="item in pageSelectOptions.positionStatusOption"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="入职日期" prop="entryTime">
                <el-date-picker
                  v-model="model.entryTime"
                  type="date"
                  format="YYYY-MM-DD"
                  value-format="YYYY-MM-DD"
                  @change="
                    () => {
                      surplusDay();
                      contractDate();
                    }
                  "
                />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="所属部门" prop="deptId">
                <el-tree-select
                  v-model="model.deptId"
                  :data="pageSelectOptions.deptOption"
                  filterable
                  check-strictly
                  :render-after-expand="false"
                />
              </el-form-item>
            </el-col>
          </el-row>
        </el-collapse-item>
        <el-collapse-item title="转正" name="zhuanzheng">
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="试用期限(月)" prop="probationaryTimeLimit">
                <el-input-number
                  v-model="model.probationaryTimeLimit"
                  clearable
                  placeholder="月份"
                  @change="surplusDay"
                />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="转正日期" prop="formalTime">
                <el-date-picker
                  v-model="model.formalTime"
                  type="date"
                  format="YYYY-MM-DD"
                  value-format="YYYY-MM-DD"
                />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="试用期剩余天数" prop="surplusDay">
                <el-input v-model="model.surplusDay" disabled />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20" v-hasPerm="['operate:employee:root']">
            <el-col :span="8">
              <el-form-item label="试用薪资(元)" prop="probationarySalary">
                <el-input-number
                  :controls="false"
                  v-model="model.probationarySalary"
                  clearable
                />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="转正薪资(元)" prop="formalSalary">
                <el-input-number
                  :controls="false"
                  v-model="model.formalSalary"
                  clearable
                />
              </el-form-item>
            </el-col>
          </el-row>
        </el-collapse-item>
        <el-collapse-item title="银行卡" name="yinhangka">
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="开户行" prop="bank">
                <el-input v-model="model.bank" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="银行卡号" prop="bankCard">
                <el-input v-model="model.bankCard" clearable />
              </el-form-item>
            </el-col>
          </el-row>
        </el-collapse-item>
        <el-collapse-item title="合同" name="hetong">
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="合同编号" prop="contractNumber">
                <el-input v-model="model.contractNumber" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="合同期限(月)" prop="contractTimeLimit">
                <el-input-number
                  v-model="model.contractTimeLimit"
                  clearable
                  placeholder="月份"
                  @change="contractDate"
                />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="合同到期日期" prop="contractDate">
                <el-date-picker
                  v-model="model.contractDate"
                  type="date"
                  format="YYYY-MM-DD"
                  value-format="YYYY-MM-DD"
                />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="合同是否到期" prop="contractExpire">
                <el-tag :type="contractExpire ? 'danger' : 'success'">{{
                  contractExpire ? "是" : "否"
                }}</el-tag>
              </el-form-item>
            </el-col>
          </el-row>
        </el-collapse-item>
        <el-collapse-item title="社保" name="shebao">
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="是否参保" prop="socialSecurityExpire">
                <el-switch
                  v-model="model.socialSecurityExpire"
                  inline-prompt
                  active-text="是"
                  :active-value="1"
                  inactive-text="否"
                  :inactive-value="0"
                />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="社保电脑号" prop="socialSecurityNumber">
                <el-input v-model="model.socialSecurityNumber" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="公司社保支出(元)" prop="socialSecurityOut">
                <el-input v-model="model.socialSecurityOut" clearable />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="社保状态" prop="socialSecurityStatus">
                <el-switch
                  v-model="model.socialSecurityStatus"
                  inline-prompt
                  active-text="正常"
                  :active-value="1"
                  inactive-text="停保"
                  :inactive-value="0"
                />
              </el-form-item>
            </el-col>
          </el-row>
        </el-collapse-item>
        <el-collapse-item title="离职" name="lizhi">
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="离职日期" prop="turnoverTime">
                <el-date-picker
                  v-model="model.turnoverTime"
                  type="date"
                  format="YYYY-MM-DD"
                  value-format="YYYY-MM-DD"
                />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="是否已交接" prop="turnoverStatus">
                <el-switch
                  v-model="model.turnoverStatus"
                  inline-prompt
                  active-text="是"
                  :active-value="1"
                  inactive-text="否"
                  :inactive-value="0"
                />
              </el-form-item>
            </el-col>
          </el-row>
        </el-collapse-item>
        <el-collapse-item title="执业证" name="zhiyezheng">
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="执业证号" prop="practiceNumber">
                <el-input v-model="model.practiceNumber" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="挂证日期" prop="practiceDate">
                <el-date-picker
                  v-model="model.practiceDate"
                  type="date"
                  format="YYYY-MM-DD"
                  value-format="YYYY-MM-DD"
                />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="挂证需求" prop="practiceExpire">
                <el-switch
                  v-model="model.practiceExpire"
                  inline-prompt
                  active-text="是"
                  :active-value="0"
                  inactive-text="否"
                  :inactive-value="1"
                />
              </el-form-item>
            </el-col>
          </el-row>
        </el-collapse-item>
        <el-collapse-item title="联系人&地址" name="lianxiren">
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="紧急联系人" prop="emergencyContact">
                <el-input v-model="model.emergencyContact" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item
                label="紧急联系人关系"
                prop="emergencyContactRelationship"
              >
                <el-input
                  v-model="model.emergencyContactRelationship"
                  clearable
                />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="紧急联系人电话" prop="emergencyContactPhone">
                <el-input v-model="model.emergencyContactPhone" clearable />
              </el-form-item>
            </el-col>
          </el-row>
          <el-form-item label="户籍地址" prop="householdAddress">
            <el-input v-model="model.householdAddress" clearable />
          </el-form-item>
          <el-form-item label="现居住地址" prop="presentAddress">
            <el-input v-model="model.presentAddress" clearable />
          </el-form-item>
        </el-collapse-item>
        <el-collapse-item title="人事" name="renshi">
          <el-form-item label="人事备注" prop="remark">
            <el-input
              type="textarea"
              v-model="model.remark"
              clearable
              maxlength="500"
            />
          </el-form-item>
        </el-collapse-item>
      </el-collapse>
    </el-form>
    <!-- 弹窗底部操作按钮 -->
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="handleSubmit()">确 定</el-button>
        <el-button @click="handleDialogClose">取 消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import { reactive, ref, watch } from "vue";
import type { FormInstance } from "element-plus";
import { formatDate, keyToValue } from "@/utils";
import { EmployeeVO } from "@/api/operate/employee/types";
import { doCreate, doEdit } from "@/api/operate/employee";
import { useUserStoreHook } from "@/store/modules/user";
import { hasPermission } from "@/common";

interface FeeDialogProp {
  visible: boolean;
  title: string;
  record: any;
  selectOptions: any;
  handleSuccess: (record: any) => void;
  handleClose: () => void;
}

const props = defineProps<FeeDialogProp>();
const formRef = ref<FormInstance>();
const pageSelectOptions = reactive<any>({
  sexOption: [],
  positionNameOption: [],
  positionStatusOption: [],
  politicalOutlookOption: [],
  deptOption: [],
  entryTime: "",
  formalTime: "",
  contractDate: "",
  turnoverTime: "",
  practiceDate: "",
});
const collapseConfig = ref<string[]>(["ruzhi", "zhuanzheng"]);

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
  userName: "",
  sex: 0,
  idCard: "",
  age: 0,
  phone: "",
  positionId: 0,
  positionName: "",
  positionStatus: 0,
  entryTime: "",
  formalTime: "",
  probationaryTimeLimit: 0,
  surplusDay: "",
  probationarySalary: 0,
  formalSalary: 0,
  bank: "",
  bankCard: "",
  contractNumber: "",
  contractTimeLimit: 24,
  contractDate: "",
  contractExpire: 0,
  socialSecurityExpire: 0,
  socialSecurityNumber: "",
  socialSecurityOut: 0,
  socialSecurityStatus: 0,
  turnoverTime: "",
  turnoverStatus: 0,
  practiceNumber: "",
  practiceDate: "",
  practiceExpire: 0,
  emergencyContact: "",
  emergencyContactRelationship: "",
  emergencyContactPhone: "",
  householdAddress: "",
  presentAddress: "",
  remark: "",
};
// 监听props的变化
const model = reactive<EmployeeVO>({ ...props.record });
watch(
  () => props.record,
  (newVal) => {
    Object.assign(model, newVal);
    model.contractTimeLimit = model.contractTimeLimit || 24;
    nextTick(() => {
      surplusDay();
    });
  }
);

// 年龄
const age = () => {
  if (!model.idCard) return "";
  const result = new Date().getFullYear() - Number(model.idCard.slice(6, 10));
  model.age = result;
  return result;
};
// 性别
const sex = () => {
  if (!model.idCard) return 0;
  const result = Number(model.idCard.slice(-2, -1)) % 2 == 0 ? 1 : 0;
  model.sex = result;
  return result;
};
// 试用期剩余天数
const surplusDay = () => {
  if (!model.entryTime || !model.probationaryTimeLimit) return "";
  let n: any = new Date();
  let d = new Date(model.entryTime);
  let formalTime = d.setMonth(d.getMonth() + model.probationaryTimeLimit);
  model.formalTime = formatDate(formalTime);
  let dd: any = new Date(model.formalTime);
  let result = Math.ceil((dd - n) / 1000 / 3600 / 24);
  model.surplusDay = result > 0 ? result : 0;
};
// 合同到期日期
const contractDate = () => {
  if (!model.entryTime || !model.contractTimeLimit) return "";
  let d = new Date(model.entryTime);
  let formalTime = d.setMonth(d.getMonth() + model.contractTimeLimit);
  model.contractDate = formatDate(formalTime);
};
// 合同是否到期
const contractExpire = computed(() => {
  if (!model.contractDate) return false;
  const n = new Date();
  let d = new Date(model.contractDate);
  return n >= d;
});

const { roles } = useUserStoreHook().user;
// 校验规则
const rules = reactive({
  userName: [{ required: true, message: "姓名必填", trigger: "blur" }],
  sex: [{ required: true, message: "性别必填", trigger: "blur" }],
  deptId: [{ required: true, message: "部门必填", trigger: "blur" }],
  idCard: [
    {
      required: true,
      message: "请输入正确的身份证号码",
      trigger: "blur",
      validator: (rule: any, value: any, callback: any) => {
        let _IDRe18 =
          /^([1-6][1-9]|50)\d{4}(18|19|20)\d{2}((0[1-9])|10|11|12)(([0-2][1-9])|10|20|30|31)\d{3}[0-9Xx]$/;
        let _IDre15 =
          /^([1-6][1-9]|50)\d{4}\d{2}((0[1-9])|10|11|12)(([0-2][1-9])|10|20|30|31)\d{3}$/;
        if (_IDRe18.test(value) || _IDre15.test(value)) {
          callback();
        } else {
          callback(new Error());
        }
      },
    },
  ],
  phone: [
    {
      required: true,
      pattern: /^1[3|4|5|6|7|8|9][0-9]\d{8}$/,
      message: "请输入正确的手机号码",
      trigger: "blur",
    },
  ],
  emergencyContactPhone: [
    {
      pattern: /^1[3|4|5|6|7|8|9][0-9]\d{8}$/,
      message: "请输入正确的手机号码",
      trigger: "blur",
    },
  ],
  positionId: [{ required: true, message: "职位必填", trigger: "blur" }],
  positionStatus: [
    { required: true, message: "在职状态必填", trigger: "blur" },
  ],
  turnoverTime: [
    {
      required: true,
      message: "离职日期必填",
      trigger: "blur",
      validator: (rule: any, value: number, callback: any) => {
        if (model.positionStatus == 1 && !value) return callback(new Error());
        return callback();
      },
    },
  ],
  entryTime: [{ required: true, message: "入职日期必填", trigger: "blur" }],
  formalTime: [{ required: true, message: "转正日期必填", trigger: "blur" }],
  probationaryTimeLimit: [
    {
      required: true,
      message: "试用期限必填",
      trigger: "change",
      validator: (rule: any, value: number, callback: any) => {
        if (!hasPermission(roles)) {
          callback();
        } else if (
          hasPermission(roles) &&
          (value === null || value === undefined || value < 0)
        ) {
          callback(new Error());
        } else {
          callback();
        }
      },
    },
  ],
  probationarySalary: [
    {
      required: true,
      message: "试用薪资必填",
      trigger: "blur",
      validator: (rule: any, value: number, callback: any) => {
        if (!hasPermission(roles)) {
          callback();
        } else if (
          hasPermission(roles) &&
          (value === null || value === undefined || value <= 0)
        ) {
          callback(new Error());
        } else {
          callback();
        }
      },
    },
  ],
  formalSalary: [
    {
      required: true,
      message: "转正薪资必填",
      trigger: "blur",
      validator: (rule: any, value: number, callback: any) => {
        if (!hasPermission(roles)) {
          callback();
        } else if (
          hasPermission(roles) &&
          (value === null || value === undefined || value <= 0)
        ) {
          callback(new Error());
        } else {
          callback();
        }
      },
    },
  ],
});

function handleDialogClose() {
  // 重置form
  formRef.value?.resetFields();
  Object.assign(model, initModel);
  // 关闭弹窗
  visibleState.value = false;
  collapseConfig.value = ["ruzhi", "zhuanzheng"];
}

function handleSubmit() {
  formRef.value?.validate((valid: any) => {
    if (valid && model) {
      model.contractExpire = contractExpire.value ? 1 : 0;
      let submitAction = model.id ? doEdit : doCreate;
      submitAction(model as any as EmployeeVO).then(() => {
        ElMessage.success("操作成功");
        // 关闭弹窗
        handleDialogClose();
        // 通知父组件
        props.handleSuccess && props.handleSuccess(model);
      });
    }
  });
}
</script>
