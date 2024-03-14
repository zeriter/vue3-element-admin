export interface LlmLabelCategoryVO {
  id?: number;
  name: string;
  createTime?: Date;
  multipleKey?: number;
  hasValue?: number;
  hasRemark?: number;
  createdByUserId?: number;
  createdByUserName?: string;
}

export interface LlmLabelVO {
  id?: number;
  category?: string;
  labelKey?: string;
  labelValue?: string;
  remark?: string;
  labelUserId?: number;
  labelUserName?: string;
  caseId?: number;
  followupRecordId?: number;
  multipleKey?: number;
  hasValue?: number;
  hasRemark?: number;
}

export interface LlmEffectiveActionVO {
  id?: number;
  caseId?: number;
  followRecordId?: number;
  eventType?: number;
  content?: string;
  remark?: string;
  actionTime?: Date;
}
