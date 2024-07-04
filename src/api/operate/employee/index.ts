import request from "@/utils/request";
import { AxiosPromise } from "axios";
import {
  EmployeeForm,
  EmployeePageQuery,
  EmployeeVO,
} from "@/api/operate/employee/types";
import qs from "qs";

const root_path = "/api/v1/ops/employee/";

// 获取表格列表
export function getList(
  queryParams: EmployeePageQuery
): AxiosPromise<PageResult<EmployeeVO[]>> {
  return request({
    url: root_path + "page",
    method: "get",
    params: queryParams,
    paramsSerializer: function (params) {
      return qs.stringify(params, { arrayFormat: "repeat" });
    },
  });
}

// 新增表单
export function doCreate(data: EmployeeForm): AxiosPromise<EmployeeVO[]> {
  return request({
    url: root_path + "add",
    method: "post",
    data: data,
  });
}

// 修改表单
export function doEdit(data: EmployeeForm): AxiosPromise<EmployeeVO[]> {
  return request({
    url: root_path + "update",
    method: "put",
    data: data,
  });
}

// 获取条目详情
export function getDetail(id: number | undefined) {
  return request({
    url: root_path + id,
    method: "get",
  });
}

// 导出
export function exportDataApi(queryParams: EmployeePageQuery) {
  return request({
    url: root_path + "_export",
    method: "get",
    params: queryParams,
    responseType: "arraybuffer",
  });
}

// 筛选项
//员工标签
export function getLabelOption() {
  return request({
    url: root_path + "get/label/list",
    method: "get",
  });
}

//职位
export function getPositionOption() {
  return request({
    url: root_path + "get/position/list",
    method: "get",
  });
}

// 上传文件
export function uploadFileApi(data: any) {
  return request({
    url: "/api/v1/files/other",
    method: "post",
    data: data,
  });
}

// 保存文件
export function saveFile(data: any) {
  return request({
    url: root_path + "addOrUpdate/attachment",
    method: "post",
    data: data,
  });
}

// 案管打标
export function createCaseManageLabel(data: any) {
  return request({
    url: root_path + "addOrUpdate/caseMangeLabel",
    method: "post",
    data: data,
  });
}
