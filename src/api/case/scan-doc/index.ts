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
