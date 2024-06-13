export interface OpsSendbackCaseVO {
  id?: number;
  caseId?: number;
  caseIds?: string[];
  sendbackDate?: string;
  type: string;
  remark?: string;
  createTime?: Date;
  updateTime?: Date;
}
