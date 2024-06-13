import request from "@/utils/request";
import { AxiosPromise } from "axios";
import {
  ClientVO,
  SueTplVO,
  CaseStateVO,
  CourtVO,
  LawyerVO,
  OptionVO,
} from "./types";
import { CasePageQuery } from "../main/types";
import qs from "qs";

const root_path = "/api/v1/case/misc/";
/**
 * 获取案源方
 *
 */
export function listClients(
  pageQuery?: CasePageQuery
): AxiosPromise<ClientVO[]> {
  return request({
    url: root_path + "listClients",
    method: "get",
    params: pageQuery,
    paramsSerializer: function (params) {
      return qs.stringify(params, { arrayFormat: "repeat" });
    },
  });
}

/**
 * 获取案源方
 *
 */
export function listBatches(
  pageQuery?: CasePageQuery
): AxiosPromise<OptionVO[]> {
  return request({
    url: root_path + "listBatches",
    method: "get",
    params: pageQuery,
    paramsSerializer: function (params) {
      return qs.stringify(params, { arrayFormat: "repeat" });
    },
  });
}

export function listCaseLawyers(
  pageQuery?: CasePageQuery
): AxiosPromise<LawyerVO[]> {
  return request({
    url: root_path + "listCaseLawyers",
    method: "get",
    params: pageQuery,
    paramsSerializer: function (params) {
      return qs.stringify(params, { arrayFormat: "repeat" });
    },
  });
}

export function listLawyerAccounts(
  pageQuery?: CasePageQuery
): AxiosPromise<OptionVO[]> {
  return request({
    url: root_path + "listLawyerAccounts",
    method: "get",
    params: pageQuery,
    paramsSerializer: function (params) {
      return qs.stringify(params, { arrayFormat: "repeat" });
    },
  });
}

export function listAllCaseLawyers(): AxiosPromise<LawyerVO[]> {
  return request({
    url: root_path + "listAllCaseLawyers",
    method: "get",
  });
}

export function listCaseCourts(
  pageQuery?: CasePageQuery
): AxiosPromise<CourtVO[]> {
  return request({
    url: root_path + "listCaseCourts",
    method: "get",
    params: pageQuery,
    paramsSerializer: function (params) {
      return qs.stringify(params, { arrayFormat: "repeat" });
    },
  });
}

/**
 * 获取所有案件状态
 *
 */
export function listCaseStates(
  pageQuery?: CasePageQuery
): AxiosPromise<CaseStateVO[]> {
  return request({
    url: root_path + "listCaseStates",
    method: "get",
    params: pageQuery,
    paramsSerializer: function (params) {
      return qs.stringify(params, { arrayFormat: "repeat" });
    },
  });
}

/**
 * 获取所有模板
 *
 */
export function listSueTpls(
  pageQuery?: CasePageQuery
): AxiosPromise<SueTplVO[]> {
  return request({
    url: root_path + "listSueTpls",
    method: "get",
    params: pageQuery,
    paramsSerializer: function (params) {
      return qs.stringify(params, { arrayFormat: "repeat" });
    },
  });
}

/**
 * 获取所有模板
 *
 */
export function listLabelKeys(
  pageQuery?: CasePageQuery
): AxiosPromise<OptionVO[]> {
  return request({
    url: root_path + "listLabelKeys",
    method: "get",
    params: pageQuery,
    paramsSerializer: function (params) {
      return qs.stringify(params, { arrayFormat: "repeat" });
    },
  });
}

export function listLabelValues(
  pageQuery?: CasePageQuery
): AxiosPromise<OptionVO[]> {
  return request({
    url: root_path + "listLabelValues",
    method: "get",
    params: pageQuery,
    paramsSerializer: function (params) {
      return qs.stringify(params, { arrayFormat: "repeat" });
    },
  });
}

export function listProvinces(
  pageQuery?: CasePageQuery
): AxiosPromise<OptionVO[]> {
  return request({
    url: root_path + "listProvinces",
    method: "get",
    params: pageQuery,
    paramsSerializer: function (params) {
      return qs.stringify(params, { arrayFormat: "repeat" });
    },
  });
}

export function listAreaCodes(
  pageQuery?: CasePageQuery
): AxiosPromise<OptionVO[]> {
  return request({
    url: root_path + "listAreaCodes",
    method: "get",
    params: pageQuery,
    paramsSerializer: function (params) {
      return qs.stringify(params, { arrayFormat: "repeat" });
    },
  });
}

export function listSubmitStates(
  pageQuery?: CasePageQuery
): AxiosPromise<OptionVO[]> {
  return request({
    url: root_path + "listSubmitStates",
    method: "get",
    params: pageQuery,
    paramsSerializer: function (params) {
      return qs.stringify(params, { arrayFormat: "repeat" });
    },
  });
}

export function listPlatformStates(
  pageQuery?: CasePageQuery
): AxiosPromise<OptionVO[]> {
  return request({
    url: root_path + "listPlatformStates",
    method: "get",
    params: pageQuery,
    paramsSerializer: function (params) {
      return qs.stringify(params, { arrayFormat: "repeat" });
    },
  });
}

export function listFromLawyers(
  pageQuery?: CasePageQuery
): AxiosPromise<OptionVO[]> {
  return request({
    url: root_path + "listFromLawyers",
    method: "get",
    params: pageQuery,
    paramsSerializer: function (params) {
      return qs.stringify(params, { arrayFormat: "repeat" });
    },
  });
}

export function listOriginalStates(): AxiosPromise<OptionVO[]> {
  return request({
    url: root_path + "listOriginalStates",
    method: "get",
  });
}

// 原告列表
export function listSpvs(pageQuery?: CasePageQuery): AxiosPromise<OptionVO[]> {
  return request({
    url: root_path + "listSpvs",
    method: "get",
    params: pageQuery,
    paramsSerializer: function (params) {
      return qs.stringify(params, { arrayFormat: "repeat" });
    },
  });
}
