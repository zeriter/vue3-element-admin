import request from "@/utils/request";
import { AxiosPromise } from "axios";

const root_path = "/api/v1/refund/pay/list/";

// 获取已履行回款列表
export function getPerformedList(): AxiosPromise {
  return request({
    url: root_path + "performed",
    method: "get",
  });
}

// 获取待履行回款列表
export function getUnPerformedList(): AxiosPromise {
  return request({
    url: root_path + "toBePerformed",
    method: "get",
  });
}

// 获取违约回款列表
export function getBreakPerformedList(): AxiosPromise {
  return request({
    url: root_path + "performanceBreach",
    method: "get",
  });
}

// 获取违约回款列表
export function getKpiList(): AxiosPromise {
  return request({
    url: root_path + "listKpiDataReport",
    method: "get",
  });
}
