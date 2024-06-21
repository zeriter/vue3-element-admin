<script setup lang="ts">
import { useUserStoreHook } from "@/store/modules/user";
import {
  Close,
  Plus,
  Minus,
  Delete,
  Edit,
  DArrowRight,
  ArrowDown,
  ArrowUp,
  Warning,
  Document,
  CirclePlus,
} from "@element-plus/icons-vue";

import {
  CaseStateVO,
  ClientVO,
  CourtVO,
  FollowRecordVO,
  LawyerVO,
  OptionVO,
  SueTplVO,
} from "@/api/case/misc/types";

import { AreaCode } from "@/api/call-center/route/types";
import {
  listClients,
  listSpvs,
  listCaseLawyers,
  listLawyerAccounts,
  listFromLawyers,
  listAllCaseLawyers,
  listCaseCourts,
  listCaseStates,
  listSueTpls,
  listLabelKeys,
  listLabelValues,
  listProvinces,
  listAreaCodes,
  listSubmitStates,
  listPlatformStates,
  listOriginalStates,
  listBatches,
} from "@/api/case/misc/index";

import {
  LlmEffectiveActionVO,
  LlmLabelCategoryVO,
  LlmLabelVO,
} from "@/api/case/llm/types";
import {
  addEffectiveAction,
  deleteEffectiveAction,
  listRemarks,
  addLabel,
  deleteLabel,
  updateLabel,
  addLabelCategory,
  listLabelCategory,
  queryLabelTypes,
} from "@/api/case/llm/index";

import {
  CaseDispatchBatchVO,
  CaseStatisticsVO,
} from "@/api/case/dispatch/types";
import { doDispatch } from "@/api/case/dispatch/index";

import {
  CasePageQuery,
  CasePageVO,
  CasePageResult,
  CaseBatchVO,
  RpaCaseVO,
} from "@/api/case/main/types";
import {
  listCases,
  udpateCaseStatus,
  listCaseMaterials,
  listCaseAttachments,
  submitCase,
  getAsyncData,
  batchDelete,
} from "@/api/case/main/index";
import { FeePaymentForm, FeePaymentVO } from "@/api/fee/types";
import { deleteFeePayments } from "@/api/fee/index";

import { toRefs, reactive, ref } from "vue";
import { TableColumnCtx } from "element-plus";

import { format } from "date-fns";

import { useStorage } from "@vueuse/core";

import { vElementVisibility } from "@vueuse/components";
import EffectiveActionDialog from "./components/effective-action-dialog.vue";
import FeeDialog from "../fee/components/fee-dialog.vue";

import {
  addSendbackCase,
  deleteSendbackCase,
  listSendbackCaseTypes,
} from "@/api/case/sendback-mail/index";

import { OpsSendbackCaseVO } from "@/api/case/sendback-mail/types";
import { debounce } from "lodash-es";

defineOptions({
  name: "Case",
  inheritAttrs: false,
});

function matchPermPrefix(requiredPerm: string, perm: string): boolean {
  if (requiredPerm.endsWith("*")) {
    requiredPerm = requiredPerm.slice(0, -1);
    return perm.startsWith(requiredPerm);
  } else {
    return requiredPerm === perm;
  }
}

function anyMatchPermPrefix(requiredPerms: string[], perm: string): boolean {
  for (const requiredPerm of requiredPerms) {
    if (matchPermPrefix(requiredPerm, perm)) {
      return true;
    }
  }
  return false;
}

function hasPerm(requiredPerms: string[]) {
  const { roles, perms } = useUserStoreHook().user;
  if (roles.includes("ROOT")) {
    return true;
  }
  const hasPerm = perms?.some((perm) => {
    return anyMatchPermPrefix(requiredPerms, perm);
  });
  return hasPerm;
}

const queryFormRef = ref(ElForm);

const loading = ref(false);
const total = ref(0);
const isLogHovering = ref<number | undefined>(0);
const isActionHovering = ref<number | undefined>(0);

const dateTimeRange = ref("");

const queryParamsReactiveOrg = reactive<CasePageQuery>({
  pageNum: 1,
  pageSize: 10,
});
const queryParamsReactive = useStorage("queryParams", queryParamsReactiveOrg);
const queryParams = queryParamsReactive.value;

const labelFormRef = ref(ElForm);
const allLabels = ref<LlmLabelVO[]>();
const labelKeyList = ref<string[]>();
const labelValueList = ref<string[]>();

const formData = reactive<LlmLabelVO>({});
const dialog = reactive({
  title: "",
  visible: false,
});

const rules = reactive({
  keywords: [
    {
      validator: validateKeywords,
      message: "搜索结果太多，请至少输入2个字",
      trigger: "blur",
    },
  ],
});

const dispatchCaseFormRef = ref(ElForm);
const dispatchCaseFormData = reactive<CaseDispatchBatchVO>({});
const dispatchLawyerList = ref<LawyerVO[]>();
const dialogDispatchVisible = ref<boolean>(false);

const rulesFormDispatch = reactive({
  lawyerId: [{ required: true, message: "请选择律师", trigger: "blur" }],
});

function caseCount(
  cases: CasePageVO[],
  prop: (item: CasePageVO) => string,
  typeName: string,
  allCounts: CaseStatisticsVO[]
) {
  const clientStatistics: { [key: string]: number } = items.value.reduce(
    (acc: { [key: string]: number }, item: CasePageVO) => {
      acc[prop(item)] = (acc[prop(item)] || 0) + 1;
      return acc;
    },
    {}
  );

  const groupdCounts: CaseStatisticsVO[] = [];

  for (let key in clientStatistics) {
    groupdCounts.push({
      type: typeName,
      name: key,
      count: clientStatistics[key],
    });
  }
  groupdCounts.sort((a: any, b: any) => b.count - a.count);
  if (groupdCounts.length > 0) {
    groupdCounts[0].rows = groupdCounts.length;
  }
  allCounts.push(...groupdCounts);
}

function openDispatchDialog() {
  const seatCounts: any[] = [];
  caseCount(
    items.value,
    (item: CasePageVO) =>
      (item.ccProjectAlias ? item.ccProjectAlias : "未设置") +
      "_" +
      item.areaCode +
      "_" +
      item.areaCodeFullname,
    "呼叫坐席",
    seatCounts
  );

  dispatchCaseFormData.seatStatistics = seatCounts.map((item) => {
    const projectAreaCode = item.name.split("_");
    let seatStatistics = {
      projectAlias: projectAreaCode[0],
      areaCode: projectAreaCode[1],
      areaCodeFullname: projectAreaCode[2],
      count: item.count,
      update: false,
    };
    return seatStatistics;
  });

  const allCounts: any[] = [];
  caseCount(items.value, (item: any) => item.client, "案源方", allCounts);
  caseCount(items.value, (item: any) => item.lawyer, "律师&助理", allCounts);
  dispatchCaseFormData.caseStatistics = [...allCounts];

  dispatchCaseFormData.cases = items.value.map((item) => ({
    caseId: item.id,
    fromLawyerId: item.lawyerId,
  }));

  listAllCaseLawyers().then(({ data }) => {
    dispatchLawyerList.value = data;
  });

  dialogDispatchVisible.value = true;
}

interface TypeSpanMethodParams {
  row: any;
  column: TableColumnCtx<any>;
  rowIndex: number;
  columnIndex: number;
}

function typeSpanMethod({
  row,
  column,
  rowIndex,
  columnIndex,
}: TypeSpanMethodParams): number[] | undefined {
  if (columnIndex === 0) {
    if (row.rows) {
      return [row.rows, 1];
    } else {
      return [0, 0];
    }
  }
}

function handleDispatchCaseSubmit() {
  dispatchCaseFormRef.value.validate((valid: any) => {
    if (valid) {
      loading.value = true;
      doDispatch(dispatchCaseFormData)
        .then(() => {
          ElMessage.success("分案成功");
          closeDispatchDialog();
          handleQuery();
        })
        .finally(() => {
          loading.value = false;
        });
    }
  });
}

function closeDispatchDialog() {
  dialogDispatchVisible.value = false;
  dispatchCaseFormRef.value.resetFields();
  dispatchCaseFormRef.value.clearValidate();
}

watch(dateTimeRange, (newVal) => {
  if (newVal) {
    queryParams.followStartTime = newVal[0];
    queryParams.followEndTime = newVal[1] + " 23:59:59";
  } else {
    queryParams.followStartTime = undefined;
    queryParams.followEndTime = undefined;
  }
});

const shortcuts = [
  {
    text: "今天",
    value: () => {
      const end = new Date();
      const start = new Date();
      return [start, end];
    },
  },
  {
    text: "1~3天前",
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 3);
      end.setTime(end.getTime() - 3600 * 1000 * 24 * 1);
      return [start, end];
    },
  },
  {
    text: "4~7天前",
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 7);
      end.setTime(end.getTime() - 3600 * 1000 * 24 * 4);
      return [start, end];
    },
  },
  {
    text: "8~14天前",
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 14);
      end.setTime(end.getTime() - 3600 * 1000 * 24 * 8);
      return [start, end];
    },
  },
  {
    text: "15~21天前",
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 21);
      end.setTime(end.getTime() - 3600 * 1000 * 24 * 15);
      return [start, end];
    },
  },
  {
    text: "22~30天前",
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 30);
      end.setTime(end.getTime() - 3600 * 1000 * 24 * 22);
      return [start, end];
    },
  },
  {
    text: "大于30天",
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 365);
      end.setTime(end.getTime() - 3600 * 1000 * 24 * 30);
      return [start, end];
    },
  },
];

