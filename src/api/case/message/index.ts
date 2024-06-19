import request from "@/utils/request";
import { AxiosPromise } from "axios";
import { IMessageSearch, IMessageInfo, IAttachment } from "./types";
import { OptionVO } from "@/api/case/misc/types";

const root_path = "/api/v1/case/sms/entrance/";
export const uploadPath = "/prod-api/api/v1/files";

export function getList(
  queryParams: IMessageSearch
): AxiosPromise<PageResult<IMessageInfo[]>> {
  return request({
    url: root_path + "list",
    method: "get",
    params: queryParams,
  });
}

export function phoneNameDistribution(
  queryParams: IMessageSearch
): AxiosPromise<OptionVO[]> {
  return request({
    url: root_path + "phoneNameDistribution",
    method: "get",
    params: queryParams,
  });
}

export function createUserNameDistribution(
  queryParams: IMessageSearch
): AxiosPromise<OptionVO[]> {
  return request({
    url: root_path + "createUserNameDistribution",
    method: "get",
    params: queryParams,
  });
}

export function lastEditUserNameDistribution(
  queryParams: IMessageSearch
): AxiosPromise<OptionVO[]> {
  return request({
    url: root_path + "lastEditUserNameDistribution",
    method: "get",
    params: queryParams,
  });
}

export function getRecord(id: number): AxiosPromise<IMessageInfo> {
  return request({
    url: root_path + id,
    method: "get",
  });
}

export function addRecord(data: IMessageInfo) {
  return request({
    url: root_path + "add",
    method: "post",
    data: data,
  });
}

export function updateRecord(data: IMessageInfo) {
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

export function addAttachment(attachment: IAttachment) {
  return request({
    url: root_path + "attachment/add",
    method: "post",
    data: attachment,
  });
}

export function deleteAttachment(id: number) {
  return request({
    url: root_path + "attachment/" + id,
    method: "delete",
  });
}

export function batchIgoreRecords(ids: number[]) {
  return request({
    url: root_path + "ignore",
    method: "post",
    data: {
      ids,
    },
  });
}

export function batchConfirmRecords(records: IMessageInfo[]) {
  return request({
    url: root_path + "confirm",
    method: "post",
    data: records,
  });
}
