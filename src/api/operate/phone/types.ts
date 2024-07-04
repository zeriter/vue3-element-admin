export interface PhonePageQuery extends PageQuery {
  phonePerson?: string;
  phone?: string;
  cardOperator?: string;
  plaintiffId?: number;
  batchId?: number;
  lawyerId?: number;
  status?: number;
  phoneUses?: number;
  checkDateExpire?: number;
}

export interface PhoneVO {
  id?: number;
  phonePerson?: string;
  phone?: string;
  cardType?: number;
  cardOperator?: string;
  status?: number;
  phoneUses?: number;
  phoneModel?: string;
  storagePoint?: string;
  plaintiffId?: number;
  batchIds?: number;
  lawyerId?: number;
  wxData?: string;
  checkDate?: string;
  balance?: number;
  description?: string;
}

export interface PhoneForm {
  id?: number;
  phonePerson: string;
  phone?: string;
  parentPhone?: string;
  cardType: number;
  cardOperator: string;
  status: number;
  phoneUses: number;
  phoneModel: string;
  storagePoint?: string;
  plaintiffId: number;
  plaintiffName?: string;
  batchId: number;
  batchOpsName?: string;
  lawyerId: number;
  lawyerName?: string;
  wxData?: string;
  checkDate: string;
  balance: number;
  description?: string;
}
