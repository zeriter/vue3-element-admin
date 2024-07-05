<template>
  <el-dialog
    v-model="visibleState"
    :title="title"
    width="800px"
    @close="handleDialogClose($parent)"
  >
    <el-form
      ref="formRef"
      :model="model"
      :rules="rules"
      label-width="110px"
      :disabled="!!model.firstLevelNumStr"
    >
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="类型" prop="letterNumberType">
            <el-select
              v-model="model.letterNumberType"
              clearable
              @change="
                (val) => {
                  if (val === 3) {
                    model.defendant = null;
                  } else if (val == 1) {
                    model.caseId = null;
                  }
                }
              "
            >
              <el-option
                v-for="item in pageSelectOptions.letterNumberTypeOption"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="所函编号" prop="firstLevelNumStr">
            <el-text tag="b" v-if="model.letterNumberType != 3">{{
              model.firstLevelNumStr
            }}</el-text>
            <el-text tag="b" v-else-if="model.letterNumberType == 3">{{
              model.secondLevelNumStr
            }}</el-text>
          </el-form-item>
        </el-col>
      </el-row>
      <div v-show="model.letterNumberType">
        <div v-if="model.letterNumberType == 1">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="原告/委托人" prop="plaintiff">
                <el-select
                  v-model="model.plaintiff"
                  default-first-option
                  allow-create
                  clearable
                  filterable
                  @change="(value)=>{model.plaintiffId = pageSelectOptions.plaintiffOption.find((item:any)=>item.name === value)?.id}"
                >
                  <el-option
                    v-for="item in pageSelectOptions.plaintiffOption"
                    :key="item.name"
                    :label="item.name"
                    :value="item.name"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="申请人" prop="applicant">
                <el-select
                  v-model.trim="model.applicant"
                  default-first-option
                  allow-create
                  clearable
                  filterable
                >
                  <el-option
                    v-for="item in pageSelectOptions.applicantOption"
                    :key="item.name"
                    :label="item.name"
                    :value="item.name"
                  />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="被告" prop="defendant">
                <el-input v-model="model.defendant" clearable />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="盖章合同" prop="contractUrl">
                <myUpload
                  v-model:file-list="model.contract"
                  :data="{ fileType: 3 }"
                  v-model:contractUrl="model.contractUrl"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="盖章所函" prop="letterUrl">
                <myUpload
                  v-model:file-list="model.letter"
                  :data="{ fileType: 4 }"
                  v-model:contractUrl="model.letterUrl"
                />
              </el-form-item>
            </el-col>
          </el-row>
          <el-form-item label="操作">
            <el-button type="success" @click="createHanNumberFun"
              >生成函号</el-button
            >
            <span style="margin-left: 10px"
              >点击后自动分配函号，取消会自动回收函号</span
            >
          </el-form-item>
        </div>
        <div v-else-if="model.letterNumberType == 2">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="批次" prop="batchId">
                <el-select
                  v-model="model.batchId"
                  clearable
                  filterable
                  @change="(value)=>{model.batchName = pageSelectOptions.batchNameOption.find((item:any)=>item.id === value).name}"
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
            <el-col :span="12">
              <el-form-item label="原告/委托人" prop="plaintiff">
                <el-select
                  v-model="model.plaintiff"
                  clearable
                  filterable
                  @change="(value)=>{model.plaintiffId = pageSelectOptions.plaintiffOption2.find((item:any)=>item.name === value)?.id}"
                >
                  <el-option
                    v-for="item in pageSelectOptions.plaintiffOption2"
                    :key="item.name"
                    :label="item.name"
                    :value="item.name"
                  />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="申请人" prop="applicant">
                <el-select
                  v-model.trim="model.applicant"
                  default-first-option
                  allow-create
                  clearable
                  filterable
                >
                  <el-option
                    v-for="item in pageSelectOptions.applicantOption"
                    :key="item.name"
                    :label="item.name"
                    :value="item.name"
                  />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="盖章委托合同" prop="contractUrl">
                <myUpload
                  v-model:file-list="model.contract"
                  :data="{ fileType: 3 }"
                  v-model:contractUrl="model.contractUrl"
                />
              </el-form-item>
            </el-col>
          </el-row>
          <el-form-item label="操作">
            <el-button type="success" @click="createHanNumberFun"
              >生成函号</el-button
            >
            <span style="margin-left: 10px"
              >点击后自动分配函号，取消会自动回收函号</span
            >
          </el-form-item>
        </div>
        <div v-else-if="model.letterNumberType == 3">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="案件Id" prop="caseId">
                <el-input
                  v-model="model.caseId"
                  placeholder="请输入关联的案件ID"
                  type="number"
                  @input="handleCaseInput"
                >
                  <template #prefix>
                    <div
                      v-show="
                        model.caseId &&
                        caseLoadingStatus === LoadingStatus.END &&
                        !model.hasCaseDetail
                      "
                      class="el-form-item__info"
                    >
                      未查询到对应案件ID的信息，请手动输入后续表单信息
                    </div>
                  </template>
                  <template #suffix>
                    <el-icon
                      v-if="caseLoadingStatus === LoadingStatus.START"
                      :size="16"
                    >
                      <Loading />
                    </el-icon>
                  </template>
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="被告" prop="defendant">
                <el-text>{{ model.defendant }}</el-text>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="原告/委托人" prop="plaintiff">
                <el-select
                  v-model="model.plaintiff"
                  disabled
                  @change="(value)=>{model.plaintiffId = pageSelectOptions.plaintiffOption2.find((item:any)=>item.name === value)?.id}"
                >
                  <el-option
                    v-for="item in pageSelectOptions.plaintiffOption2"
                    :key="item.name"
                    :label="item.name"
                    :value="item.name"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="申请人" prop="applicant">
                <el-select
                  v-model.trim="model.applicant"
                  default-first-option
                  allow-create
                  clearable
                  filterable
                >
                  <el-option
                    v-for="item in pageSelectOptions.applicantOption"
                    :key="item.name"
                    :label="item.name"
                    :value="item.name"
                  />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="盖章所函" prop="letterUrl">
                <myUpload
                  v-model:file-list="model.letter"
                  :data="{ fileType: 4 }"
                  v-model:contractUrl="model.letterUrl"
                />
              </el-form-item>
            </el-col>
          </el-row>
          <el-form-item label="操作" prop="opiton">
            <el-button type="success" @click="createHanNumberFun"
              >关联案件</el-button
            >
            <span style="margin-left: 10px"
              >点击后自动分配函号，取消会自动回收函号</span
            >
          </el-form-item>
        </div>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="model.remark" type="textarea" clearable />
        </el-form-item>
      </div>
    </el-form>
    <!-- 弹窗底部操作按钮 -->
    <template #footer>
      <el-button
        type="primary"
        v-loading="submitLoading"
        @click="handleSubmit($parent)"
        :disabled="!submitAble"
        >确 定
      </el-button>
      <el-button @click="visibleState = false">取 消</el-button>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import { reactive, ref, watch } from "vue";
