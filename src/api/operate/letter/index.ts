import request from "@/utils/request";
import { AxiosPromise } from "axios";
import {
  LetterForm,
  LetterPageQuery,
  LetterVO,
} from "@/api/operate/letter/types";

const root_path = "/api/v1/letter/number/";

// 获取表格列表
export function getList(
  queryParams: LetterPageQuery
): AxiosPromise<PageResult<LetterVO[]>> {
  return request({
    url: root_path + "details/page",
    method: "get",
    params: queryParams,
  });
}

// 修改表单
export function doEdit(data: LetterForm): AxiosPromise<LetterVO[]> {
  return request({
    url: root_path + "update/details/" + data.id,
    method: "put",
    data: data,
  });
}

// 确认保存表单
export function doSave(data: LetterForm): AxiosPromise<LetterVO[]> {
  return request({
    url: root_path + "save/details/" + data.id,
    method: "post",
    data: data,
  });
}

// 生成函号
export function createHanNumber(data: any) {
  return request({
    url: root_path + "add/details",
    method: "post",
    data: data,
  });
}

// 所函号生效
export function changeSuccessStatus(data: any) {
  return request({
    url: root_path + "update/details/success/status",
    method: "put",
    params: data,
  });
}

// 所函号失效
export function changeLoseStatus(id: { id: number }) {
  return request({
    url: root_path + "update/details/lose/status/" + id.id,
    method: "put",
    params: id,
  });
}

// 导出
export function exportDataApi(queryParams: LetterPageQuery) {
  return request({
    url: root_path + "_export",
    method: "get",
    params: queryParams,
    responseType: "arraybuffer",
  });
}

// 筛选项
// 申请人
export function getApplicantOption(queryParams: any) {
  return request({
    url: root_path + "listApplicant",
    method: "get",
    params: queryParams,
  });
}

// 操作人
export function getOperationOption(queryParams: any) {
  return request({
    url: root_path + "listOperation",
    method: "get",
    params: queryParams,
  });
}

// 原告委托人
export function getPlaintiffOption(queryParams: any) {
  return request({
    url: root_path + "listPlaintiff",
    method: "get",
    params: queryParams,
  });
}
