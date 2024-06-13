import request from "@/utils/request";
import { AxiosPromise } from "axios";
import {
  CasePageResult,
  CasePageQuery,
  CaseQuery,
  CaseBatchVO,
  MaterialVO,
  CaseMaterialVO,
  CasePageVO,
  RpaCaseVO,
  AsyncLoadedData,
  BatchDelete,
} from "./types";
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

export function queryCaseByDefendant(
  caseQuery?: CaseQuery
): AxiosPromise<CasePageVO> {
  return request({
    url: root_path + "queryCaseByDefendant",
    method: "get",
    params: caseQuery,
    paramsSerializer: function (params) {
      return qs.stringify(params, { arrayFormat: "repeat" });
    },
  });
}

export function udpateCaseStatus(
  caseBatchVO?: CaseBatchVO
): AxiosPromise<Boolean> {
  return request({
    url: root_path + "updateCaseStatus",
    method: "post",
    data: caseBatchVO,
  });
}

/**
 * 获取所有案件材料
 *
 * @param pageQuery
 */
export function listCaseMaterials(
  casePageVO?: CasePageVO
): AxiosPromise<CaseMaterialVO[]> {
  return request({
    url: root_path + "listCaseMaterials",
    method: "get",
    params: casePageVO,
  });
}

/**
 * 获取所有上传的附件材料
 *
 */
export function listCaseAttachments(
  casePageVO?: CasePageVO
): AxiosPromise<MaterialVO[]> {
  return request({
    url: root_path + "listCaseAttachments",
    method: "get",
    params: casePageVO,
  });
}

export function submitCase(rpaCaseVO?: RpaCaseVO): AxiosPromise<number> {
  return request({
    url: root_path + "submitCase",
    method: "post",
    data: rpaCaseVO,
  });
}

export function getCaseInfo(id: string) {
  return request({
    url: root_path + id,
    method: "get",
  });
}

export function getAsyncData(id: number): AxiosPromise<AsyncLoadedData> {
  return request({
    url: root_path + "listAsyncLoadedData/" + id,
    method: "get",
  });
}

// 批量退案接口
export function batchDelete(params: BatchDelete): AxiosPromise<object> {
  return request({
    url: root_path + "addBatchOpsBackCase",
    method: "post",
    data: params,
  });
}
