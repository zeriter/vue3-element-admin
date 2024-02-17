import request from "@/utils/request";
import { AxiosPromise } from "axios";
import { CdrPageQuery, CdrPageVO, CdrPageResult, CdrRecordVO } from "./types";

/**
 * 查询通话记录
 *
 * @param queryParams
 */
export function getCdrPage(
  queryParams?: CdrPageQuery
): AxiosPromise<CdrPageResult> {
  return request({
    url: "/api/v1/cc/cdr/page",
    method: "get",
    params: queryParams,
  });
}

/**
 * 查询录音
 *
 * @param ids
 */
export function listCdrRecords(
  sessioinId: string
): AxiosPromise<CdrRecordVO[]> {
  return request({
    url: "/api/v1/cc/cdr/records",
    method: "get",
    params: { sessionId: sessioinId },
  });
}
