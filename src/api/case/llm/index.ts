import request from "@/utils/request";
import { AxiosPromise } from "axios";
import { LlmLabelCategoryVO, LlmLabelVO, LlmEffectiveActionVO } from "./types";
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

export function updateEffectiveAction(
  effectiveAction?: LlmEffectiveActionVO
): AxiosPromise<number> {
  return request({
    url: root_path + "action/update",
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

export function listLabelCategory(): AxiosPromise<LlmLabelCategoryVO[]> {
  return request({
    url: root_path + "label/listLabelCategory",
    method: "get",
  });
}

export function addLabelCategory(
  labelCategory: LlmLabelCategoryVO
): AxiosPromise<Boolean> {
  return request({
    url: root_path + "label/addLabelCategory",
    method: "post",
    data: labelCategory,
  });
}

export function queryLabelTypes(
  llmLabelVO?: LlmLabelVO
): AxiosPromise<LlmLabelVO[]> {
  return request({
    url: root_path + "label/queryLabelTypes",
    method: "get",
    params: llmLabelVO,
  });
}
