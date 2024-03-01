import request from "@/utils/request";
import { AxiosPromise } from "axios";
import {
  PhoneRouteQuery,
  PhoneRoutePageResult,
  PhoneRouteForm,
  Project,
  AreaCode,
} from "./types";

/**
 * 接口：
 *  1. 获取坐席分配分页列表
 *  2. 增加坐席分配项
 *  3. 删除坐席分配项
 *  4. 编辑坐席分配项
 *  5. 增加/编辑坐席——查询被叫号码列表
 *  6. 增加/编辑坐席——根据省份或者城市名查询区号
 *  7. 增加/编辑坐席——根据姓名模糊搜索助理
 */

const root_path = "/api/v1/cc/route/";

/**
 * 获取坐席分配分页列表
 *
 * @param queryParams
 */
export function getPhoneRoutePage(
  queryParams?: PhoneRouteQuery
): AxiosPromise<PhoneRoutePageResult> {
  return request({
    url: root_path + "page",
    method: "get",
    params: queryParams,
  });
}

/**
 * 获取角色详情
 *
 * @param id
 */
export function getPhoneRouteForm(id: number): AxiosPromise<PhoneRouteForm> {
  return request({
    url: root_path + id,
    method: "get",
  });
}

/**
 * 增加坐席分配项
 *
 * @param data
 */
export function addPhoneRoute(data: PhoneRouteForm) {
  return request({
    url: root_path + "add",
    method: "post",
    data: data,
  });
}

/**
 * 编辑坐席分配项
 *
 * @param id
 * @param data
 */
export function updatePhoneRoute(id: number, data: PhoneRouteForm) {
  return request({
    url: root_path + id,
    method: "put",
    data: data,
  });
}

/**
 * 删除坐席分配项，多个以英文逗号(,)分割
 *
 * @param ids
 */
export function deletePhoneRoute(ids: string) {
  return request({
    url: root_path + ids,
    method: "delete",
  });
}

/**
 * 获取所有项目
 *
 * @param ids
 */
export function listProject(): AxiosPromise<Project[]> {
  return request({
    url: root_path + "listProject",
    method: "get",
  });
}

/**
 * 获取所有区号
 *
 * @param ids
 */
export function listAreaCode(): AxiosPromise<AreaCode[]> {
  return request({
    url: root_path + "listAreaCode",
    method: "get",
  });
}
