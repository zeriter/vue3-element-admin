import { apiJsonGetOneTableParams, apiJsonOmit, apiJsonPageQuery } from "@/utils/apijson";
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
    return request<any, RequestForm>({
      url: `${REQUEST_BASE_URL}/${id}/form`,
      method: "get",
    });
  },

  /**
   *  添加apijson校验配置
   *
   *  @param data apijson校验配置表单数据
   */
  create(data: RequestForm) {
    return request({
      url: `${REQUEST_BASE_URL}`,
      method: "post",
      data,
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
      url: `${REQUEST_BASE_URL}/${id}`,
      method: "put",
      data,
    });
  },

  /**
   * 批量删除apijson校验配置，多个以英文逗号(,)分割
   *
   * @param ids apijson校验配置ID字符串，多个以英文逗号(,)分割
   */
  deleteByIds(ids: string) {
    return request({
      url: `${REQUEST_BASE_URL}/${ids}`,
      method: "delete",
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
  structure?: string;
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
  structure?: string;
  /** 详细说明 */
  detail?: string;
  /** 创建日期 */
  date?: Date;
}
