export interface LetterPageQuery extends PageQuery {
  levelNumStr?: string;
  letterNumberType?: 1 | 2 | 3;
  levelType?: 0 | 1;
  batchId?: string;
  plaintiff?: string;
  defendant?: string;
  applicant?: string;
  applicantDateStart?: string;
  applicantDateEnd?: string;
  successTimeStart?: string;
  successTimeEnd?: string;
  updateUserId?: string;
  ifOvertime?: 1 | 0;
}

export interface LetterVO {
  id?: number;
  firstLevelNumStr?: string;
  secondLevelNumStr?: string;
  levelType?: number;
  letterNumberType?: number;
  plaintiff?: string;
  defendant?: string;
  applicant?: string;
  applicantDate?: string;
  caseId?: number;
  batchId?: number;
  batchName?: string;
  numStatus?: number;
  successTime?: string;
  contractUrl?: string;
  letterUrl?: string;
  remark?: string;
  createUserId?: number;
  createUserName?: string;
  createTime?: string;
  updateUserId?: number;
  updateUserName?: string;
  updateTime?: string;
}

export interface LetterForm {
  id?: number;
  firstLevelNumStr?: string;
  secondLevelNumStr?: string;
  levelType?: number;
  letterNumberType?: number;
  plaintiff?: string;
  defendant?: string;
  applicant?: string;
  applicantDate?: string;
  caseId?: number;
  batchId?: number;
  batchName?: string;
  numStatus?: number;
  successTime?: string;
  contractUrl?: string;
  letterUrl?: string;
  remark?: string;
  createUserId?: number;
  createUserName?: string;
  createTime?: string;
  updateUserId?: number;
  updateUserName?: string;
  updateTime?: string;
}
