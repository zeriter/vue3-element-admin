export interface FeePaymentPageQuery extends PageQuery {
  keywords?: string;
  feePaymentDateStart?: string;
  feePaymentDateEnd?: string;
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
}

export interface FeePaymentForm {
  id?: number;
  caseId?: number;
  feePaymentDate?: string;
  feeType?: string;
  feeAmount?: number;
  remarks?: string;
  lawyerName?: string;
  batchName?: string;
  defendantName?: string;
  hasCaseDetail?: boolean;
}
