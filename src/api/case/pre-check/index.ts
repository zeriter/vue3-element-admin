import request from "@/utils/request";
import { AxiosPromise } from "axios";
import {
  PreCheckForm,
  PreCheckPageQuery,
  PreCheckVO,
} from "@/api/case/pre-check/types";

const root_path = "/api/v1/preCommissionScreening/";

// 获取表格列表
export function getList(
  queryParams: PreCheckPageQuery
): AxiosPromise<PageResult<PreCheckVO[]>> {
  return request({
    url: root_path + "page",
    method: "get",
    params: queryParams,
  });
}

//上传文件
export function upload(data: any) {
  return request({
    url: root_path + "upload",
    method: "post",
    data: data,
  });
}

// 筛选项
//上传人
export function uploader(queryParams: PreCheckPageQuery) {
  return request({
    url: root_path + "list/handlers",
    method: "get",
    params: queryParams,
  });
}
