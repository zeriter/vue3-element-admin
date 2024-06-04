export interface FulfillmentRepaymentPageQuery extends PageQuery {
  keywords?: string;
  repayDateStart?: string;
  repayDateEnd?: string;
  state?: string;
  groupSyncState?: string;
}

export interface OpsFulfillmentRepaymentVO {
  id?: number;
  caseId?: number;
  repayDate: Date;
  repayAmount: number;
  defendantName?: string;
  remarks?: string;
  matchResult?: string;
  createTime: Date;
  updateTime: Date;
  lawyer?: string;
  batchId?: number;
  batchName?: string;
  clientName?: string;
  state?: string;
  groupSyncState?: string;
}

export interface OpsFulfillmentRepaymentForm {
  id?: number;
  caseId?: number;
  repayDate?: string;
  repayAmount?: number;
  sourceRepay?: boolean;
  remarks?: string;
  lawyer?: string;
  batchName?: string;
  defendantName?: string;
  hasCaseDetail?: boolean;
}