const dataTableRef = ref(ElForm);
const items = ref<CasePageVO[]>([]);
const oppositeSelectionStr = ref<string>();
const oppositeSelections = ref<OptionVO[]>([]);
const collapsedSearchForm = ref(true);

const caseList = ref<CasePageVO[]>();
const clientList = ref<ClientVO[]>();
const spvsList = ref<OptionVO[]>();
const lawyerList = ref<LawyerVO[]>();
const lawyerAccountList = ref<OptionVO[]>();
const fromLawyerList = ref<OptionVO[]>();
const courtList = ref<CourtVO[]>();
const caseStateList = ref<CaseStateVO[]>();
const submitStateList = ref<OptionVO[]>();
const platformStateList = ref<OptionVO[]>();
const sueTplList = ref<SueTplVO[]>();
const labelKeyQueryList = ref<OptionVO[]>();
const labelValueQueryList = ref<OptionVO[]>();
const provinceList = ref<OptionVO[]>();
const areaCodeList = ref<OptionVO[]>();
const batchList = ref<OptionVO[]>();
const existingLabelCategories = ref<LlmLabelCategoryVO[]>();

function validateKeywords(rule: any, keywords: string, callback: any) {
  if (keywords != null && keywords.length == 1) {
    return false;
  }
  return true;
}

function renewOptionList(
  data: OptionVO[],
  selectedIds?: any[],
  optionList?: { value: OptionVO[] | undefined }
) {
  let oldList: OptionVO[] = [];

  if (selectedIds && optionList && optionList.value) {
    oldList = optionList.value.filter((item: OptionVO) =>
      selectedIds.includes(item.id)
    );
  }

  if (optionList) {
    optionList.value = data;
  }

  if (selectedIds && optionList && optionList.value) {
    for (const oldItem of oldList) {
      if (!optionList.value.find((item: any) => item.id === oldItem.id)) {
        oldItem.count = 0;
        optionList.value.push(oldItem);
      }
    }
  }
}

function updateStatistics() {
  const json_query_params = JSON.stringify(queryParams);
  let copiedQueryParams = JSON.parse(json_query_params);
  copiedQueryParams.clientIds = undefined;
  listClients(copiedQueryParams).then(({ data }) => {
    renewOptionList(data, queryParams.clientIds, clientList);
  });

  copiedQueryParams = JSON.parse(json_query_params);
  copiedQueryParams.spvIds = undefined;
  listSpvs(copiedQueryParams).then(({ data }) => {
    renewOptionList(data, queryParams.spvIds, spvsList);
  });

  copiedQueryParams = JSON.parse(json_query_params);
  copiedQueryParams.lawyerIds = undefined;
  listCaseLawyers(copiedQueryParams).then(({ data }) => {
    renewOptionList(data, queryParams.lawyerIds, lawyerList);
  });

  copiedQueryParams = JSON.parse(json_query_params);
  copiedQueryParams.lawyerAccountIds = undefined;
  listLawyerAccounts(copiedQueryParams).then(({ data }) => {
    renewOptionList(data, queryParams.lawyerAccountIds, lawyerAccountList);
  });

  copiedQueryParams = JSON.parse(json_query_params);
  copiedQueryParams.fromLawyerIds = undefined;
  listFromLawyers(copiedQueryParams).then(({ data }) => {
    renewOptionList(data, queryParams.fromLawyerIds, fromLawyerList);
  });

  copiedQueryParams = JSON.parse(json_query_params);
  copiedQueryParams.courtIds = undefined;
  listCaseCourts(copiedQueryParams).then(({ data }) => {
    renewOptionList(data, queryParams.courtIds, courtList);
  });

  copiedQueryParams = JSON.parse(json_query_params);
  copiedQueryParams.stateIds = undefined;
  listCaseStates(copiedQueryParams).then(({ data }) => {
    renewOptionList(data, queryParams.stateIds, caseStateList);
  });

  copiedQueryParams = JSON.parse(json_query_params);
  copiedQueryParams.sueTplIds = undefined;
  listSueTpls(copiedQueryParams).then(({ data }) => {
    renewOptionList(data, queryParams.sueTplIds, sueTplList);
  });

  copiedQueryParams = JSON.parse(json_query_params);
  copiedQueryParams.labelKeys = undefined;
  listLabelKeys(copiedQueryParams).then(({ data }) => {
    renewOptionList(data, queryParams.labelKeys, labelKeyQueryList);
  });

  copiedQueryParams = JSON.parse(json_query_params);
  copiedQueryParams.labelValues = undefined;
  listLabelValues(copiedQueryParams).then(({ data }) => {
    renewOptionList(data, queryParams.labelValues, labelValueQueryList);
  });

  copiedQueryParams = JSON.parse(json_query_params);
  copiedQueryParams.provinces = undefined;
  listProvinces(copiedQueryParams).then(({ data }) => {
    renewOptionList(data, queryParams.provinces, provinceList);
  });

  copiedQueryParams = JSON.parse(json_query_params);
  copiedQueryParams.areaCodes = undefined;
  listAreaCodes(copiedQueryParams).then(({ data }) => {
    renewOptionList(data, queryParams.areaCodes, areaCodeList);
  });

  copiedQueryParams = JSON.parse(json_query_params);
  copiedQueryParams.submitStates = undefined;
  listSubmitStates(copiedQueryParams).then(({ data }) => {
    renewOptionList(data, queryParams.submitStates, submitStateList);
  });

  copiedQueryParams = JSON.parse(json_query_params);
  copiedQueryParams.platformStates = undefined;
  listPlatformStates(copiedQueryParams).then(({ data }) => {
    renewOptionList(data, queryParams.platformStates, platformStateList);
  });

  copiedQueryParams = JSON.parse(json_query_params);
  copiedQueryParams.batchIds = undefined;
  listBatches(copiedQueryParams).then(({ data }) => {
    renewOptionList(data, queryParams.batchIds, batchList);
  });
}

function collapseSearchForm() {
  collapsedSearchForm.value = !collapsedSearchForm.value;
}

function loadDocs(item: CasePageVO) {
  if (item && item.id) {
    item.caseAttachments = [];
    item.caseMaterials = [];
    const casePageVO = {
      id: item.id,
      sueTpl: item.sueTpl,
      idCardNumber: item.idCardNumber,
    };

    getAsyncData(item.id).then(({ data }) => {
      item.caseMaterials = data.caseMaterials;
      item.caseAttachments = data.caseAttachments;
      item.fees = data.fees;
      item.opsSendbackCases = data.opsSendbackCases;
    });
  }
}

function handleMaterialsVisibility(state: boolean, scope: any) {
  if (!state) {
    return;
  }

  if (caseList.value) {
    const item = caseList.value[scope.$index];
    if (item.caseMaterials || item.caseAttachments || item.fees) {
      return;
    }
    loadDocs(item);
  }
}

/** 查询 */
function handleQuery(resetPage = false) {
  if (!queryParams.sortProp) {
    if (viewPanel.value.includes("标注")) {
      queryParams.sortProp = "id";
    } else {
      queryParams.sortProp = "lastFollowTime";
    }
  }
  queryFormRef.value.validate((valid: any) => {
    if (valid) {
      loading.value = true;

      reloadLabelCategory();

      listCases(queryParams)
        .then(({ data }) => {
          caseList.value = data.list;
          total.value = data.total;

          for (let i = 0; i < 5; i++) {
            if (i >= caseList.value.length) {
              break;
            }
            loadDocs(caseList.value[i]);
          }
        })
        .finally(() => {
          if (typeof resetPage === "boolean" && resetPage === true) {
            queryParams.pageNum = 1;
          }
          loading.value = false;
        });
      oppositeSelections.value = [];
      updateStatistics();
    } else {
      ElMessage.error("搜索结果太多，请至少输入2个字");
    }
  });
}

const delayedHandleQuery = debounce(() => {
  handleQuery();
}, 1000);

function handleSortChangeCustom({ prop, order }: { prop: string; order: any }) {
  queryParams.sortProp = prop;
  queryParams.sortOrder = order;
  handleQuery(false);
}

/** 重置查询 */
function resetQuery() {
  queryFormRef.value.resetFields();
  dateTimeRange.value = "";
  queryParams.pageNum = 1;
  queryParams.followStartTime = undefined;
  queryParams.followEndTime = undefined;
  handleQuery();
}

/** 行checkbox 选中事件 */
function handleSelectionChange(selection: any) {
  items.value = selection;
}

function handleOppositeSelection() {
  const regex = /[,，；、.;| ]+/;
  if (oppositeSelectionStr.value) {
    const selectionMap: Map<string, number> = new Map();
    const selections = oppositeSelectionStr.value.split(regex);
    for (const tag of selections) {
      selectionMap.set(tag, 0);
    }

    for (const item of items.value) {
      const tag = item.borrowerName;
      if (tag) {
        let count = selectionMap.get(tag);
        if (count !== undefined && count !== null) {
          dataTableRef.value!.toggleRowSelection(item, false);
          count = count + 1;
          selectionMap.set(tag, count);
        }
      }
    }

    for (const [key, value] of selectionMap) {
      oppositeSelections.value.push({ name: key, count: value });
    }
  }

  oppositeSelectionStr.value = "";
}

