import request from "@/utils/request";
import { AxiosPromise } from "axios";
import { CasePageResult, CasePageQuery } from "./types";
import qs from "qs";

const root_path = "/api/v1/case/main/";
/**
 * 获取所有案件
 *
 * @param pageQuery
 */
export function listCases(
  pageQuery?: CasePageQuery
): AxiosPromise<CasePageResult> {
  return request({
    url: root_path + "listCases",
    method: "get",
    params: pageQuery,
    paramsSerializer: function (params) {
      return qs.stringify(params, { arrayFormat: "repeat" });
    },
  });
}
