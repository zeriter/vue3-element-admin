import request from "@/utils/request";
import { AxiosPromise } from "axios";
import {
  FulfillmentRepaymentPageQuery,
  OpsFulfillmentRepaymentVO,
  OpsFulfillmentRepaymentForm,
} from "./types";

const root_path = "/api/v1/repayment/real/";
const caseApi = "/api/v1/case/main/";

export function listRepayments(
  queryParams: FulfillmentRepaymentPageQuery
): AxiosPromise<PageResult<OpsFulfillmentRepaymentVO[]>> {
  return request({
    url: root_path + "listRepayments",
    method: "get",
    params: queryParams,
  });
}

export function getRepayment(
  id: number
): AxiosPromise<OpsFulfillmentRepaymentForm> {
  return request({
    url: root_path + id,
    method: "get",
  });
}

export function addRepayment(data: OpsFulfillmentRepaymentForm) {
  return request({
    url: root_path + "add",
    method: "post",
    data: data,
  });
}

export function updateRepayment(data: OpsFulfillmentRepaymentForm) {
  return request({
    url: root_path + "update",
    method: "put",
    data: data,
  });
}

export function deleteRepayments(ids: string) {
  return request({
    url: root_path + ids,
    method: "delete",
  });
}

export function getCaseInfo(id: string) {
  return request({
    url: `${caseApi}${id}`,
    method: "get",
  });
}
