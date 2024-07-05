import { UploadUserFile } from "element-plus";

export interface IMessageSearch extends PageQuery {
  keywords?: string;
  idStart?: number;
  idEnd?: number;
  hasUrl?: string;
  hasCaseNumber?: string;
  hasCaseId?: string;
  opsFeeType?: string;
  isFeePayed?: string;
  updateUserName?: string;
  infoSource?: string;
  feeLabel?: string;
  phoneName?: string;
  state?: string;
  processType?: string;
  createUserName?: string;
  lastEditUserName?: string;
  startTime?: string;
  endTime?: string;
  updateStartTime?: string;
  updateEndTime?: string;
}

export interface IMessageInfo extends IMessageForm, IAutoNoticeInfo {
  id?: number;
  smsId?: number;
  phoneName?: string;
  phoneNumber?: string;
  receiveTime?: string;
  sendPhoneNumber?: string;
  content?: string;
  state?: string;
  createTime?: string;
  createUserName?: string;
  lastEditUserName?: string;
  attachments?: any;
  tagWithTooltips?: TagWithTooltip[];
}

// 录入表单信息
export interface IMessageForm {
  caseId?: number;
  opsCourtName?: string;
  opsPlaintiff?: string;
  opsDefendant?: string;
  opsCaseNumber?: string;
  opsExecutor?: string;
  opsIdentity?: string;
  opsPhone?: string;
  opsFeeType?: string;
  opsFeeAmount?: number;
  opsCourtTime?: string;
  opsRemark?: string;
  caseLawyer?: string;
  attachments?: IAttachment[];
  isFeePayed?: string;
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
  courtName?: string;
  person?: string;
  caseNumber?: string;
  phone?: string;
  link?: string;
  entities?: string[];

  predictedCaseId?: number;
  predictedCaseLawyerName?: string;
  predictedCasePlaintiffName?: string;
  predictedCaseDefendantName?: string;
  predictedCaseCourtName?: string;
  predictedCaseCourtProvince?: string;
  predictedCaseCourtCity?: string;
}

export interface TagWithTooltip {
  tooltip?: string;
  content: string;
}
