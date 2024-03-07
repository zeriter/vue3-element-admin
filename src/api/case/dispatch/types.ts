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
  fromLawyerId?: number;
  fromLawyerName?: string;
  toLawyerId?: number;
  toLawyerName?: string;
  createUserId?: number;
  createUserName?: string;
  createTime?: Date;
  deleted?: number;
}

export interface CaseDispatchBatchVO {
  id?: number;
  toLawyerId?: number;
  toLawyerName?: string;
  cases?: CaseDispatchDetailVO[];
  caseStatistics?: CaseStatisticsVO[];
  createUserId?: number;
  createUserName?: string;
  createTime?: Date;
  updateTime?: Date;
  deleted?: number;
}
