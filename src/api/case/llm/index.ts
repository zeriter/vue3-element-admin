import request from "@/utils/request";
import { AxiosPromise } from "axios";
import { LlmEffectiveActionVO, LlmLabelVO } from "./types";
import { OptionVO } from "../misc/types";

const root_path = "/api/v1/case/llm/";
/**
 *
 *
 */
export function addEffectiveAction(
  effectiveAction?: LlmEffectiveActionVO
): AxiosPromise<number> {
  return request({
    url: root_path + "action/add",
    method: "post",
    data: effectiveAction,
  });
}

export function deleteEffectiveAction(
  effectiveActionId: number
): AxiosPromise<Boolean> {
  return request({
    url: root_path + "action/" + effectiveActionId,
    method: "delete",
  });
}

export function listRemarks(): AxiosPromise<OptionVO[]> {
  return request({
    url: root_path + "action/listRemarks",
    method: "get",
  });
}

export function addLabel(label: LlmLabelVO): AxiosPromise<Boolean> {
  return request({
    url: root_path + "label/add",
    method: "post",
    data: label,
  });
}

export function deleteLabel(labelId: number): AxiosPromise<Boolean> {
  return request({
    url: root_path + "label/" + labelId,
    method: "delete",
  });
}

export function updateLabel(label: LlmLabelVO): AxiosPromise<Boolean> {
  return request({
    url: root_path + "label/" + label.id,
    method: "put",
    data: label,
  });
}

export function queryLabelTypes(): AxiosPromise<LlmLabelVO[]> {
  return request({
    url: root_path + "label/queryLabelTypes",
    method: "get",
  });
}
