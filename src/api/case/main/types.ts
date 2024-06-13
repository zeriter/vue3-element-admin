import { FeePaymentVO } from "../../fee/types";
import { OpsSendbackCaseVO } from "../sendback-mail/types";

export interface CasePageQuery extends PageQuery {
  keywords?: string;
  keywordsFollowup?: string;
  eventRecordMethod?: number;
  eventTypes?: number[];
  spvIds?: string[];
  lawyerIds?: number[];
  lawyerAccountIds?: number[];
  fromLawyerIds?: number[];
  batchIds?: number[];
  clientIds?: number[];
  stateIds?: string[];
  sueTplIds?: number[];
  submitStates?: string[];
  platformStates?: string[];
  courtIds?: number[];
  followStartTime?: string;
  followEndTime?: string;
  rpaPlatformUpdateStartTime?: string;
  rpaPlatformUpdateEndTime?: string;
  labelKeys?: string[];
  labelValues?: string[];
  provinces?: string[];
  areaCodes?: string[];

  repayIntentIndex?: string;

  sortProp?: string;
  sortOrder?: string;
}

export interface CaseQuery {
  defendants?: string[];
  courts?: string[];
}

export type CasePageResult = PageResult<CasePageVO[]>;

export interface CasePageVO {
  id?: number;
  lawyerId?: number;
  lawyer?: string;
  client?: string;
  spvName?: string;
  sueTpl?: string;
  courtShortName?: string;
  ccProjectAlias?: string;
  areaCode?: string;
  areaCodeFullname?: string;
  assetCount?: number;
  borrowerName?: string;
  idCardNumber?: string;
  sex?: string;
  birthDate?: Date | undefined;
  ethnicity?: string;
  province?: string;
  city?: string;
  county?: string;
  state?: string;
  submitLawyerName?: string;
  submitSpvTel?: string;
  submitLawyerTel?: string;
  submitState?: string;
  rpaCaseId?: number;
  platformState?: string;
  caseNumbersInfo?: string;
  lastFollowTime?: Date | undefined;
  lastManuallyFollowTime?: Date | undefined;
  followRecords?: any;

  effectiveActions?: any;
  caseMaterials?: CaseMaterialVO[];
  caseAttachments?: CaseMaterialVO[];
  fees?: FeePaymentVO[];
  opsSendbackCases?: OpsSendbackCaseVO[];

  labels?: any;
  todoNotes?: string;
  mailRequirements?: string;
  mailInfo?: string;
  remarks?: string;
  printSubmissionCount?: number;
  lastPrintSubmissionTime?: Date | undefined;
  sueDate?: Date | undefined;
  overdueBaseAmount?: number;
  overdueInterestStartDate?: Date | undefined;
  overdueDays?: number;
  overdueInterestRate?: number;
  overdueInterestAmount?: number;
  lawyerFeeAmount?: number;
  travelFeeAmount?: number;
  sueDebtTotalAmount?: number;
  sueClaimTotalAmount?: number;
}

export interface CaseBatchVO {
  cases?: CasePageVO[];
  statusId?: string;
}

export interface MaterialVO {
  id: number;
  fullpath: string;
  filename: string;
  createTime?: string;
}

export interface CaseMaterialVO {
  complaintDocs: MaterialVO[];
  identityDocs: MaterialVO[];
  evidenceDocs: MaterialVO[];
  otherDocs: MaterialVO[];
}

export interface RpaCaseVO {
  caseIds?: (number | undefined)[];
  directly?: boolean;
}

export interface AsyncLoadedData {
  caseMaterials: CaseMaterialVO[];
  caseAttachments: CaseMaterialVO[];
  fees: FeePaymentVO[];
  opsSendbackCases: OpsSendbackCaseVO[];
}

export interface BatchDelete {
  caseIds: number[];
  type: string;
  sendbackDate: string;
  remark?: string;
}
