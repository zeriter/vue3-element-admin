export interface ClientVO {
  id: number;
  name?: string;
  count?: number;
}

export interface LawyerVO {
  id: number;
  name?: string;
  count?: number;
}

export interface CourtVO {
  id: number;
  name?: string;
  count?: number;
}

export interface CaseStateVO {
  id: number;
  name?: string;
  count?: number;
}

export interface SueTplVO {
  id: number;
  name?: string;
  count?: number;
}

export interface OptionVO {
  id?: number | string;
  name?: string;
  alias?: string;
  count?: number;
}

export interface FollowReocrdVO {
  id: number;
  caseId?: number;
  followTime?: Date;
  eventType?: number;
  content?: string;
  readTime?: Date;
  createUserId?: number;
  createUserName?: string;
  createTime?: Date;
}

export interface CaseStatisticsVO {
  id?: number;
  type?: string;
  name?: string;
  count?: number;
  rows?: number;
}

export interface CaseDispatchDetailVO {
  id?: number;
  batchId?: number;
  caseId?: number;
  oldLawyerId?: number;
  oldLawyerName?: string;
  lawyerId?: number;
  lawyerName?: string;
  createUserId?: number;
  createUserName?: string;
  createTime?: Date;
  deleted?: number;
}

export interface CaseDispatchBatchVO {
  id?: number;
  lawyerId?: number;
  lawyerName?: string;
  cases?: CaseDispatchDetailVO[];
  caseStatistics?: CaseStatisticsVO[];
  createUserId?: number;
  createUserName?: string;
  createTime?: Date;
  updateTime?: Date;
  deleted?: number;
}
