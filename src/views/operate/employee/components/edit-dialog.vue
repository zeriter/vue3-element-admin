<template>
  <el-dialog
    v-model="visibleState"
    :title="title"
    width="1000px"
    @close="handleDialogClose"
    top="2vh"
  >
    <el-form ref="formRef" :model="model" :rules="rules" label-width="110px">
      <el-collapse v-model="collapseConfig">
        <el-collapse-item title="入职" name="ruzhi">
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="姓名" prop="userName">
                <el-input v-model="model.userName" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="性别" prop="sex">
                <el-select v-model="model.sex">
                  <el-option
                    v-for="item in pageSelectOptions.sexOption"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="身份证号" prop="idCard">
                <el-input v-model="model.idCard" clearable />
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
              <el-form-item label="职位" prop="positionName">
                <el-select v-model="model.positionName" clearable>
                  <el-option
                    v-for="item in pageSelectOptions.positionNameOption"
                    :key="item.id"
                    :label="item.name"
                    :value="item.id"
                  />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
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
                />
              </el-form-item>
            </el-col>
          </el-row>
        </el-collapse-item>
        <el-collapse-item title="转正" name="zhuanzheng">
          <el-row :gutter="20">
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
              <el-form-item
                label="试用期限"
                prop="probationaryTimeLimit"
                v-hasRole="['HR']"
              >
                <el-input-number
                  v-model="model.probationaryTimeLimit"
                  clearable
                  placeholder="月份"
                />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item
                label="试用期剩余天数"
                prop="shiyongLastDate"
                v-hasRole="['HR']"
              >
                <el-input v-model="model.shiyongLastDate" disabled />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item
                label="试用薪资"
                prop="probationarySalary"
                v-hasRole="['ROOT']"
              >
                <el-input-number
                  :controls="false"
                  v-model="model.probationarySalary"
                  clearable
                />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item
                label="转正薪资"
                prop="formalSalary"
                v-hasRole="['ROOT']"
              >
                <el-input-number
                  :controls="false"
                  v-model="model.formalSalary"
                  clearable
                />
              </el-form-item>
            </el-col>
          </el-row>
        </el-collapse-item>
        <el-collapse-item title="银行卡" name="yinhangka" v-hasRole="['HR']">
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
        <el-collapse-item title="合同" name="hetong" v-hasRole="['HR']">
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="合同编号" prop="contractNumber">
                <el-input v-model="model.contractNumber" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="合同期限" prop="contractTimeLimit">
                <el-input v-model="model.contractTimeLimit" clearable />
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
                <el-switch
                  v-model="model.contractExpire"
                  inline-prompt
                  active-text="是"
                  :active-value="1"
                  inactive-text="否"
                  :inactive-value="0"
                  disabled
                  style="

                    --el-switch-on-color: #ff4949;
                    --el-switch-off-color: #13ce66;
                  "
                />
              </el-form-item>
            </el-col>
          </el-row>
        </el-collapse-item>
        <el-collapse-item title="社保" name="shebao" v-hasRole="['HR']">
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
              <el-form-item label="公司社保支出" prop="socialSecurityOut">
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
        <el-collapse-item title="执业证" name="zhiyezheng" v-hasRole="['HR']">
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="职业证号" prop="practiceNumber">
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
          <el-form-item label="户籍地址" prop="householdpresentAddress">
            <el-input v-model="model.householdpresentAddress" clearable />
          </el-form-item>
          <el-form-item label="现居住地址" prop="presentAddress">
            <el-input v-model="model.presentAddress" clearable />
          </el-form-item>
        </el-collapse-item>
        <el-collapse-item
          title="案管"
          name="anguan"
          v-hasRole="['CASE_SYSTEM_ADMIN']"
        >
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="案管标签" prop="caseManageLabels">
                <el-select
                  v-model="model.caseManageLabels"
                  filterable
                  clearable
                  multiple
                  allow-create
                >
                  <el-option
                    v-for="item in pageSelectOptions.caseManageLabelsOption"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-form-item label="案管备注" prop="cmRemark">
            <el-input
              type="textarea"
              v-model="model.cmRemark"
              clearable
              maxlength="500"
            />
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
        <el-collapse-item title="附件" name="fujian">
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="简历" prop="jianliUpload">
                <el-upload
                  v-model:file-list="model.jianliFile"
                  :action="uploadPath"
                  :limit="1"
                  :before-upload="(rawFile) => fileUpLoad.beforeUpload(rawFile)"
                  :on-error="fileUpLoad.onFileUploadError"
                  :on-remove="(file) => fileUpLoad.onFileRemove(file)"
                  :on-success="
                    (response, uploadFile, fileList) =>
                      fileUpLoad.onFileUploadSuccess(
                        response,
                        uploadFile,
                        fileList
                      )
                  "
                  accept="application/pdf, image/*, .doc, .docx, .xls, .xlsx"
                >
                  <el-button type="primary"> 上传附件 </el-button>
                  <template #file="{ file }">
                    <div style="display: flex; align-items: center">
                      <a
                        class="a-ellipsis"
                        style="max-width: 160px"
                        :href="file.url"
                        target="_blank"
                      >
                        {{ file.name }}
                      </a>
                      <i-ep-close
                        style="margin-left: 15px; cursor: pointer"
                        @click="fileUpLoad.onFileRemove(file)"
                      />
                    </div>
                  </template>
                </el-upload>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="入职材料" prop="ruzhicailiaoUpload">
                <el-upload
                  v-model:file-list="model.ruzhicailiaoFile"
                  :action="uploadPath"
                  :limit="1"
                  :before-upload="(rawFile) => fileUpLoad.beforeUpload(rawFile)"
                  :on-error="fileUpLoad.onFileUploadError"
                  :on-remove="(file) => fileUpLoad.onFileRemove(file)"
                  :on-success="
                    (response, uploadFile, fileList) =>
                      fileUpLoad.onFileUploadSuccess(
                        response,
                        uploadFile,
                        fileList
                      )
                  "
                  accept="application/pdf, image/*, .doc, .docx, .xls, .xlsx"
                >
                  <el-button type="primary"> 上传附件 </el-button>
                  <template #file="{ file }">
                    <div style="display: flex; align-items: center">
                      <a
                        class="a-ellipsis"
                        style="max-width: 160px"
                        :href="file.url"
                        target="_blank"
                      >
                        {{ file.name }}
                      </a>
                      <i-ep-close
                        style="margin-left: 15px; cursor: pointer"
                        @click="fileUpLoad.onFileRemove(file)"
                      />
                    </div>
                  </template>
                </el-upload>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="合同" prop="hetongUpload">
                <el-upload
                  v-model:file-list="model.hetongFile"
                  :action="uploadPath"
                  :limit="1"
                  :before-upload="(rawFile) => fileUpLoad.beforeUpload(rawFile)"
                  :on-error="fileUpLoad.onFileUploadError"
                  :on-remove="(file) => fileUpLoad.onFileRemove(file)"
                  :on-success="
                    (response, uploadFile, fileList) =>
                      fileUpLoad.onFileUploadSuccess(
                        response,
                        uploadFile,
                        fileList
                      )
                  "
                  accept="application/pdf, image/*, .doc, .docx, .xls, .xlsx"
                >
                  <el-button type="primary"> 上传附件 </el-button>
                  <template #file="{ file }">
                    <div style="display: flex; align-items: center">
                      <a
                        class="a-ellipsis"
                        style="max-width: 160px"
                        :href="file.url"
                        target="_blank"
                      >
                        {{ file.name }}
                      </a>
                      <i-ep-close
                        style="margin-left: 15px; cursor: pointer"
                        @click="fileUpLoad.onFileRemove(file)"
                      />
                    </div>
                  </template>
                </el-upload>
              </el-form-item>
            </el-col>
          </el-row>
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
import { keyToValue } from "@/utils";
import { EmployeeVO } from "@/api/operate/employee/types";
import { doCreate, doEdit } from "@/api/operate/employee";
import { uploadPath } from "@/api/case/message";
import { useUserStoreHook } from "@/store/modules/user";
import { useRoute } from "vue-router";
import { hasPermission } from "@/common";
import { UploadFile } from "element-plus";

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
  caseManageLabelsOption: [],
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
  positionName: "",
  positionStatus: 0,
  entryTime: "",
  formalTime: "",
  probationaryTimeLimit: 0,
  shiyongLastDate: "",
  probationarySalary: 0,
  formalSalary: 0,
  bank: "",
  bankCard: "",
  contractNumber: "",
  contractTimeLimit: 0,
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
  householdpresentAddress: "",
  presentAddress: "",
  caseManageLabels: [],
  cmRemark: "",
  remark: "",
  jianliFile: [],
  ruzhicailiaoFile: [],
  hetongFile: [],
};
// 监听props的变化
const model = reactive<EmployeeVO>({ ...props.record });
watch(
  () => props.record,
  (newVal) => Object.assign(model, newVal)
);

