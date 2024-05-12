<template>
  <el-dialog
    v-model="visibleState"
    :title="title"
    width="800px"
    @close="handleDialogClose"
  >
    <el-form ref="formRef" :model="model" :rules="rules" label-width="80px">
      <el-form-item label="缴费日期" prop="feePaymentDate">
        <el-date-picker
          v-model="model.feePaymentDate"
          type="date"
          placeholder="选择日期"
          :default-value="new Date()"
          value-format="YYYY-MM-DD"
        />
      </el-form-item>
      <el-form-item label="金额" prop="feeAmount">
        <el-input v-model="model.feeAmount" placeholder="缴费金额" />
      </el-form-item>
      <el-form-item label="缴费类型" prop="feeType">
        <el-select
          v-model="model.feeType"
          filterable
          fit-input-width
          placeholder="请选择缴费类型"
        >
          <el-option
            v-for="item in FEE_TYPE"
            :key="item"
            :label="item"
            :value="item"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="备注" prop="remarks">
        <el-input v-model="model.remarks" placeholder="输入备注（短信）" />
      </el-form-item>
      <el-form-item label="案件ID" prop="caseId">
        <el-input
          v-model="model.caseId"
          :disabled="disableCaseInput"
          placeholder="输入案件ID后，会自动查询被告，律师助理，委案批次等信息"
          @input="handleCaseInput"
        >
          <template #prefix>
            <div
              class="el-form-item__info"
              v-show="
                model.caseId &&
                caseLoadingStatus === LoadingStatus.END &&
                !model.hasCaseDetail
              "
            >
              未查询到对应案件ID的信息，请重新输入；或者手动录入被告，律师助理，委案批次等信息
            </div>
          </template>
          <template #suffix>
            <el-icon :size="16" v-if="caseLoadingStatus === LoadingStatus.START"
              ><Loading
            /></el-icon>
          </template>
        </el-input>
      </el-form-item>
      <el-form-item label="被告" prop="defendantName">
        <el-input
          v-model="model.defendantName"
          :disabled="true"
          laceholder="被告"
        />
      </el-form-item>
      <el-form-item label="律师助理" prop="lawyer">
        <el-input v-model="model.lawyerName" :disabled="true" />
      </el-form-item>
      <el-form-item label="委案批次" prop="batchName">
        <el-input v-model="model.batchName" :disabled="true" />
      </el-form-item>
    </el-form>

    <!-- 弹窗底部操作按钮 -->
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="handleSubmit">确 定</el-button>
        <el-button @click="handleDialogClose">取 消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, watch, reactive, onMounted } from "vue";
import type { FormInstance } from "element-plus";
import { debounce } from "lodash-es";
import { getCaseInfo } from "@/api/case/main/index";
import { addFeePayment, updateFeePayment } from "@/api/fee/index";
import { FeePaymentForm } from "@/api/fee/types";
import { Loading } from "@element-plus/icons-vue";

interface FeeDialogProp {
  visible: boolean;
  title: string;
  record: FeePaymentForm | null;
  disableCaseInput?: boolean;
  handleSuccess?: (record: FeePaymentForm | null) => void;
  handleClose?: () => void;
}
enum LoadingStatus {
  DEFAULT = "",
  START = "start",
  END = "end",
}
const FEE_TYPE = ["受理费", "保全费", "公告费", "其他"];

const props = defineProps<FeeDialogProp>();
const formRef = ref<FormInstance>();
// 案件ID信息查询状态
const caseLoadingStatus = ref<LoadingStatus>(LoadingStatus.DEFAULT);

// 跟父组件的props.visible进行双向绑定
const emit = defineEmits(["update:visible"]);
let visibleState = computed({
  get: () => props.visible,
  set: (val) => {
    emit("update:visible", val);
  },
});

const initModel = {
  feePaymentDate: formatDate(),
  feeAmount: 0,
  feeType: "",
  remarks: "",
  caseId: "",
  defendantName: "",
  lawyerName: "",
  batchName: "",
};

// 监听props的变化
const model = reactive<FeePaymentForm>({ ...props.record });
if (!model.feePaymentDate) {
  model.feePaymentDate = formatDate();
}
watch(
  () => props.record,
  (newVal: FeePaymentForm | null) => {
    if (newVal) {
      model.id = newVal.id;
      model.feePaymentDate = newVal.feePaymentDate ?? formatDate();
      model.feeAmount = newVal.feeAmount;
      model.feeType = newVal.feeType;
      model.remarks = newVal.remarks;
      model.caseId = newVal.caseId;
      model.defendantName = newVal.defendantName;
      model.lawyerName = newVal.lawyerName;
      model.batchName = newVal.batchName;
    }
  }
);

// 校验规则
const rules = reactive({
  feePaymentDate: [
    {
      required: true,
      message: "请输入正确的日期",
      trigger: "blur",
    },
  ],
  feeAmount: [
    {
      required: true,
      // pattern: /\d+(\.\d+)?/,
      validator: (rule: any, value: number, callback: any) => {
        if (!value || value <= 0) {
          callback(new Error("数量必须大于0"));
        } else {
          callback();
        }
      },
      message: "请输入正确的金额",
      trigger: "blur",
    },
  ],
  feeType: [
    {
      required: true,
      message: "请选择缴费类型",
      trigger: "blur",
    },
  ],
});

function formatDate(date?: Date) {
  date = date || new Date();
  const year: number = date.getFullYear();
  const month: number = date.getMonth() + 1;
  const day: number = date.getDate();
  return `${year}-${month.toString().padStart(2, "0")}-${day
    .toString()
    .padStart(2, "0")}`;
}

// 案件ID输入，debounce 500ms后执行查询
const handleCaseInput = debounce((value: string | number) => {
  if (value) {
    caseLoadingStatus.value = LoadingStatus.START;
    getCaseInfo(String(value))
      .then(({ data }) => {
        if (data) {
          const detail = data;
          model.hasCaseDetail = true;
          model.lawyerName = detail.lawyer;
          model.defendantName = detail.borrowerName;
          model.batchName = detail.opsBatchName;
        } else {
          model.hasCaseDetail = false;
          model.lawyerName = "";
          model.defendantName = "";
          model.batchName = "";
        }
      })
      .finally(() => {
        caseLoadingStatus.value = LoadingStatus.END;
      });
  }
}, 500);

function handleDialogClose() {
  // 重置form
  formRef.value?.resetFields();
  model.feePaymentDate = initModel.feePaymentDate;
  model.feeAmount = initModel.feeAmount;
  model.feeType = initModel.feeType;
  model.remarks = initModel.remarks;
  // model.caseId = initModel.caseId;
  // model.defendantName = initModel.defendantName;
  // model.lawyerName = initModel.lawyerName;
  // model.batchName = initModel.batchName;
  // 关闭弹窗
  visibleState.value = false;
  // 通知父组件
  props.handleClose && props.handleClose();
}

function handleSubmit() {
  formRef.value?.validate((valid: any) => {
    if (valid && model) {
      let submitAction = model.id ? updateFeePayment : addFeePayment;
      submitAction(model as any as FeePaymentForm).then(() => {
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
