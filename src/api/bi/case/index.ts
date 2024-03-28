import { CasePageVO } from "@/api/case/main/types";
import request from "@/utils/request";
import { AxiosPromise } from "axios";
import qs from "qs";

import { PivotResult, PivotConfig } from "./types";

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
export function listAllCasesPivotForStatistics(
  pivotConfig: PivotConfig
): AxiosPromise<PivotResult> {
  return request({
    url: root_path + "listAllCasesPivotForStatistics",
    method: "get",
    params: pivotConfig,
    paramsSerializer: function (params) {
      return qs.stringify(params, { arrayFormat: "repeat" });
    },
  });
}

export function getQuickBiShareUrl(pageId: string): AxiosPromise<PivotResult> {
  return request({
    url: root_path + "getQuickBiShareUrl",
    method: "get",
    params: { pageId: pageId },
  });
}
