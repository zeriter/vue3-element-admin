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
  id?: any;
  name?: string;
  alias?: string;
  count?: number;
}

export interface FollowRecordVO {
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
