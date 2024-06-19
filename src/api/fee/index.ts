import request from "@/utils/request";
import { AxiosPromise } from "axios";
import { FeePaymentPageQuery, FeePaymentVO, FeePaymentForm } from "./types";

const root_path = "/api/v1/fee/";

export function listFeePayments(
  queryParams: FeePaymentPageQuery
): AxiosPromise<PageResult<FeePaymentVO[]>> {
  return request({
    url: root_path + "listFeePayments",
    method: "get",
    params: queryParams,
  });
}

export function listCaseFeePayments(
  caseId: number | string
): AxiosPromise<FeePaymentVO[]> {
  return request({
    url: root_path + "listCaseFeePayments/" + caseId,
    method: "get",
  });
}

export function getFeePayment(id: number): AxiosPromise<FeePaymentVO> {
  return request({
    url: root_path + id,
    method: "get",
  });
}

export function addFeePayment(data: FeePaymentForm) {
  return request({
    url: root_path + "add",
    method: "post",
    data: data,
  });
}

export function updateFeePayment(data: FeePaymentForm) {
  return request({
    url: root_path + "update",
    method: "put",
    data: data,
  });
}

export function deleteFeePayments(ids: string) {
  return request({
    url: root_path + ids,
    method: "delete",
  });
}

export function listFeeLabel() {
  return request({
    url: root_path + "listFeeLabel",
    method: "get",
  });
}

export function getCreateUserNameOption(queryParams: FeePaymentPageQuery) {
  return request({
    url: root_path + "createUserNameDistribution",
    method: "get",
    params: queryParams,
  });
}

export function getLastEditUserNameOption(queryParams: FeePaymentPageQuery) {
  return request({
    url: root_path + "lastEditUserNameDistribution",
    method: "get",
    params: queryParams,
  });
}
