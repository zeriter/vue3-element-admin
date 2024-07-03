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

// 新增表单
export function doCreate(data: LetterForm): AxiosPromise<LetterVO[]> {
  return request({
    url: root_path + "add/details",
    method: "post",
    data: data,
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

// 新增号段设置
export function createLetterNumber(data: any): AxiosPromise {
  return request({
    url: root_path,
    method: "post",
    data: data,
  });
}

// 修改号段设置
export function editLetterNumber(data: any): AxiosPromise {
  return request({
    url: root_path + data.id,
    method: "put",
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
    url: root_path + "update/details/lose/status",
    method: "put",
    params: id,
  });
}

// 获取条目详情
export function getDetail(id: number) {
  return request({
    url: root_path + id,
    method: "get",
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

// 筛选项
// 申请人
export function getApplicantOption(queryParams: any) {
  return request({
    url: root_path + "listApplicant",
    method: "get",
    params: queryParams,
  });
}
