import request from "@/utils/request";
import { AxiosPromise } from "axios";
import { OptionVO } from "@/api/case/misc/types";
import { OpsSendbackCaseVO } from "./types";

const root_path = "/api/v1/case/main/";

export function addSendbackCase(data: OpsSendbackCaseVO) {
  return request({
    url: root_path + "addOpsBackCase",
    method: "post",
    data: data,
  });
}

export function deleteSendbackCase(id: number) {
  return request({
    url: root_path + "deleteOpsBackCase/" + id,
    method: "delete",
  });
}

export function listSendbackCaseTypes(): AxiosPromise<OptionVO[]> {
  return request({
    url: root_path + "listOpsBackCaseTypes",
    method: "get",
  });
}
