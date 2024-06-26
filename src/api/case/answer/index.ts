import request from "@/utils/request";
import { AxiosPromise } from "axios";
import { AnswerForm, AnswerPageQuery, AnswerVO } from "@/api/case/answer/types";

const root_path = "/api/v1/answerAndRegisterTickets/";

// 获取表格列表
export function getList(
  queryParams: AnswerPageQuery
): AxiosPromise<PageResult<AnswerVO[]>> {
  return request({
    url: root_path + "page",
    method: "get",
    params: queryParams,
  });
}

// 新增表单
export function doCreate(data: AnswerForm): AxiosPromise<AnswerVO[]> {
  return request({
    url: root_path + "add",
    method: "post",
    data: data,
  });
}

// 修改表单
export function doEdit(data: AnswerForm): AxiosPromise<AnswerVO[]> {
  return request({
    url: root_path + data.id,
    method: "put",
    data: data,
  });
}

// 删除表格条目
export function doDelete(ids: string) {
  return request({
    url: root_path + ids,
    method: "delete",
  });
}

// 获取条目详情
export function getDetail(ticketId: number | undefined) {
  return request({
    url: root_path + ticketId + "/form",
    method: "get",
  });
}

// 筛选项
//自定义标签
export function getLabelOption() {
  return request({
    url: root_path + "listLabel",
    method: "get",
  });
}

//推送对象
export function getCaseLawyersOption() {
  return request({
    url: "/api/v1/case/misc/listAllCaseLawyersAndAssistant",
    method: "get",
  });
}

//接听人
export function getAnswerUserIdOption(queryParams: AnswerPageQuery) {
  return request({
    url: root_path + "listAnswerUserId",
    method: "get",
    params: queryParams,
  });
}
