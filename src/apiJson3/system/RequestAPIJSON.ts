import {
  apiJsonGetOneTableParams,
  apiJsonOmit,
  apiJsonPageQuery,
  apiJsonPostTableParams,
} from "@/utils/apijson";
import request from "@/utils/request";

const REQUEST_BASE_URL = "/api/v1/request";
const APIJSON_BASE_URL = "/api";
const TABLE_NAME = "Request";
const RequestAPI = {
  /** 获取apijson校验配置分页数据 */
  getPage(queryParams?: RequestPageQuery) {
    return request<any, PageResult<RequestPageVO[]>>({
      url: `${APIJSON_BASE_URL}/json/get`,
      method: "post",
      data: apiJsonGetOneTableParams(
        TABLE_NAME,
        apiJsonOmit(queryParams, "pageNum", "pageSize"),
        apiJsonPageQuery(queryParams?.pageNum, queryParams?.pageSize)
      ),
    });
  },
  /**
   * 获取apijson校验配置表单数据
   *
   * @param id apijson校验配置ID
   * @returns apijson校验配置表单数据
   */
  getFormData(id: number) {
    return request<any, PageResult<RequestForm[]>>({
      url: `${APIJSON_BASE_URL}/json/get`,
      method: "post",
      data: apiJsonGetOneTableParams(TABLE_NAME, { id }, apiJsonPageQuery(1, 1)),
    });
  },

  /**
   *  添加apijson校验配置
   *
   *  @param data apijson校验配置表单数据
   */
  create(data: RequestForm) {
    return request({
      url: `${APIJSON_BASE_URL}/json/post`,
      method: "post",
      data: apiJsonPostTableParams(
        TABLE_NAME,
        {
          ...(data as ApiJsonTableParams),
        },
        TABLE_NAME
      ),
    });
  },

  /**
   * 更新apijson校验配置
   *
   * @param id apijson校验配置ID
   * @param data apijson校验配置表单数据
   */
  update(id: string, data: RequestForm) {
    return request({
      url: `${APIJSON_BASE_URL}/json/put`,
      method: "post",
      data: apiJsonPostTableParams(
        TABLE_NAME,
        {
          id,
          ...(data as ApiJsonTableParams),
        },
        TABLE_NAME
      ),
    });
  },

  /**
   * 批量删除apijson校验配置，多个以英文逗号(,)分割
   *
   * @param ids apijson校验配置ID字符串，多个以英文逗号(,)分割
   */
  deleteByIds(ids: string) {
    return request({
      url: `${APIJSON_BASE_URL}/json/delete`,
      method: "post",
      data: apiJsonPostTableParams(
        TABLE_NAME,
        {
          "id{}": ids.split(","),
        },
        TABLE_NAME
      ),
    });
  },
};

export default RequestAPI;

/** apijson校验配置分页查询参数 */
export interface RequestPageQuery extends PageQuery {
  /** 唯一标识 */
  id?: number;
  /** 调试 */
  debug?: number;
  /** 请求方式 */
  method?: string;
  /** 标签 */
  tag?: string;
}

/** apijson校验配置表单对象 */
export interface RequestForm {
  /** 唯一标识 */
  id?: number;
  /** 调试 */
  debug?: number;
  /** 版本 */
  version?: number;
  /** 请求方式 */
  method?: string;
  /** 标签 */
  tag?: string;
  /** 校验结构JSON */
  structure?: object;
  /** 详细说明 */
  detail?: string;
  /** 创建日期 */
  date?: Date;
}

/** apijson校验配置分页对象 */
export interface RequestPageVO {
  /** 唯一标识 */
  id?: number;
  /** 调试 */
  debug?: number;
  /** 版本 */
  version?: number;
  /** 请求方式 */
  method?: string;
  /** 标签 */
  tag?: string;
  /** 校验结构JSON */
  structure?: object;
  /** 详细说明 */
  detail?: string;
  /** 创建日期 */
  date?: Date;
}
