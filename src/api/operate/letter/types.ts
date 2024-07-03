export interface LetterPageQuery extends PageQuery {
  levelNumStr?: string;
  firstLevelNum?: number;
  letterNumberType?: 1 | 2 | 3;
  levelType?: 0 | 1;
  numStatus?: 0 | 1 | 2;
  batchId?: number;
  plaintiffId?: number;
  applicantDateStart?: string;
  applicantDateEnd?: string;
  successTimeStart?: string;
  successTimeEnd?: string;
  applicant?: string;
  updateUserId?: string;
  ifOvertime?: 1 | 0;
}

export interface LetterVO {
  id?: number;
  levelNumStr?: string;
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