function removeOppositeSelection(index: number) {
  oppositeSelections.value.splice(index, 1);
}

function handleAreaCodeSelectionChange(selection: any) {
  for (const item of selection) {
    item.update = true;
  }
}

const rulesForm = reactive({
  category: [{ required: true, message: "请输入标签类别", trigger: "blur" }],
  labelKey: [{ required: true, message: "请输入标签值", trigger: "blur" }],
});

function openEditDialog(label: LlmLabelVO) {
  dialog.title = "修改标注";
  Object.assign(formData, label);

  formData.hasValue = undefined;
  formData.hasRemark = undefined;
  formData.multipleKey = undefined; //编辑模式不支持多输入
  if (existingLabelCategories.value) {
    const cats = existingLabelCategories.value.filter(
      (item) => item.name === label.category
    );
    if (cats && cats.length > 0) {
      formData.hasValue = cats[0].hasValue;
      formData.hasRemark = cats[0].hasRemark;
    }
  }

  reloadLabelOptions(label.category);
  dialog.visible = true;
}

function openAddDialog(casePageVO: CasePageVO, category: string) {
  formData.id = undefined;
  formData.category = category;
  formData.labelKey = undefined;
  formData.labelValue = undefined;
  formData.remark = undefined;
  formData.caseId = undefined;

  formData.hasValue = undefined;
  formData.hasRemark = undefined;
  formData.multipleKey = undefined;
  if (existingLabelCategories.value) {
    const cats = existingLabelCategories.value.filter(
      (item) => item.name === category
    );
    if (cats && cats.length > 0) {
      formData.hasValue = cats[0].hasValue;
      formData.hasRemark = cats[0].hasRemark;
      formData.multipleKey = cats[0].multipleKey;
    }
  }

  dialog.title = "新增标注";
  formData.caseId = casePageVO.id;
  if (casePageVO.followRecords) {
    formData.followupRecordId = casePageVO.followRecords[0].id;
  }

  reloadLabelOptions(category);
  dialog.visible = true;
}

/** 关闭表单弹窗 */
function closeDialog() {
  dialog.visible = false;
  resetForm();
}

/** 重置表单 */
function resetForm() {
  labelFormRef.value.resetFields();
  labelFormRef.value.clearValidate();
  reloadLabelOptions();
}

function handleSubmit() {
  labelFormRef.value.validate((valid: any) => {
    if (valid) {
      if (Array.isArray(formData.labelKey)) {
        formData.labelKey = formData.labelKey.join(",");
      }

      loading.value = true;
      if (formData.id) {
        updateLabel(formData)
          .then(() => {
            ElMessage.success("修改成功");
            closeDialog();
            handleQuery();
          })
          .finally(() => (loading.value = false));
      } else {
        addLabel(formData)
          .then(() => {
            ElMessage.success("新增成功");
            closeDialog();
            handleQuery();
          })
          .finally(() => (loading.value = false));
      }
    }
  });
}

function handleDeleteLabel(record: any) {
  ElMessageBox.confirm("确认删除标签?", "警告", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  }).then(() => {
    const id = record.id;
    deleteLabel(id).then(() => {
      ElMessage.success("删除成功");
      closeDialog();
      handleQuery(false);
    });
  });
}

function reloadLabelCategory() {
  listLabelCategory().then(({ data }) => {
    existingLabelCategories.value = data;
  });
}

function reloadLabelOptions(category?: string) {
  const llmLabelVO: LlmLabelVO = {};
  llmLabelVO.category = category;
  queryLabelTypes(llmLabelVO).then(({ data }) => {
    allLabels.value = data;
    updateLabelOptions();
  });
}

function updateLabelOptions() {
  if (!allLabels.value || !allLabels.value) {
    return;
  }

  if (formData.labelValue) {
    labelKeyList.value = Array.from<any>(
      new Set(
        allLabels.value
          .filter(
            (obj) =>
              obj && obj.labelKey && obj.labelValue == formData.labelValue
          )
          .map((obj) => obj.labelKey)
      )
    );
  } else {
    labelKeyList.value = Array.from<any>(
      new Set(
        allLabels.value
          .filter((obj) => obj && obj.labelKey)
          .map((obj) => obj.labelKey)
      )
    );
  }

  if (formData.labelKey) {
    labelValueList.value = Array.from<any>(
      new Set(
        allLabels.value
          .filter(
            (obj) => obj && obj.labelValue && obj.labelKey == formData.labelKey
          )
          .map((obj) => obj.labelValue)
      )
    );
  } else {
    labelValueList.value = Array.from<any>(
      new Set(
        allLabels.value
          .filter((obj) => obj && obj.labelValue)
          .map((obj) => obj.labelValue)
      )
    );
  }
}

const eventTypeNameMap: Record<number, string> = {
  [110]: "联系法院",
  [120]: "联系被告",
  [130]: "法院回联",
  [140]: "被告回联",
  [150]: "立案平台",
  [160]: "法院消息",
  [170]: "邮寄",
  [180]: "缴费",
  [185]: "开庭",
  [188]: "履行",
  [190]: "法律文书",
  [200]: "其他",
  [6]: "系统录入",
};

//打标签的对话框
const formEffectiveActionData = reactive<LlmEffectiveActionVO>({});
const dialogEffectiveAction = reactive({
  title: "",
  visible: false,
});
const effectiveActionRemarkList = ref<OptionVO[]>();

let rowOperating: any = undefined;

function openAddEffectiveActionDialog(
  row: any,
  followRecordVO?: FollowRecordVO
) {
  if (!viewPanel.value.includes("标注")) {
    return;
  }

  reloadEffectiveActionRemarks();

  // 赋值为当前的操作行
  rowOperating = row;
  dialogEffectiveAction.visible = true;
  formEffectiveActionData.followRecordId = followRecordVO?.id;
  formEffectiveActionData.caseId = followRecordVO?.caseId;
  formEffectiveActionData.eventType = followRecordVO?.eventType;
  formEffectiveActionData.content = followRecordVO?.content;
  formEffectiveActionData.actionTime = followRecordVO?.createTime;
  // 判断当前日志是否有remark
  const findRecord = rowOperating.effectiveActions.find(
    (item: any) => item.followRecordId === followRecordVO?.id
  );
  if (findRecord) {
    dialogEffectiveAction.title = "【修改】有效跟进";
    formEffectiveActionData.remark = findRecord.remark;
  } else {
    dialogEffectiveAction.title = "【添加】有效跟进";
    formEffectiveActionData.remark = undefined;
  }
}

function handleDeleteEffectiveAction(record: any) {
  if (isActionHovering.value == record.id) {
    ElMessageBox.confirm("确认删除有效跟进?", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning",
      title: "警告",
    }).then(() => {
      deleteEffectiveAction(record.id).then(() => {
        ElMessage.success("删除成功");
        handleQuery();
      });
    });
  }
}

function reloadEffectiveActionRemarks() {
  listRemarks().then(({ data }) => {
    effectiveActionRemarkList.value = data;
  });
}

//打标签的对话框
const addCategoryFormRef = ref(ElForm);
const formAddCategoryData = reactive<LlmLabelCategoryVO>({
  id: undefined,
  name: "",
  createTime: undefined,
  multipleKey: undefined,
  hasValue: undefined,
  hasRemark: undefined,
  createdByUserId: undefined,
  createdByUserName: undefined,
});
const dialogAddCategory = reactive({
  title: "添加标签类别",
  visible: false,
});
const rulesAddCategory = reactive({
  category: [{ required: true, message: "请输入标签类别", trigger: "blur" }],
});

function openAddCategoryDialog() {
  dialogAddCategory.visible = true;
}

function closeAddCategoryDialog() {
  dialogAddCategory.visible = false;
}

function handleAddCategory() {
  addCategoryFormRef.value.validate((valid: any) => {
    if (valid) {
      addLabelCategory(formAddCategoryData).then(({ data }) => {
        ElMessage.success("添加标签成功");
        closeAddCategoryDialog();
        handleQuery();
      });
    }
  });
}

//打标签的对话框
const updateStatusFormRef = ref(ElForm);
const formUpdateStatusData = reactive<CaseBatchVO>({
  cases: [],
  statusId: "",
});
const dialogUpdateStatus = reactive({
  title: "批量修改案件状态",
  visible: false,
});
const originalCaseStatusList = ref<OptionVO[]>();

const rulesUpdateStatus = reactive({
  statusId: [{ required: true, message: "请输入案件状态", trigger: "blur" }],
});

function openUpdateStatusDialog() {
  listOriginalStates().then(({ data }) => {
    originalCaseStatusList.value = data;
  });
  dialogUpdateStatus.visible = true;
}

function closeUpdateStatusDialog() {
  dialogUpdateStatus.visible = false;
}

function handleUpdateStatus() {
  updateStatusFormRef.value.validate((valid: any) => {
    if (valid) {
      formUpdateStatusData.cases = items.value.map((item) => {
        return { id: item.id, state: item.state };
      });
      udpateCaseStatus(formUpdateStatusData).then(({ data }) => {
        ElMessage.success("修改案件状态成功");
        closeUpdateStatusDialog();
        handleQuery();
      });
    }
  });
}