import type { FormInstance } from "element-plus";
import { LetterForm, LetterVO } from "@/api/operate/letter/types";
import { keyToValue } from "@/utils";
import { Loading } from "@element-plus/icons-vue";
import {
  changeLoseStatus,
  createHanNumber,
  doSave,
} from "@/api/operate/letter";
import myUpload from "./upload.vue";
import { getCaseInfo } from "@/api/case/main";
import { debounce } from "lodash-es";

interface editDialogProp {
  visible: boolean;
  title: string;
  record: LetterVO | null;
  selectOptions: any;
  disableCaseInput?: boolean;
  handleSuccess?: () => void;
  handleClose?: () => void;
}

const props = defineProps<editDialogProp>();
const formRef = ref<FormInstance>();
// 案件ID信息查询状态
const submitLoading = ref(false);
const pageSelectOptions = reactive<any>({
  letterNumberTypeOption: [],
  plaintiffOption: [],
  plaintiffOption2: [],
  batchNameOption: [],
  applicantOption: [],
});

watch(
  () => props.selectOptions,
  (newVal: any) => {
    keyToValue(pageSelectOptions, newVal);
  },
  { deep: true, immediate: true }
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
  letterNumberType: "",
  plaintiffId: "",
  plaintiff: "",
  batchId: "",
  batchName: "",
  defendant: "",
  caseId: "",
  numStatus: "",
  firstLevelNumStr: "",
  secondLevelNumStr: "",
  applicant: "",
  contractUrl: "",
  letterUrl: "",
  remark: "",
};
// 监听props的变化
const model = reactive<any>({ ...props.record });
watch(
  () => props.record,
  (newVal: LetterForm | null) => {
    if (newVal) {
      Object.assign(model, newVal);
    }
  }
);

