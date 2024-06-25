export interface AnswerPageQuery extends PageQuery {
  keywords?: string;
  startTime?: string;
  endTime?: string;
  callType?: string;
  answerUserId?: string;
  answerUserIds?: string;
  pushUserId?: string;
  pushUserIds?: string;
  label?: string;
  callTimeRange?: string;
}

export interface AnswerVO {
  id?: number;
  callTime?: Date;
  calleePhone?: string;
  callPhone?: number;
  callType?: string;
  callName?: string;
  callDemands?: string;
  caseId?: number;
  plaintiffName?: string;
  borrowerName?: string;
  courtName?: string;
  lawyerName?: string;
  pushUserId?: string;
  type?: string;
  label?: string;
  answerUserName?: string;
  createTime?: Date;
  duration?: number;
  recordUrl?: string;
}

export interface AnswerForm {
  id?: number;
  callTime?: Date;
  callPhone?: string;
  calleePhone?: string;
  callType?: string;
  callName?: string;
  callDemands?: string;
  caseId?: number | string;
  plaintiffName?: string;
  borrowerName?: string;
  courtId?: number;
  courtName?: string;
  lawyerId?: number;
  lawyerName?: string;
  answerUserId?: number;
  answerUserName?: string;
  label?: string;
  pushUserId?: string;
  pushUserIds?: string[];
  spvName?: string;
  type?: string;
  hasCaseDetail?: boolean;
  ifPushCaseManage?: boolean | number;
  recordUrl?: "";
  ifPush?: number;
}
