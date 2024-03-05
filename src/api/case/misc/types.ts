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
  id?: number;
  name?: string;
  count?: number;
}

export interface FollowReocrdVO {
  id: number;
  caseId?: number;
  followTime?: Date;
  event_type?: number;
  content?: string;
  readTime?: Date;
  createTime?: Date;
}
