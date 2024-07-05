import request from "@/utils/request";
import { AxiosPromise } from "axios";
import { IFileSearch, IFileInfo, IAttachment } from "./types";
import { OptionVO } from "@/api/case/misc/types";
import qs from "qs";

const root_path = "/api/v1/case/scanned_doc/entrance/";

export function getList(
  queryParams: IFileSearch
): AxiosPromise<PageResult<IFileInfo[]>> {
  return request({
    url: root_path + "list",
    method: "get",
    params: queryParams,
    paramsSerializer: function (params) {
      return qs.stringify(params, { arrayFormat: "repeat" });
    },
  });
}

export function getDatails(id: number) {
  return request({
    url: root_path + id,
    method: "get",
  });
}

export function createUserNameDistribution(
  queryParams: IFileSearch
): AxiosPromise<OptionVO[]> {
  return request({
    url: root_path + "createUserNameDistribution",
    method: "get",
    params: queryParams,
    paramsSerializer: function (params) {
      return qs.stringify(params, { arrayFormat: "repeat" });
    },
  });
}

export function lastEditUserNameDistribution(
  queryParams: IFileSearch
): AxiosPromise<OptionVO[]> {
  return request({
    url: root_path + "lastEditUserNameDistribution",
    method: "get",
    params: queryParams,
    paramsSerializer: function (params) {
      return qs.stringify(params, { arrayFormat: "repeat" });
    },
  });
}

export function updateRecord(data: IFileInfo) {
  return request({
    url: root_path + "update",
    method: "put",
    data: data,
  });
}

export function resetRecord(data: IFileInfo) {
  return request({
    url: root_path + "reset",
    method: "delete",
    data: data,
  });
}

export function batchConfirmRecords(data: any) {
  return request({
    url: root_path + "ignoreOrConfirm",
    method: "post",
    data: data,
  });
}
