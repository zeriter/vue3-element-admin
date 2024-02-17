/**
 * 角色查询参数
 */
export interface CdrPageQuery extends PageQuery {
  keywords?: string;

  sysUserId?: string;

  direction?: string;

  endStatusString?: string;

  startTime?: string;

  endTime?: string;
}

export interface CdrPageVO {
  id: number;
  sessionId: string;
  sdkAppId: number;
  caller: string;
  callee: string;
  direction: string;
  duration: number;
  seatName?: string;
  seatNick?: string;
  seatPhone?: string;
  telNumber?: string;
  telProvince?: string;
  telCity?: string;
  telOperator?: string;
  userId?: number;
  userName?: string;
  sysUserId?: number;
  sysUserName?: string;
  ivrDuration?: number;
  ringTimestamp?: Date; // 这里假设 LocalDateTime 被转换为 Date
  acceptTimestamp?: Date;
  endedTimestamp?: Date;
  startTimestamp?: Date;
  queuedTimestamp?: Date;
  hungupSide: string;
  endStatusString: string;
  createTime: Date;
}

export type CdrPageResult = PageResult<CdrPageVO[]>;

export interface CdrRecordVO {
  id: number;
  sdkAppId: number;
  sessionId: string;
  recordId: string;
  timestamp: Date; // 这里假设 LocalDateTime 被转换为 Date
  endpointUser: string;
  recordUrl: string;
  customRecordUrl?: string;
}
