import request from "@/utils/request";
import { AxiosPromise } from "axios";
import { CaseDispatchBatchVO } from "./types";

const root_path = "/api/v1/case/dispatch/";

export function doDispatch(
  dispatch?: CaseDispatchBatchVO
): AxiosPromise<Boolean> {
  return request({
    url: root_path + "doDispatch",
    method: "post",
    data: dispatch,
  });
}
