export interface IPushSearch extends PageQuery {
  keywords?: string;
  startTime?: string;
  endTime?: string;
}

export interface IOpsCasePushLog {
  id?: number;
  userId: number;
  userName: string;
  pushTime: Date;
  content: string;
  createTime?: Date;
}
