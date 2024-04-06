import request from "@/utils/request";
import { AxiosPromise } from "axios";
import { IPushSearch, IOpsCasePushLog } from "./types";

const root_path = "/api/v1/case/push/";

export function getList(
  queryParams: IPushSearch
): AxiosPromise<PageResult<IOpsCasePushLog[]>> {
  return request({
    url: root_path + "list",
    method: "get",
    params: queryParams,
  });
}

export function getRecord(id: number): AxiosPromise<IOpsCasePushLog> {
  return request({
    url: root_path + id,
    method: "get",
  });
}

export function addRecord(data: IOpsCasePushLog) {
  return request({
    url: root_path + "add",
    method: "post",
    data: data,
  });
}

export function updateRecord(data: IOpsCasePushLog) {
  return request({
    url: root_path + "update",
    method: "put",
    data: data,
  });
}

export function deleteRecords(ids: string) {
  return request({
    url: root_path + ids,
    method: "delete",
  });
}
