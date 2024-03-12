export interface LlmLabelVO {
  id?: number;
  labelKey?: string;
  labelValue?: string;
  remark?: string;
  labelUserId?: number;
  labelUserName?: string;
  caseId?: number;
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