function openSubmitDialog(directly: boolean) {
  if (items.value?.length == 0) {
    return;
  }

  ElMessageBox.confirm("确认提交案件?", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
    title: "警告",
  }).then(() => {
    const rpaCaseVO: RpaCaseVO = {};
    rpaCaseVO.caseIds = items.value.map((item) => item.rpaCaseId);
    rpaCaseVO.directly = directly;
    const case_count = rpaCaseVO.caseIds.length;
    submitCase(rpaCaseVO).then(({ data }) => {
      ElMessage.success(
        data.toString() + "/" + case_count.toString() + "案提交成功"
      );
      handleQuery(false);
    });
  });
}

//退案登记的对话框
const sendbackCaseFormRef = ref(ElForm);
const sendbackCaseFormData = reactive<OpsSendbackCaseVO>({
  id: undefined,
  caseId: undefined,
  sendbackDate: undefined,
  type: "",
  remark: undefined,
  createTime: undefined,
  updateTime: undefined,
});
const dialogSendbackCase = reactive({
  title: "退案登记",
  visible: false,
});
const sendbackCaseTypeList = ref<OptionVO[]>();

const rulesSendbackCase = reactive({
  sendbackDate: [
    {
      required: true,
      pattern: /\d{4}\-\d{2}-\d{2}/,
      message: "请输入正确的日期格式",
      trigger: "blur",
    },
  ],
  type: [{ required: true, message: "请输入退案类型", trigger: "blur" }],
});

function openSendbackCaseDialog(row: CasePageVO, batch: boolean) {
  dialogSendbackCase.visible = true;
  if (batch) {
    sendbackCaseFormData.caseId = items.value.map((item) => {
      return item.id;
    });
  } else {
    sendbackCaseFormData.caseId = row.id;
  }

  sendbackCaseFormData.sendbackDate = format(new Date(), "yyyy-MM-dd");
  listSendbackCaseTypes().then(({ data }) => {
    sendbackCaseTypeList.value = data;
  });
}

function closeSendbackCaseDialog() {
  dialogSendbackCase.visible = false;
  resetSendbackCaseForm();
}

function handleAddSendbackCase() {
  sendbackCaseFormRef.value.validate((valid: any) => {
    if (valid) {
      if (sendbackCaseFormData.caseId.constructor == Array) {
        batchDelete({
          caseIds: sendbackCaseFormData.caseId,
          type: sendbackCaseFormData.type,
          sendbackDate: format(new Date(), "yyyy-MM-dd"),
          remark: sendbackCaseFormData.remark,
        }).then(() => {
          ElMessage.success("批量退案成功");
        });
      } else {
        addSendbackCase(sendbackCaseFormData).then(() => {
          ElMessage.success("操作成功");
        });
      }
      closeSendbackCaseDialog();
      handleQuery();
    }
  });
}

function handleDeleteSendbackCase(id: number) {
  ElMessageBox.confirm("确认删除退案记录?", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
    title: "警告",
  }).then(() => {
    deleteSendbackCase(id).then(() => {
      ElMessage.success("操作成功");
      handleQuery();
    });
  });
}

function resetSendbackCaseForm() {
  sendbackCaseFormRef.value.resetFields();
  sendbackCaseFormData.id = undefined;
  sendbackCaseFormData.caseId = undefined;
  sendbackCaseFormData.sendbackDate = undefined;
  sendbackCaseFormData.type = "";
  sendbackCaseFormData.remark = "";
}

//面板选择对象
const viewPanel = useStorage("viewPanel", ["默认"]);

/**************** 缴费录入 ****************/
// 外层弹窗对象
const feeDialog = reactive<{
  visible: boolean;
  title: string;
  record: FeePaymentForm | null;
}>({
  visible: false,
  title: "",
  record: null,
});

// 打开弹窗
function openFeeDialog(row: CasePageVO, fee?: FeePaymentVO) {
  feeDialog.visible = true;

  if (row) {
    feeDialog.record = {
      caseId: row.id,
      defendantName: row.borrowerName,
      lawyerName: row.lawyer,
      batchName: (row as any).opsBatchName,
    };
    if (fee) {
      feeDialog.title = "修改缴费录入";
      feeDialog.record = Object.assign({}, feeDialog.record, fee);
    } else {
      feeDialog.title = "新增缴费录入";
    }
  }
}

function handleFeeDialogSuccess() {
  handleQuery();
}

function handleFeeDialogClose() {
  feeDialog.record = null;
}

function handleDeleteFee(fee: FeePaymentVO) {
  if (!fee) return;
  const feeIds = [fee.id].join(",");
  if (!feeIds) {
    ElMessage.warning("请勾选删除项");
    return;
  }

  ElMessageBox.confirm("确认删除这条缴费记录?", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
    title: "警告",
  }).then(function () {
    deleteFeePayments(feeIds).then(() => {
      ElMessage.success("删除成功");
      handleQuery();
    });
  });
}

/**************** 缴费录入 ****************/
const tableHeight = ref(550);
onMounted(() => {
  handleQuery();
  // 设置表格初始高度为innerHeight-offsetTop-表格底部与浏览器底部距离85-表格顶底padding距离40-分页组件高度24
  tableHeight.value =
    window.innerHeight - dataTableRef.value.$el.offsetTop - 85 - 40 - 24;
  // 监听浏览器高度变化
  window.onresize = () => {
    tableHeight.value =
      window.innerHeight - dataTableRef.value.$el.offsetTop - 85 - 40 - 24;
  };
});
</script>

