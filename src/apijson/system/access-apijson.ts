import request from "@/utils/request";
import {
  apiJsonGetOneTableParams,
  apiJsonOmit,
  apiJsonPageQuery,
  apiJsonPostTableParams,
} from "@/utils/apijson";

const APIJSON_BASE_URL = "/api";
const TABLE_NAME = "Access";

const AccessAPI = {
  /** 获取apijson权限配置分页数据 */
  getPage(queryParams?: AccessPageQuery) {
    return request<any, PageResult<AccessPageVO[]>>({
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
   * 获取apijson权限配置表单数据
   *
   * @param id apijson权限配置ID
   * @returns apijson权限配置表单数据
   */
  getFormData(id: number) {
    return request<any, PageResult<AccessForm[]>>({
      url: `${APIJSON_BASE_URL}/json/get`,
      method: "post",
      data: apiJsonGetOneTableParams(TABLE_NAME, { id }, apiJsonPageQuery(1, 1)),
    });
  },

  /**
   *  添加apijson权限配置
   *
   *  @param data apijson权限配置表单数据
   */
  create(data: AccessForm) {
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
   * 更新apijson权限配置
   *
   * @param id apijson权限配置ID
   * @param data apijson权限配置表单数据
   */
  update(id: string, data: AccessForm) {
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
   * 批量删除apijson权限配置，多个以英文逗号(,)分割
   *
   * @param ids apijson权限配置ID字符串，多个以英文逗号(,)分割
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

export default AccessAPI;

/** apijson权限配置分页查询参数 */
export interface AccessPageQuery extends PageQuery {
  /** 实际表名 */
  name?: string;
  /** 表别名 */
  alias?: string;
}

/** apijson权限配置表单对象 */
export interface AccessForm {
  /** 调试 */
  debug?: number;
  /** 数据库名/模式 */
  schema?: string;
  /** 实际表名 */
  name?: string;
  /** 表别名 */
  alias?: string;
  /** 允许 get 的角色列表 */
  get?: string;
  /** 允许 head 的角色列表 */
  head?: string;
  /** 允许 gets 的角色列表 */
  gets?: string;
  /** 允许 heads 的角色列表 */
  heads?: string;
  /** 允许 post 的角色列表 */
  post?: string;
  /** 允许 put 的角色列表 */
  put?: string;
  /** 允许 delete 的角色列表 */
  delete?: string;
  /** 创建时间 */
  date?: Date;
  detail?: string;
}

/** apijson权限配置分页对象 */
export interface AccessPageVO {
  id?: number;
  /** 调试 */
  debug?: number;
  /** 数据库名/模式 */
  schema?: string;
  /** 实际表名 */
  name?: string;
  /** 表别名 */
  alias?: string;
  /** 允许 get 的角色列表 */
  get?: string;
  /** 允许 head 的角色列表 */
  head?: string;
  /** 允许 gets 的角色列表 */
  gets?: string;
  /** 允许 heads 的角色列表 */
  heads?: string;
  /** 允许 post 的角色列表 */
  post?: string;
  /** 允许 put 的角色列表 */
  put?: string;
  /** 允许 delete 的角色列表 */
  delete?: string;
  /** 创建时间 */
  date?: Date;
  detail?: string;
}
