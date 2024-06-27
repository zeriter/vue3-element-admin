export interface PreCheckPageQuery extends PageQuery {
  fileName?: string;
  startTime?: string;
  endTime?: string;
  uploader?: string;
}

export interface PreCheckVO {
  id?: number;
  uploader?: string;
  uploadTime?: string;
  fileName?: string;
  fileLine?: number;
  completeLine?: number;
  serialVersionUID?: number;
}

export interface PreCheckForm {
  id?: number;
  flag?: number;
  nameHead?: string;
  idCardHead?: string;
  areaHead?: string;
  phoneHead?: string;
}
