import request from "@/utils/request";
import { AxiosPromise } from "axios";
import qs from "qs";
import { PhoneForm, PhonePageQuery, PhoneVO } from "@/api/operate/phone/types";

const root_path = "/api/v1/ops/phone/manage/";

// 获取表格列表
export function getList(
  queryParams: PhonePageQuery
): AxiosPromise<PageResult<PhoneVO[]>> {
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
export function doCreate(data: PhoneForm): AxiosPromise<PhoneVO[]> {
  return request({
    url: root_path + "add",
    method: "post",
    data: data,
  });
}

// 修改表单
export function doEdit(data: PhoneForm): AxiosPromise<PhoneVO[]> {
  return request({
    url: root_path + "update",
    method: "put",
    data: data,
  });
}

// 置失效
export function doDelete(id: number) {
  return request({
    url: root_path + "update/status/" + id,
    method: "put",
  });
}

// 获取条目详情
export function getDetail(id: number | undefined) {
  return request({
    url: root_path + id,
    method: "get",
  });
}

// 筛选项
//用途标签
export function getPhoneUsesOption() {
  return request({
    url: root_path + "listUses",
    method: "get",
  });
}

//绑定立案人
export function getCaseLawyersOption() {
  return request({
    url: "/api/v1/case/misc/listRoleLawyerAccounts",
    method: "get",
  });
}

//手机型号
export function getPhoneModelOption() {
  return request({
    url: root_path + "listModel",
    method: "get",
  });
}