// 文件上传
const fileUpLoad = reactive({
  fileType: 1,
  beforeUpload: function (rawFile: any) {
    if (rawFile.size / 1024 / 1024 > 10) {
      ElMessage.error("文件大小不能超过10MB");
      return false;
    }
    return true;
  },
  onFileUploadSuccess: function (
    response: any,
    uploadFile: UploadFile,
    fileList: any[]
  ) {
    if (response?.data && uploadFile) {
      const fixedFileType = this.fileType;
      for (let attachment of fileList) {
        if (attachment.name === uploadFile.name) {
          attachment.id = response.data.id;
          attachment.employeeId = response.data.employeeId;
          attachment.name = uploadFile.name;
          attachment.type = fixedFileType;
          attachment.ossKey = response.data.ossKey;
          attachment.url = response.data.url;
          attachment.raw = undefined;
          attachment.response = undefined;
          this.fileType = 1;
          ElMessage.success("文书上传成功: " + attachment.name);
        }
      }
    }
  },
  onFileRemove: function (file: any) {
    /*model.attachments = model.attachments.filter(
      (item: any) => item.uid !== file.uid
    );
    ElMessage.success("文书删除成功。");*/
  },
  onFileUploadError: function () {
    ElMessage.error("上传失败，请重试");
  },
});

const route = useRoute();
const { roles } = useUserStoreHook().user;
// 校验规则
const rules = reactive({
  userName: [{ required: true, message: "姓名必填", trigger: "blur" }],
  sex: [{ required: true, message: "性别必填", trigger: "blur" }],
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
  positionName: [{ required: true, message: "职位必填", trigger: "blur" }],
  positionStatus: [
    { required: true, message: "在职状态必填", trigger: "blur" },
  ],
  entryTime: [{ required: true, message: "入职日期必填", trigger: "blur" }],
  probationaryTimeLimit: [
    {
      required: true,
      message: "试用期限必填",
      trigger: "change",
      validator: (rule: any, value: number, callback: any) => {
        console.log(value);
        if (!hasPermission(roles)) {
          console.log(1);
          callback();
        } else if (
          hasPermission(roles) &&
          (value === null || value === undefined || value < 0)
        ) {
          console.log(2);
          callback(new Error());
        } else {
          console.log(3);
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
  // 通知父组件
  // props.handleClose && props.handleClose();
}

function handleSubmit() {
  formRef.value?.validate((valid: any) => {
    console.log(valid);
    if (valid && model) {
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
