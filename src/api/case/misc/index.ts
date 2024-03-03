import request from "@/utils/request";
import { AxiosPromise } from "axios";
import { ClientVO, SueTplVO, CaseStateVO, CourtVO, LawyerVO } from "./types";

const root_path = "/api/v1/case/misc/";
/**
 * 获取案源方
 *
 */
export function listClients(): AxiosPromise<ClientVO[]> {
  return request({
    url: root_path + "listClients",
    method: "get",
  });
}

export function listCaseLawyers(): AxiosPromise<LawyerVO[]> {
  return request({
    url: root_path + "listCaseLawyers",
    method: "get",
  });
}

export function listCaseCourts(): AxiosPromise<CourtVO[]> {
  return request({
    url: root_path + "listCaseCourts",
    method: "get",
  });
}

/**
 * 获取所有案件状态
 *
 */
export function listCaseStates(): AxiosPromise<CaseStateVO[]> {
  return request({
    url: root_path + "listCaseStates",
    method: "get",
  });
}

/**
 * 获取所有模板
 *
 */
export function listSueTpls(): AxiosPromise<SueTplVO[]> {
  return request({
    url: root_path + "listSueTpls",
    method: "get",
  });
}
