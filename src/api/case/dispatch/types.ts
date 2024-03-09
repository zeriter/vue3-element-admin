export interface CaseStatisticsVO {
  id?: number;
  type?: string;
  name?: string;
  count?: number;
  rows?: number;
}

export interface SeatStatisticsVO {
  id?: number;
  project?: string;
  areaCode?: string;
  areaCodeFullname?: string;
  count?: number;
  update?: boolean;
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
  seatStatistics?: SeatStatisticsVO[];
  caseStatistics?: CaseStatisticsVO[];
  createUserId?: number;
  createUserName?: string;
  createTime?: Date;
  updateTime?: Date;
  deleted?: number;
}
