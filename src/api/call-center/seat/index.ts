import request from "@/utils/request";
import { AxiosPromise } from "axios";
import { Seat, SeatForm, SeatQuery } from "./types";

const root_path = "/api/v1/cc/seat/";
/**
 * 获取所有用户
 *
 * @param ids
 */
export function listSeat(seatQuery: SeatQuery | null): AxiosPromise<Seat[]> {
  return request({
    url: root_path + "listSeat",
    method: "get",
    params: seatQuery,
  });
}

/**
 * 新增坐席
 *
 * @param data
 */
export function addSeat(data: SeatForm) {
  return request({
    url: root_path + "add",
    method: "post",
    data: data,
  });
}

/**
 * 删除坐席，多个以英文逗号(,)分割
 *
 * @param ids
 */
export function deleteSeats(ids: string) {
  return request({
    url: root_path + ids,
    method: "delete",
  });
}

/**
 * 回收坐席重新分配
 * @param ids
 * @returns
 */
export function reuseSeats(ids: string) {
  return request({
    url: root_path + "reuse/" + ids,
    method: "put",
  });
}
