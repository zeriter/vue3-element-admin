import { CasePageVO } from "@/api/case/main/types";
import request from "@/utils/request";
import { AxiosPromise } from "axios";

import { PivotRecord } from "./types";

const root_path = "/api/v1/bi/case/";

/**
 * 统计图生成
 *
 */
export function listAllCasesForStatistics(): AxiosPromise<CasePageVO[]> {
  return request({
    url: root_path + "listAllCasesPivotForStatistics",
    method: "get",
  });
}

/**
 * 统计图生成
 *
 */
export function listAllCasesPivotForStatistics(): AxiosPromise<PivotRecord[]> {
  return request({
    url: root_path + "listAllCasesPivotForStatistics",
    method: "get",
  });
}