<template>
  <div class="app-container">
    <div class="search-container">
      <el-tooltip
        content="选择视图模式，改变筛选框和列表展示形式"
        placement="top"
      >
        <el-checkbox-group
          style="float: right; margin-right: 10px"
          v-model="viewPanel"
          size="small"
        >
          <el-checkbox-button :key="`默认`" label="默认" />
          <el-checkbox-button
            v-hasPerm="['case:admin:submit:*']"
            :key="`巡案`"
            label="巡案"
          />
          <el-checkbox-button
            v-hasPerm="['case:admin:dispatch:*']"
            :key="`分案`"
            label="分案"
          />
          <el-checkbox-button
            v-hasPerm="['case:admin:sendback:*']"
            :key="`退案`"
            label="退案"
          />
          <el-checkbox-button
            v-hasPerm="['case:admin:label:*']"
            :key="`标注`"
            label="标注"
          />
          <el-checkbox-button
            v-hasPerm="['case:admin:submit:*']"
            :key="`立案`"
            label="立案"
          />
          <el-checkbox-button :key="`简洁`" label="简洁" />
        </el-checkbox-group>
      </el-tooltip>
      <el-form
        ref="queryFormRef"
        :model="queryParams"
        :inline="true"
        :rules="rules"
      >
        <div>
          <el-form-item prop="keywords" label="案件">
            <el-input
              v-model="queryParams.keywords"
              placeholder="ID/案号/被告/法院/身份证/省市区"
              clearable
              @keyup.enter="handleQuery"
              class="!w-[150px]"
              @change="handleQuery(false)"
            />
          </el-form-item>
          <el-form-item
            label="委案批次"
            v-hasPerm="['case:query:batchIds']"
            prop="batchIds"
          >
            <el-select
              v-model="queryParams.batchIds"
              placeholder="全部"
              filterable
              clearable
              multiple
              placement="right-start"
              class="!w-[120px]"
              @change="delayedHandleQuery"
            >
              <el-option
                v-for="item in batchList"
                :key="item.id"
                :label="`${item.name}（${item.count}案）`"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
          <el-form-item
            label="原告"
            v-hasPerm="['case:query:spvIds']"
            prop="spvIds"
          >
            <el-select
              v-model="queryParams.spvIds"
              placeholder="全部"
              filterable
              clearable
              multiple
              placement="right-start"
              class="!w-[120px]"
              @change="delayedHandleQuery"
            >
              <el-option
                v-for="item in spvsList"
                :key="item.id"
                :label="`${item.name}（${item.count}案）`"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
          <el-form-item
            label="律师"
            v-hasPerm="['case:query:lawyerIds']"
            prop="lawyerIds"
          >
            <el-select
              v-model="queryParams.lawyerIds"
              filterable
              clearable
              multiple
              placement="right-start"
              placeholder="全部"
              @change="delayedHandleQuery"
              class="!w-[120px]"
            >
              <el-option
                v-for="item in lawyerList"
                :key="item.id"
                :label="`${item.name ? item.name : '未设置'}（${
                  item.count
                }案）`"
                :value="item.id ? item.id : -1"
              />
            </el-select>
          </el-form-item>
          <el-form-item
            label="法院"
            v-hasPerm="['case:query:courtIds']"
            prop="courtIds"
          >
            <el-select
              v-model="queryParams.courtIds"
              filterable
              clearable
              multiple
              placement="right-start"
              @change="delayedHandleQuery"
              placeholder="全部"
              class="!w-[120px]"
            >
              <el-option
                v-for="item in courtList"
                :key="item.id"
                :label="`${item.name}（${item.count}案）`"
                :value="item.id"
                class="!w-[300px]"
              />
            </el-select>
          </el-form-item>
          <el-form-item
            label="高潜"
            v-hasPerm="['case:query:repayIntentIndex']"
            prop="repayIntentIndex"
          >
            <el-select
              v-model="queryParams.repayIntentIndex"
              clearable
              @change="handleQuery"
              placeholder="全部"
              class="!w-[120px]"
            >
              <el-option key="是" label="是" value="是" />
              <el-option key="否" label="否" value="否" />
            </el-select>
          </el-form-item>
        </div>
        <div v-if="!collapsedSearchForm">
          <el-form-item
            prop="keywordsFollowup"
            v-hasPerm="['case:query:courtIds']"
            label="办案日志"
          >
            <el-input
              v-model="queryParams.keywordsFollowup"
              placeholder="日志内容"
              clearable
              @keyup.enter="handleQuery"
              class="!w-[222px]"
              @change="handleQuery(false)"
            />
          </el-form-item>
          <el-form-item
            label="录入方式"
            v-hasPerm="['case:query:eventRecordMethod']"
            prop="eventRecordMethod"
          >
            <el-select
              v-model="queryParams.eventRecordMethod"
              clearable
              fit-input-width
              @change="handleQuery"
              placeholder="全部"
              class="!w-[120px]"
            >
              <el-option key="`人工录入`" label="人工录入" value="1" />
              <el-option key="`系统录入`" label="系统录入" value="0" />
            </el-select>
          </el-form-item>
          <el-form-item
            label="跟进类型"
            v-hasPerm="['case:query:eventTypes']"
            prop="eventTypes"
          >
            <el-select
              v-model="queryParams.eventTypes"
              clearable
              multiple
              fit-input-width
              @change="delayedHandleQuery"
              placeholder="全部"
              class="!w-[155px]"
            >
              <el-option
                v-for="value in Object.entries(eventTypeNameMap)"
                :key="value[0]"
                :label="value[1]"
                :value="value[0]"
              />
            </el-select>
          </el-form-item>
          <el-form-item
            label="跟进时间"
            v-hasPerm="['case:query:dateTimeRange']"
          >
            <el-date-picker
              class="!w-[200px]"
              v-model="dateTimeRange"
              type="daterange"
              range-separator="~"
              start-placeholder="开始时间"
              end-placeholder="截止时间"
              value-format="YYYY-MM-DD"
              :shortcuts="shortcuts"
              @change="handleQuery(true)"
            />
          </el-form-item>
        </div>
        <div v-if="!collapsedSearchForm">
          <el-form-item
            label="案源方"
            v-hasPerm="['case:query:clientIds']"
            prop="clientIds"
          >
            <el-select
              v-model="queryParams.clientIds"
              placeholder="全部"
              filterable
              clearable
              multiple
              class="!w-[150px]"
              @change="handleQuery"
            >
              <el-option
                v-for="item in clientList"
                :key="item.id"
                :label="`${item.name ? item.name : '未设置'}（${
                  item.count
                }案）`"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
          <el-form-item
            label="提交账号"
            v-hasPerm="['case:query:lawyerAccountIds']"
            prop="lawyerAccountIds"
          >
            <el-select
              v-model="queryParams.lawyerAccountIds"
              filterable
              clearable
              multiple
              fit-input-width
              placeholder="全部"
              @change="delayedHandleQuery"
              class="!w-[180px]"
            >
              <el-option
                v-for="item in lawyerAccountList"
                :key="item.id"
                :label="`${item.name ? item.name : '未设置'}（${
                  item.count
                }案）`"
                :value="item.id ? item.id : -1"
              />
            </el-select>
          </el-form-item>
          <el-form-item
            label="交接律师"
            v-hasPerm="['case:query:fromLawyerIds']"
            prop="fromLawyerIds"
            v-if="viewPanel.includes('分案')"
          >
            <el-select
              v-model="queryParams.fromLawyerIds"
              filterable
              clearable
              multiple
              fit-input-width
              placeholder="全部"
              @change="delayedHandleQuery"
              class="!w-[180px]"
            >
              <el-option
                v-for="item in fromLawyerList"
                :key="item.id"
                :label="`${item.name ? item.name : '未设置'}（${
                  item.count
                }案）`"
                :value="item.id ? item.id : -1"
              />
            </el-select>
          </el-form-item>
          <el-form-item
            label="批次模板"
            v-hasPerm="['case:query:sueTplIds']"
            prop="sueTplIds"
          >
            <el-select
              v-model="queryParams.sueTplIds"
              filterable
              clearable
              multiple
              v-hasPerm="['case:query:sensitive']"
              fit-input-width
              @change="delayedHandleQuery"
              placeholder="全部"
              class="!w-[300px]"
            >
              <el-option
                v-for="item in sueTplList"
                :key="item.id"
                :label="`${item.name ? item.name : '未设置'}（${
                  item.count
                }案）`"
                :value="item.id ? item.id : -1"
              />
            </el-select>
          </el-form-item>
        </div>
        <div v-if="!collapsedSearchForm">
          <el-form-item
            label="省份"
            v-hasPerm="['case:query:provinces']"
            prop="provinces"
          >
            <el-select
              v-model="queryParams.provinces"
              filterable
              clearable
              multiple
              fit-input-width
              placement="right-start"
              @change="delayedHandleQuery"
              placeholder="全部"
              class="!w-[250px]"
            >
              <el-option
                v-for="item in provinceList"
                :key="item.name"
                :label="`${item.name ? item.name : '未设置'}（${
                  item.count
                }案）`"
                :value="item.name ? item.name : '未设置'"
              />
            </el-select>
          </el-form-item>
          <el-form-item
            label="城市(区号)"
            v-hasPerm="['case:query:areaCodes']"
            prop="areaCodes"
          >
            <el-select
              v-model="queryParams.areaCodes"
              filterable
              clearable
              multiple
              fit-input-width
              placement="right-start"
              @change="delayedHandleQuery"
              placeholder="全部"
              class="!w-[250px]"
            >
              <el-option
                v-for="item in areaCodeList"
                :key="item.name"
                :label="`${item.name} / ${
                  item.alias ? item.alias : '未设置'
                }（${item.count}案）`"
                :value="item.name ? item.name : '未设置'"
              />
            </el-select>
          </el-form-item>
        </div>
        <div v-if="!collapsedSearchForm">
          <el-form-item
            label="案件状态"
            v-hasPerm="['case:query:stateIds']"
            prop="stateIds"
          >
            <el-select
              v-model="queryParams.stateIds"
              filterable
              clearable
              multiple
              fit-input-width
              @change="delayedHandleQuery"
              placeholder="全部"
              class="!w-[200px]"
            >
              <el-option
                v-for="item in caseStateList"
                :key="item.id"
                :label="`${item.name}（${item.count}案）`"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
          <el-form-item
            v-if="viewPanel.includes('立案')"
            label="RPA提交状态"
            v-hasPerm="['case:query:submitStates']"
            prop="submitStates"
          >
            <el-select
              v-model="queryParams.submitStates"
              filterable
              clearable
              multiple
              fit-input-width
              @change="delayedHandleQuery"
              placeholder="全部"
              class="!w-[200px]"
            >
              <el-option
                v-for="item in submitStateList"
                :key="item.id"
                :label="`${item.name ? item.name : '未设置'}（${
                  item.count
                }案）`"
                :value="item.name ? item.name : '未设置'"
              />
            </el-select>
          </el-form-item>
          <el-form-item
            label="立案平台状态"
            v-hasPerm="['case:query:platformStates']"
            prop="platformStates"
          >
            <el-select
              v-model="queryParams.platformStates"
              filterable
              clearable
              multiple
              fit-input-width
              @change="delayedHandleQuery"
              placeholder="全部"
              class="!w-[200px]"
            >
              <el-option
                v-for="item in platformStateList"
                :key="item.id"
                :label="`${item.name ? item.name : '未设置'}（${
                  item.count
                }案）`"
                :value="item.name ? item.name : '未设置'"
              />
            </el-select>
          </el-form-item>
        </div>
        <div v-if="!collapsedSearchForm && viewPanel.includes('标注')">
          <el-form-item
            label="不予立案分类"
            v-hasPerm="['case:query:labelKeys']"
            prop="labelKeys"
          >
            <el-select
              v-model="queryParams.labelKeys"
              filterable
              clearable
              multiple
              fit-input-width
              @change="delayedHandleQuery"
              placeholder="全部"
              class="!w-[250px]"
            >
              <el-option
                v-for="item in labelKeyQueryList"
                :key="item.name"
                :label="`${item.name ? item.name : '未设置'}（${
                  item.count
                }案）`"
                :value="item.name ? item.name : '未设置'"
              />
            </el-select>
          </el-form-item>

          <el-form-item
            label="不予立案原因"
            v-hasPerm="['case:query:labelValues']"
            prop="labelValues"
          >
            <el-select
              v-model="queryParams.labelValues"
              filterable
              clearable
              multiple
              fit-input-width
              @change="delayedHandleQuery"
              placeholder="全部"
              class="!w-[250px]"
            >
              <el-option
                v-for="item in labelValueQueryList"
                :key="item.name"
                :label="`${item.name ? item.name : '未设置'}（${
                  item.count
                }案）`"
                :value="item.name ? item.name : '未设置'"
              />
            </el-select>
          </el-form-item>
        </div>
        <div v-if="!collapsedSearchForm">
          <el-form-item>
            <el-button @click="handleQuery(false)">
              <i-ep-refresh />
              刷新
            </el-button>
            <el-button @click="resetQuery">
              <i-ep-close />
              重置
            </el-button>
          </el-form-item>
        </div>
        <div align="center">
          <el-icon
            v-if="collapsedSearchForm"
            title="点击展开更多搜索方式"
            @click="collapseSearchForm()"
          >
            <ArrowDown />
          </el-icon>
          <el-icon
            v-else
            title="点击收缩更多搜索方式"
            @click="collapseSearchForm()"
          >
            <ArrowUp />
          </el-icon>
        </div>
      </el-form>
    </div>

    <el-card shadow="never" class="table-container">
      <template #header>
        <div
          class="page-button-div"
          :style="{
            padding: viewPanel.some((item) =>
              ['分案', '退案', '立案'].includes(item)
            )
              ? '10px'
              : 0,
          }"
        >
          <div
            v-show="viewPanel.some((item) => ['分案'].includes(item))"
            style="display: inline-block; margin-right: 12px"
          >
            <el-button
              type="primary"
              :disabled="items.length === 0"
              @click="openDispatchDialog()"
            >
              <i-ep-switch />
              分案
            </el-button>
            <el-button
              type="info"
              :disabled="items.length === 0"
              @click="openUpdateStatusDialog()"
            >
              <i-ep-switch />
              改状态
            </el-button>
          </div>
          <el-button
            type="danger"
            v-show="viewPanel.some((item) => ['退案'].includes(item))"
            :disabled="items.length === 0"
            @click="openSendbackCaseDialog({}, true)"
            style="margin-right: 12px"
          >
            <i-ep-switch />
            批量退案
          </el-button>
          <div v-show="viewPanel.some((item) => ['立案'].includes(item))">
            <el-button
              type="warning"
              :disabled="items.length === 0"
              @click="openSubmitDialog(true)"
            >
              <i-ep-switch />
              直接提交
            </el-button>
            <el-button
              type="warning"
              :disabled="items.length === 0"
              @click="openSubmitDialog(false)"
            >
              <i-ep-switch />
              预览提交
            </el-button>
          </div>
          <el-text
            v-if="items.length > 0"
            style="margin-left: 10px; white-space: nowrap"
          >
            已选中
            <span style="color: #409eff">{{ items.length }}</span> 案
          </el-text>
          <div v-if="items.length > 0" style="display: inline; overflow: auto">
            <el-input
              type="warning"
              v-model="oppositeSelectionStr"
              style="width: 150px; margin-right: 5px; margin-left: 5px"
              placeholder="反选"
              @keyup.enter="handleOppositeSelection"
            />
            <el-tag
              closable
              v-for="(tag, index) in oppositeSelections"
              :key="index"
              @close="removeOppositeSelection(index)"
              style="margin-right: 5px"
            >
              {{ tag.name }} ({{ tag.count }})
            </el-tag>
          </div>
        </div>
      </template>
      <el-table
        ref="dataTableRef"
        v-loading="loading"
        :data="caseList"
        highlight-current-row
        :max-height="tableHeight"
        border
        @selection-change="handleSelectionChange"
        @sort-change="handleSortChangeCustom"
      >
        <el-table-column
          v-if="
            viewPanel.some((item) => ['分案', '立案', '退案'].includes(item))
          "
          type="selection"
          align="center"
          width="40"
        />
        <el-table-column
          label="序号"
          type="index"
          align="center"
          min-width="60"
          fixed="left"
        />
        <el-table-column
          label="案件ID"
          align="center"
          prop="id"
          min-width="100"
          fixed="left"
          sortable="custom"
          v-if="!viewPanel.includes('巡案')"
        />
        <el-table-column
          label="律师"
          align="center"
          prop="lawyer"
          width="80"
          fixed="left"
          sortable="custom"
          v-if="!viewPanel.includes('巡案')"
        />

        <el-table-column
          label="案源方"
          align="center"
          prop="client"
          min-width="80"
          fixed="left"
          v-if="viewPanel.includes('立案') || viewPanel.includes('分案')"
        />
        <el-table-column
          label="被告"
          align="center"
          :width="viewPanel.includes('简洁') ? 100 : 180"
          fixed="left"
        >
          <template #default="scope">
            <div>
              <span style="margin-left: 10px; font-weight: bold">{{
                scope.row.borrowerName
              }}</span>
              <span v-if="!viewPanel.includes('简洁')">
                <span style="margin-left: 10px">{{ scope.row.sex }}</span>
                <span style="margin-left: 10px"
                  >{{
                    new Date().getFullYear() -
                    new Date(scope.row.birthDate).getFullYear()
                  }}岁</span
                >
              </span>
            </div>
            <div v-if="!viewPanel.includes('简洁')">
              <span style="margin-left: 10px; font-size: 14px">{{
                scope.row.idCardNumber
              }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column
          label="法院"
          align="center"
          min-width="150"
          fixed="left"
          prop="courtShortName"
          sortable="custom"
        >
          <template #default="scope">
            <div>
              <span style="margin-left: 10px; font-weight: bold">{{
                scope.row.courtShortName
              }}</span>
            </div>
            <div v-if="!viewPanel.includes('简洁')">
              <span style="margin-left: 10px; font-size: 14px">
                {{ scope.row.province }} / {{ scope.row.city }}
              </span>
            </div>
          </template>
        </el-table-column>
        <el-table-column
          v-if="!viewPanel.includes('简洁')"
          label="办案日志"
          align="center"
          min-width="600"
        >
          <template #header>
            <span>办案日志</span>
            <el-tooltip
              content="双击或者点击箭头添加有效跟进记录"
              placement="top"
              v-if="viewPanel.includes('标注')"
            >
              <el-icon style="margin-left: 10px">
                <Warning />
              </el-icon>
            </el-tooltip>
          </template>
          <template #default="scope">
            <div
              v-if="scope.row.followRecords"
              style="max-height: 150px; overflow: auto"
              align="left"
            >
              <el-timeline :item-spacing="5">
                <el-timeline-item
                  v-for="item in scope.row.followRecords"
                  :key="item.id"
                  :timestamp="item.followTime"
                  placement="top"
                  @mouseenter="isLogHovering = item.id"
                  @mouseleave="isLogHovering = undefined"
                  @dblclick="openAddEffectiveActionDialog(scope.row, item)"
                >
                  <div style="display: flex; white-space: pre-line">
                    <div>
                      <span style="color: gray"
                        >[{{ eventTypeNameMap[item.eventType] }}
                        {{
                          item.createUserName ? " " + item.createUserName : ""
                        }}]</span
                      >
                      {{ item.content }}
                    </div>
                    <div
                      style="
                        position: absolute;
                        top: 1px;
                        left: 155px;
                        cursor: pointer;
                      "
                      v-if="
                        viewPanel.includes('标注') && isLogHovering === item.id
                      "
                      v-hasPerm="['case:admin:label:all']"
                    >
                      <el-icon
                        title="点击添加为有效跟进记录"
                        @click="openAddEffectiveActionDialog(scope.row, item)"
                      >
                        <DArrowRight />
                      </el-icon>
                    </div>
                  </div>
                </el-timeline-item>
              </el-timeline>
            </div>
            <div v-else>无跟进记录</div>
          </template>
        </el-table-column>
        <el-table-column
          v-if="viewPanel.includes('标注')"
          label="有效跟进"
          align="center"
          min-width="150"
        >
          <template #default="scope">
            <div
              v-if="scope.row.effectiveActions"
              style="max-height: 150px; overflow: auto"
              align="left"
            >
              <el-timeline>
                <el-timeline-item
                  v-for="item in scope.row.effectiveActions"
                  :key="item.id"
                  :timestamp="item.actionTime"
                  placement="top"
                  @mouseenter="isActionHovering = item.id"
                  @mouseleave="isActionHovering = undefined"
                >
                  <div style="display: flex">
                    <div>
                      <span
                        style="
                          margin-right: 5px;
                          font-size: 14px;
                          font-weight: bold;
                        "
                        >[ {{ item.remark }} ]</span
                      >{{ item.content }}
                    </div>
                    <div
                      style="position: absolute; top: 0; right: 0; padding: 0"
                      v-if="isActionHovering === item.id"
                      v-hasPerm="['case:admin:label:all']"
                    >
                      <el-icon @click="handleDeleteEffectiveAction(item)">
                        <Close />
                      </el-icon>
                    </div>
                  </div>
                </el-timeline-item>
              </el-timeline>
            </div>
            <div v-else>未标记有效跟进</div>
          </template>
        </el-table-column>
        <el-table-column
          label="案件标签"
          align="center"
          v-if="viewPanel.includes('标注')"
        >
          <template #header>
            <span>案件标签</span>
            <el-tooltip content="点击添加标签类别" placement="top">
              <el-icon
                style="float: right; margin-left: 10px"
                @click="openAddCategoryDialog()"
              >
                <Plus />
              </el-icon>
            </el-tooltip>
          </template>

          <el-table-column
            v-for="cat in existingLabelCategories"
            :key="cat.id"
            :label="cat.name"
            align="center"
            min-width="150"
          >
            <template #default="scope">
              <div
                v-if="
                  scope.row.labels && scope.row.labels.hasOwnProperty(cat.name)
                "
                style="max-height: 150px; overflow: auto"
                align="center"
              >
                <div
                  v-for="label in scope.row.labels[cat.name]"
                  :key="label.id"
                >
                  <span
                    style="
                      margin-left: 10px;
                      font-size: 16px;
                      font-weight: bold;
                    "
                    >{{ label.labelKey }}</span
                  >
                  <el-icon
                    @click="handleDeleteLabel(label)"
                    style="margin-left: 10px"
                    v-hasPerm="['case:admin:label:all']"
                  >
                    <Close />
                  </el-icon>
                  <div v-if="label.labelValue">
                    <span style="margin-left: 10px">{{
                      label.labelValue
                    }}</span>
                  </div>
                  <div v-if="label.remark">
                    <span
                      style="margin-left: 10px; font-size: 14px; color: #808080"
                      >{{ label.remark }}</span
                    >
                  </div>
                </div>
                <div>
                  <el-icon
                    v-if="cat.multipleKey"
                    @click="openAddDialog(scope.row, cat.name)"
                    style="margin-top: 10px; margin-left: 5px"
                    v-hasPerm="['case:admin:label:all']"
                  >
                    <Plus />
                  </el-icon>
                </div>
              </div>
              <div v-else>
                <el-icon
                  @click="openAddDialog(scope.row, cat.name)"
                  v-hasPerm="['case:admin:label:all']"
                >
                  <Plus />
                </el-icon>
              </div>
            </template>
          </el-table-column>
        </el-table-column>
        <el-table-column
          label="案件状态"
          align="center"
          prop="state"
          min-width="100"
          v-if="!viewPanel.includes('标注')"
        />
        <el-table-column
          label="提交状态"
          align="center"
          prop="submitState"
          min-width="100"
          v-if="viewPanel.includes('立案')"
        />
        <el-table-column
          label="立案平台状态"
          align="center"
          prop="platformState"
          min-width="100"
          v-if="viewPanel.includes('立案')"
        />
        <el-table-column
          label="诉讼模板"
          align="center"
          prop="sueTpl"
          min-width="100"
          v-if="viewPanel.includes('立案')"
        />
        <el-table-column
          label="证据材料"
          prop="caseMaterials"
          width="340"
          align="center"
          v-if="!viewPanel.includes('简洁')"
        >
          <template #default="scope">
            <div
              style="max-height: 150px; padding: 10px; overflow: auto"
              align="left"
              v-element-visibility="
                (state:any) => handleMaterialsVisibility(state, scope)
              "
            >
              <div v-if="scope.row.caseMaterials">
                <div
                  style="display: block"
                  v-for="material in scope.row.caseMaterials.complaintDocs"
                  :key="material.id"
                >
                  <el-link
                    style="white-space: nowrap"
                    :icon="Document"
                    type="primary"
                    target="_blank"
                    :href="material.fullpath"
                    >{{ material.filename }}
                  </el-link>
                </div>

                <div
                  style="margin-top: 10px"
                  v-if="scope.row.caseMaterials && !viewPanel.includes('简洁')"
                >
                  <el-divider style="margin: 5px" />
                  <div
                    style="display: block"
                    v-for="material in scope.row.caseMaterials.identityDocs"
                    :key="material.id"
                  >
                    <el-link
                      style="white-space: nowrap"
                      :icon="Document"
                      type="primary"
                      target="_blank"
                      :href="material.fullpath"
                      >{{ material.filename }}
                    </el-link>
                  </div>
                </div>

                <div
                  style="margin-top: 10px"
                  v-if="scope.row.caseMaterials && !viewPanel.includes('简洁')"
                >
                  <el-divider style="margin: 5px" />
                  <div
                    style="display: block"
                    v-for="material in scope.row.caseMaterials.evidenceDocs"
                    :key="material.id"
                  >
                    <el-link
                      style="white-space: nowrap"
                      :icon="Document"
                      type="primary"
                      target="_blank"
                      :href="material.fullpath"
                      >{{ material.filename }}
                    </el-link>
                  </div>
                </div>

                <div
                  style="margin-top: 10px"
                  v-if="scope.row.caseMaterials && !viewPanel.includes('简洁')"
                >
                  <el-divider style="margin: 5px" />
                  <div
                    style="display: block"
                    v-for="material in scope.row.caseMaterials.otherDocs"
                    :key="material.id"
                  >
                    <el-link
                      style="white-space: nowrap"
                      :icon="Document"
                      type="primary"
                      target="_blank"
                      :href="material.fullpath"
                      >{{ material.filename }}
                    </el-link>
                  </div>
                </div>
              </div>
              <div v-else>加载中...</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column
          label="案件附件"
          align="center"
          prop="caseAttachments"
          min-width="200"
          v-if="!viewPanel.includes('简洁')"
        >
          <template #default="scope">
            <div
              v-if="
                scope.row.caseAttachments?.length ||
                scope.row.otherAttachments?.length
              "
              style="max-height: 150px; overflow: auto"
              align="left"
            >
              <template v-if="scope.row.caseAttachments?.length">
                <div
                  style="display: block"
                  v-for="material in scope.row.caseAttachments"
                  :key="material.id"
                >
                  <el-link
                    style="white-space: nowrap"
                    :icon="Document"
                    type="primary"
                    target="_blank"
                    :href="material.fullpath"
                    >{{ material.filename }}
                  </el-link>
                </div>
              </template>
              <template v-if="scope.row.otherAttachments?.length">
                <div
                  style="display: block"
                  v-for="material2 in scope.row.otherAttachments"
                  :key="material2.id"
                >
                  <el-link
                    style="white-space: nowrap"
                    :icon="Document"
                    type="primary"
                    target="_blank"
                    :href="material2.url"
                    >{{ material2.type }}
                  </el-link>
                </div>
              </template>
            </div>
            <div v-else>-</div>
          </template>
        </el-table-column>
        <el-table-column
          v-hasPerm="['case:fee:view']"
          label="缴费录入"
          align="center"
          prop="fees"
          min-width="300"
          v-if="!viewPanel.includes('简洁')"
        >
          <template #default="scope">
            <div>
              <div v-if="scope.row.fees" class="fee-list-wrapper">
                <div class="list" v-for="fee in scope.row.fees" :key="fee.id">
                  <div class="bullet">
                    <div class="bullet-dot-style">•</div>
                  </div>
                  <div class="list-content">
                    <el-text
                      class="case-fee-item"
                      type="primary"
                      @click="openFeeDialog(scope.row, fee)"
                    >
                      {{ `[${fee.feeType}]-[${fee.feePaymentDate}]` }}
                      <span v-if="fee.feeStatus == '已缴费'">{{
                        `-[${fee.feeAmount}元]`
                      }}</span>
                    </el-text>
                    <el-button
                      v-hasPerm="['case:fee:delete']"
                      type="danger"
                      :icon="Delete"
                      link
                      @click="handleDeleteFee(fee)"
                    />
                  </div>
                </div>
              </div>
              <el-button
                type="primary"
                :icon="CirclePlus"
                size="small"
                class="fee-add-btn"
                v-hasPerm="['case:fee:add']"
                @click="openFeeDialog(scope.row)"
                >新增
              </el-button>
            </div>
          </template>
        </el-table-column>
        <el-table-column
          label="退案登记"
          align="center"
          prop="opsSendbackCases"
          min-width="200"
          v-if="!viewPanel.includes('简洁')"
        >
          <template #default="scope">
            <div align="left" v-if="scope.row.opsSendbackCases">
              <el-timeline :item-spacing="5">
                <el-timeline-item
                  placement="top"
                  v-for="(sendbackCase, index) in scope.row.opsSendbackCases"
                  :key="index"
                  :timestamp="sendbackCase.sendbackDate"
                >
                  <span style="font-size: 12px">{{ sendbackCase.type }}</span>
                  <span
                    v-if="sendbackCase.remark"
                    style="font-size: 12px; color: gray"
                    >: {{ sendbackCase.remark }}</span
                  >
                  <div
                    style="position: absolute; top: 0; right: 10px; padding: 0"
                  >
                    <el-icon @click="handleDeleteSendbackCase(sendbackCase.id)">
                      <Close />
                    </el-icon>
                  </div>
                </el-timeline-item>
              </el-timeline>
            </div>
            <div>
              <el-icon @click="openSendbackCaseDialog(scope.row, false)">
                <Plus />
              </el-icon>
            </div>
          </template>
        </el-table-column>
        <el-table-column
          label="原告"
          align="center"
          prop="spvName"
          min-width="150"
        />
        <el-table-column
          label="本息总和"
          align="center"
          prop="sueDebtTotalAmount"
          min-width="100"
        />
        <el-table-column
          label="资产数量"
          align="center"
          prop="assetCount"
          min-width="100"
        />
        <el-table-column
          label="案号"
          align="center"
          prop="caseNumbersInfo"
          min-width="100"
          v-if="!viewPanel.includes('简洁') && !viewPanel.includes('标注')"
        />
        <el-table-column
          label="最新跟进时间"
          align="center"
          prop="lastFollowTime"
          min-width="170"
          sortable="custom"
          v-if="!viewPanel.includes('简洁')"
        />
      </el-table>
      <pagination
        v-if="total > 0"
        :layout="
          hasPerm(['case:query:pagination'])
            ? 'total, prev, pager, next, sizes'
            : 'total, prev, pager, next'
        "
        v-model:total="total"
        small
        :page-sizes="[10, 50, 100, 200, 500, 1000]"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        @pagination="handleQuery"
      />
    </el-card>
    <el-dialog
      v-model="dialogAddCategory.visible"
      :title="dialogAddCategory.title"
      width="500px"
      @close="closeAddCategoryDialog"
    >
      <el-form
        ref="addCategoryFormRef"
        :model="formAddCategoryData"
        :rules="rulesAddCategory"
        label-width="120px"
      >
        <el-form-item label="标签类别" prop="name">
          <el-input v-model="formAddCategoryData.name" />
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="handleAddCategory">确 定</el-button>
          <el-button @click="closeAddCategoryDialog">取 消</el-button>
        </div>
      </template>
    </el-dialog>
    <effective-action-dialog
      v-model:visible="dialogEffectiveAction.visible"
      :title="dialogEffectiveAction.title"
      :record="formEffectiveActionData"
      :labels="effectiveActionRemarkList"
      :rowOperating="rowOperating"
    />
    <el-dialog
      v-model="dialog.visible"
      :title="dialog.title"
      width="500px"
      @close="closeDialog"
    >
      <el-form
        ref="labelFormRef"
        :model="formData"
        :rules="rulesForm"
        label-width="120px"
      >
        <el-form-item label="标签分类" prop="category">
          <el-select
            v-model="formData.category"
            disabled
            fit-input-width
            @change="reloadLabelOptions(formData.category)"
            placeholder="请选择或输入分类"
          >
            <el-option
              v-for="item in existingLabelCategories"
              :key="item.name"
              :label="item.name"
              :value="item.name"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="标签名" prop="labelKey">
          <el-select
            v-model="formData.labelKey"
            filterable
            clearable
            allow-create
            :multiple="formData.multipleKey != null && formData.multipleKey > 0"
            fit-input-width
            default-first-option
            @change="updateLabelOptions()"
            placeholder="请选择或输入分类"
          >
            <el-option
              v-for="item in labelKeyList"
              :key="item"
              :label="item"
              :value="item"
            />
          </el-select>
        </el-form-item>
        <el-form-item
          v-if="formData.hasValue && formData.hasValue > 0"
          label="标签值"
          prop="labelValue"
        >
          <el-select
            v-model="formData.labelValue"
            filterable
            clearable
            allow-create
            default-first-option
            fit-input-width
            @change="updateLabelOptions()"
            placeholder="请选择或输入原因"
          >
            <el-option
              v-for="item in labelValueList"
              :key="item"
              :label="item"
              :value="item"
            />
          </el-select>
        </el-form-item>
        <el-form-item
          v-if="formData.hasRemark && formData.hasRemark > 0"
          label="备注"
          prop="remark"
        >
          <el-input
            type="textarea"
            v-model="formData.remark"
            placeholder="请输入备注"
            maxlength="100"
            :rows="3"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="handleSubmit">确 定</el-button>
          <el-button @click="closeDialog">取 消</el-button>
        </div>
      </template>
    </el-dialog>

    <el-dialog
      v-hasPerm="['case:admin:dispatch']"
      v-model="dialogDispatchVisible"
      title="分案预览（选择律师、更新呼叫坐席）"
      width="600px"
      @close="closeDispatchDialog"
    >
      <el-form
        :inline="true"
        ref="dispatchCaseFormRef"
        :model="dispatchCaseFormData"
        :rules="rulesFormDispatch"
      >
        <el-form-item label="律师" prop="toLawyerId">
          <el-select
            v-model="dispatchCaseFormData.toLawyerId"
            filterable
            fit-input-width
            placeholder="请选择律师"
            class="!w-[200px]"
          >
            <el-option
              v-for="item in dispatchLawyerList"
              :key="item.id"
              :label="`${item.name ? item.name : '未设置'}（${item.count}案）`"
              :value="item.id ? item.id : -1"
            />
          </el-select>

          <div style="margin-left: 10px">
            <el-button type="primary" @click="handleDispatchCaseSubmit"
              >确 定
            </el-button>
            <el-button @click="closeDispatchDialog">取 消</el-button>
          </div>
        </el-form-item>
        <el-table
          :data="dispatchCaseFormData.seatStatistics"
          max-height="500"
          border
          @selection-change="handleAreaCodeSelectionChange"
        >
          <el-table-column
            label="坐席分配策略"
            align="center"
            prop="projectAlias"
            min-width="100"
          />
          <el-table-column
            label="区号"
            align="center"
            prop="areaCode"
            min-width="100"
          />
          <el-table-column
            label="城市"
            align="center"
            prop="areaCodeFullname"
            min-width="150"
          />
          <el-table-column
            label="案件量"
            align="center"
            prop="count"
            min-width="70"
          />
          <el-table-column
            label="更新坐席"
            type="selection"
            align="center"
            min-width="50"
          />
        </el-table>
        <el-table
          style="margin-top: 20px"
          :data="dispatchCaseFormData.caseStatistics"
          max-height="500"
          border
          :span-method="typeSpanMethod"
        >
          <el-table-column
            label="统计类型"
            align="center"
            prop="type"
            min-width="100"
          />
          <el-table-column
            label="统计指标"
            align="center"
            prop="name"
            min-width="100"
          />
          <el-table-column
            label="案件量"
            align="center"
            prop="count"
            min-width="50"
          />
        </el-table>
      </el-form>
    </el-dialog>
    <el-dialog
      v-hasPerm="['case:admin:dispatch']"
      v-model="dialogUpdateStatus.visible"
      :title="dialogUpdateStatus.title"
      width="600px"
      @close="closeUpdateStatusDialog"
    >
      <el-form
        :inline="true"
        ref="updateStatusFormRef"
        :model="formUpdateStatusData"
        :rules="rulesUpdateStatus"
      >
        <el-form-item label="案件状态" prop="statusId">
          <el-select
            v-model="formUpdateStatusData.statusId"
            filterable
            fit-input-width
            placeholder="请选择案件状态"
            class="!w-[200px]"
          >
            <el-option
              v-for="item in originalCaseStatusList"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>

          <div style="margin-left: 10px">
            <el-button type="primary" @click="handleUpdateStatus"
              >确 定
            </el-button>
            <el-button @click="closeUpdateStatusDialog">取 消</el-button>
          </div>
        </el-form-item>
      </el-form>
    </el-dialog>

    <!-- 缴费记录弹窗 -->
    <fee-dialog
      v-model:visible="feeDialog.visible"
      :title="feeDialog.title"
      :record="feeDialog.record"
      :disableCaseInput="true"
      :handleSuccess="handleFeeDialogSuccess"
      :handleClose="handleFeeDialogClose"
    />

    <el-dialog
      v-model="dialogSendbackCase.visible"
      :title="dialogSendbackCase.title"
      width="600px"
      @close="closeSendbackCaseDialog"
    >
      <el-form
        ref="sendbackCaseFormRef"
        :model="sendbackCaseFormData"
        :rules="rulesSendbackCase"
      >
        <el-form-item label="退案日期" prop="sendbackDate">
          <el-date-picker
            v-model="sendbackCaseFormData.sendbackDate"
            type="date"
            placeholder="请选择退案日期"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="类型" prop="type">
          <el-select
            v-model="sendbackCaseFormData.type"
            filterable
            fit-input-width
            default-first-option
            allow-create
            placeholder="请选择退案类型"
            class="!w-[200px]"
          >
            <el-option
              v-for="item in sendbackCaseTypeList"
              :key="item.id"
              :label="item.name"
              :value="item.name ? item.name : ''"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input
            type="textarea"
            v-model="sendbackCaseFormData.remark"
            placeholder="请输入备注"
            maxlength="100"
            :rows="3"
          />
        </el-form-item>
        <div style="margin-left: 10px">
          <el-button type="primary" @click="handleAddSendbackCase()"
            >确 定
          </el-button>
          <el-button @click="closeSendbackCaseDialog">取 消</el-button>
        </div>
      </el-form>
    </el-dialog>
  </div>
</template>

<style scoped>
.page-button-div {
  display: flex;
  justify-content: flex-start;
}

.tag {
  display: inline-block;
  padding: 5px;
  margin-right: 5px;
  margin-bottom: 5px;
  cursor: pointer;
  border: 1px solid #ccc;
}

.el-timeline-item {
  position: relative;
  padding-bottom: 0;
}

.el-timeline-item__timestamp.is-top {
  padding-top: 2px;
  margin-bottom: 0;
  color: #67c23a;
}

.fee-list-wrapper {
  max-height: 150px;
  overflow: hidden auto;
}

.list {
  position: relative;
  display: flex;
  align-items: baseline;
  padding: 0 2px;
  margin: 0 -2px;
  font-size: 16px;
  line-height: 1.8;
}

.bullet {
  height: 20px;
  padding-left: 4px;
  font-size: 16px;
  line-height: 26px;
  color: #4c88ff;
}

.list-content {
  display: flex;
  flex: 1 1 0;
  flex-direction: row;
  min-width: 1px;
}

.case-fee-item {
  flex: 1;
  padding-left: 12px;
  overflow: hidden;
  text-align: start;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
}

.fee-add-btn {
  margin-top: 8px;
}

.el-card {
  --el-card-border-color: var(--el-border-color-light);
  --el-card-border-radius: 4px;
  --el-card-padding: 0;
  --el-card-bg-color: var(--el-fill-color-blank);
}

:deep(.el-card__header) {
  border-bottom: unset;
}

.el-card__body {
  padding: 0;
}
</style>
