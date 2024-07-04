export interface FeePaymentPageQuery extends PageQuery {
  keywords?: string;
  infoId?: number;
  feeStatus?: string;
  createUserName?: string;
  updateUserName?: string;
  infoSource?: string;
  feeLabel?: string;
  feePaymentDateStart?: string;
  feePaymentDateEnd?: string;
  cutOffDateTimeStart?: string;
  cutOffDateTimeEnd?: string;
}

export interface FeePaymentVO {
  id?: number;
  caseId?: number;
  feePaymentDate: string;
  feeAmount: number;
  feeType?: string;
  defendantName?: string;
  remarks?: string;
  createTime: Date;
  updateTime: Date;
  lawyerName?: string;
  batchId?: number;
  batchName?: string;
  createUserId?: number;
  createUserName?: number;
  attachments?: attachments | [];
}

export interface FeePaymentForm {
  id?: number;
  caseId?: number;
  feeStatus?: any;
  feeLabel?: string;
  infoId?: number;
  infoSource?: string;
  feePaymentDate?: string;
  feeType?: string;
  feeAmount?: number;
  remarks?: string;
  cutOffDateTime?: string;
  lawyerName?: string;
  batchName?: string;
  defendantName?: string;
  hasCaseDetail?: boolean;
  attachments?: attachments | any;
  otherAttachments?: any;
  feeAttachments?: any;
  value?: any;
  isEdit?: boolean | undefined;
  lishi?: any;
  content?: string;
  links?: any;
}

export interface attachments {
  id?: number;
  caseId?: number;
  feeId?: number;
  name?: string;
  type?: string;
  ossKey?: string;
  url?: string;
}
