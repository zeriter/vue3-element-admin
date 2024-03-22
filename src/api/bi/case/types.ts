export interface PivotResult {
  rows?: string[];
  cols?: string[];
  data?: any[];
}

export interface PivotConfig {
  rowFields?: string[];
  columnFields?: string[];
  aggregateField?: string;
  funcName?: string;
}
