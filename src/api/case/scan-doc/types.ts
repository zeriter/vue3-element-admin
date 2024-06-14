import { UploadUserFile } from "element-plus";

export interface IFileSearch extends PageQuery {
  keywords?: string;
  idStart?: number;
  idEnd?: number;
  startTime?: string;
  endTime?: string;
  hasCaseNumber?: string;
  hasCaseId?: string;
  feeType?: string;
  isFeePayed?: string;
  docTypes?: string[];
  state?: string;
  createUserName?: string;
  lastEditUserName?: string;
  updateStartTime?: string;
  updateEndTime?: string;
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
  isFeePayed?: string;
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