// 校验规则
const rules = reactive({
  letterNumberType: [{ required: true, message: "类型必填", trigger: "blur" }],
  letterNumber: [
    { required: true, message: "所函编号需要生成", trigger: "blur" },
  ],
  // plaintiffId: [
  //   { required: true, message: "原告/委托人必填", trigger: "blur" },
  // ],
  plaintiff: [{ required: true, message: "原告/委托人必填", trigger: "blur" }],
  applicant: [{ required: true, message: "申请人必填", trigger: "blur" }],
  defendant: [{ required: true, message: "被告必填", trigger: "blur" }],
  batchId: [{ required: true, message: "批次必填", trigger: "blur" }],
  caseId: [{ required: true, message: "案件ID必填", trigger: "blur" }],
  contractUrl: [{ required: true, message: "合同必须上传", trigger: "blur" }],
});

const submitAble = ref(false);
const createHanNumberFun = () => {
  createHanNumber(model).then((res) => {
    Object.assign(model, res.data);
    submitAble.value = true;
  });
};

enum LoadingStatus {
  DEFAULT = "",
  START = "start",
  END = "end",
}
const caseLoadingStatus = ref<LoadingStatus>(LoadingStatus.DEFAULT);
// 案件ID输入，debounce 500ms后执行查询
const handleCaseInput = debounce((value: string | number) => {
  if (value) {
    caseLoadingStatus.value = LoadingStatus.START;
    getCaseInfo(String(value))
      .then(({ data }) => {
        if (data) {
          const detail = data;
          model.hasCaseDetail = true;
          model.plaintiffId = parseInt(detail.spvId);
          model.plaintiff = detail.spvName;
          model.defendant = detail.borrowerName;
        } else {
          model.hasCaseDetail = false;
          model.plaintiffId = "";
          model.plaintiff = "";
          model.defendant = "";
        }
      })
      .finally(() => {
        caseLoadingStatus.value = LoadingStatus.END;
      });
  } else {
    model.plaintiffId = "";
    model.plaintiff = "";
    model.defendant = "";
  }
}, 500);

function handleDialogClose($parent: any) {
  if (model.id && !model.save) {
    changeLoseStatus({ id: model.id }).then(() => {
      ElMessage.success("已设置失效成功");
      $parent.state.handleQuery($parent.state.nowFirstLevelNum);
    });
  }
  submitAble.value = true;
  // 重置form
  formRef.value?.resetFields();
  Object.assign(model, initModel);
}

function handleSubmit($parent: any) {
  formRef.value?.validate((valid: any) => {
    if (valid && model) {
      doSave(model).then(({ data }) => {
        model.save = true;
        if (model.letterNumberType == 2) {
          ElNotification({
            title: "新增自用(批量)函号成功",
            dangerouslyUseHTMLString: true,
            message: `一级函号:
            <span style='color:#409EFF;'>${model.firstLevelNumStr}</span>
            <br>
            预计生成 <span style='color:red;'>${data}</span> 条二级函号数据`,
            duration: 5000,
            type: "success",
          });
        } else {
          ElMessage.success("新增函号成功");
        }

        visibleState.value = false;
        props.handleSuccess?.() ||
          $parent.state.handleQuery($parent.state.nowFirstLevelNum);
      });
    }
  });
}

function F5fun() {
  if (model.id && !model.save) changeLoseStatus({ id: model.id });
}

onMounted(() => {
  window.addEventListener("beforeunload", F5fun);
});

onUnmounted(() => {
  window.removeEventListener("beforeunload", F5fun);
});
</script>
