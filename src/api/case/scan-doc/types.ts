import { UploadUserFile } from "element-plus";

export interface IFileSearch extends PageQuery {
  pageNum: number;
  pageSize: number;
  keywords?: string | undefined;
  idStart?: number | undefined;
  idEnd?: number | undefined;

  hasCaseNumber?: string;
  hasCaseId?: string;
  feeType?: string;
  isFeePayed?: any;
  docTypes?: any;
  state?: string;
  createUserName?: string | undefined;
  lastEditUserName?: string | undefined;
  dateTimeRange?: string | undefined;
  startTime?: string | undefined;
  endTime?: string | undefined;
  updateTimeRange?: string | undefined;
  updateStartTime?: string | undefined;
  updateEndTime?: string | undefined;
}

export interface IFileInfo extends IFileForm, IAutoNoticeInfo {
  id?: number;
  idStart?: number;
  idEnd?: number;
  filename?: string;
  pages?: string;
  ossKey?: string;
  url?: string;
  state?: string;
  opsFeeType?: string;
  scanTime?: string;
  createTime?: string;
  updateTime?: string;
  createUserId?: number;
  createUserName?: string;
  lastEditUserId?: number;
  lastEditUserName?: string;
}

// 录入表单信息
export interface IFileForm {
  caseId?: number;
  caseLawyer?: string;
  court?: string;
  plaintiff?: string;
  defendant?: string;
  caseNumber?: string;
  executor?: string;
  executorIdentity?: string;
  executorPhone?: string;
  feeType?: string;
  isFeePayed?: any;
  feeAmount?: number;
  courtTime?: string;
  remark?: string;
  docTypes?: string[];
  hasCaseDetail?: boolean;
}

// 附件信息
export interface IAttachment extends UploadUserFile {
  id?: number;
  type?: string;
  ossKey?: string;
}

// 自动提取的关键信息
export interface IAutoNoticeInfo {
  entities?: string[];
  ocrText?: string;
  ocrCaseNumber?: string;
  ocrPerson?: string;
  ocrCourt?: string;
  ocrPlaintiff?: string;
  ocrPredictedCaseId?: number;
  ocrPredictedDefendantName?: string;
  ocrPredictedLawyerName?: string;
  ocrPredictedCourt?: string;
}

export interface TagWithTooltip {
  tooltip?: string;
  content: string;
}
