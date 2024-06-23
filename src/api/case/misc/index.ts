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
export async function listClients(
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
export async function listBatches(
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

export async function listCaseLawyers(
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

export async function listLawyerAccounts(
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

export async function listAllCaseLawyers(): AxiosPromise<LawyerVO[]> {
  return request({
    url: root_path + "listAllCaseLawyers",
    method: "get",
  });
}

export async function listCaseCourts(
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
export async function listCaseStates(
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
export async function listSueTpls(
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
export async function listLabelKeys(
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

export async function listLabelValues(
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

export async function listProvinces(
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

export async function listAreaCodes(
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

export async function listSubmitStates(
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

export async function listPlatformStates(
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

export async function listFromLawyers(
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

export async function listOriginalStates(): AxiosPromise<OptionVO[]> {
  return request({
    url: root_path + "listOriginalStates",
    method: "get",
  });
}

// 原告列表
export async function listSpvs(
  pageQuery?: CasePageQuery
): AxiosPromise<OptionVO[]> {
  return request({
    url: root_path + "listSpvs",
    method: "get",
    params: pageQuery,
    paramsSerializer: function (params) {
      return qs.stringify(params, { arrayFormat: "repeat" });
    },
  });
}
