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

<<<<<<< HEAD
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
=======
// 新增号段设置
export function createLetterNumber(data: any): AxiosPromise {
>>>>>>> hzw
  return request({
    url: root_path + "add/details",
    method: "post",
    data: data,
  });
}
<<<<<<< HEAD
// 所函号生效
export function changeSuccessStatus(data: any) {
=======

// 修改号段设置
export function editLetterNumber(data: any): AxiosPromise {
  return request({
    url: root_path + data.id,
    method: "put",
    data: data,
  });
}

// 改变所函号状态
export function changeStatus(data: any) {
>>>>>>> hzw
  return request({
    url: root_path + "update/details/status/" + data.id,
    method: "put",
    data: data,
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
