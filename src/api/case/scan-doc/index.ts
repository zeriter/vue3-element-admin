import request from "@/utils/request";
import { AxiosPromise } from "axios";
import { IFileSearch, IFileInfo, IAttachment } from "./types";
import { OptionVO } from "@/api/case/misc/types";

const root_path = "/api/v1/case/scanned_doc/entrance/";

export function getList(
  queryParams: IFileSearch
): AxiosPromise<PageResult<IFileInfo[]>> {
  return request({
    url: root_path + "list",
    method: "get",
    params: queryParams,
  });
}

export function phoneNameDistribution(
  queryParams: IFileSearch
): AxiosPromise<OptionVO[]> {
  return request({
    url: root_path + "phoneNameDistribution",
    method: "get",
    params: queryParams,
  });
}

export function createUserNameDistribution(
  queryParams: IFileSearch
): AxiosPromise<OptionVO[]> {
  return request({
    url: root_path + "createUserNameDistribution",
    method: "get",
    params: queryParams,
  });
}

export function lastEditUserNameDistribution(
  queryParams: IFileSearch
): AxiosPromise<OptionVO[]> {
  return request({
    url: root_path + "lastEditUserNameDistribution",
    method: "get",
    params: queryParams,
  });
}

export function getRecord(id: number): AxiosPromise<IFileInfo> {
  return request({
    url: root_path + id,
    method: "get",
  });
}

export function addRecord(data: IFileInfo) {
  return request({
    url: root_path + "add",
    method: "post",
    data: data,
  });
}

export function updateRecord(data: IFileInfo) {
  return request({
    url: root_path + "update",
    method: "put",
    data: data,
  });
}

export function deleteRecord(id: number) {
  return request({
    url: root_path + id,
    method: "delete",
  });
}

export function batchConfirmRecords(records: IFileInfo[]) {
  return request({
    url: root_path + "confirm",
    method: "post",
    data: records,
  });
}
