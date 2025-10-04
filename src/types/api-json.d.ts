import { number } from "echarts/core";
import { Interface } from "readline";

declare global {
  /**
/**
 * 分页查询参数
 */
  interface ApiJsonPageQuery {
    page: number;
    count: number;
  }
  /**
   * 表查询条件
   */
  interface ApiJsonTableParams {
    [key: string]: string | number | Array<number | string> | undefined | null;
    /**
     * 字段过滤, "id,date,content:text"
     * 别名写法：content:time
     */
    "@column"?: string;
    /**
     * 排序, "date-,id,content+"
     */
    "@order"?: string;
  }

  /**
   * 查询类型
   */
  enum ApiJsonGetQueryType {
    /**
     * 只查询总数
     */
    COLUMN = 1,
    /**
     * 查询并返回所有数据
     */
    DEFAULT = 2,
  }

  interface ApiJsoParams {
    /**
     * {表名： 查询条件}
     */
    [key: string]: ApiJsonTableParams | any;
    query?: ApiJsonGetQueryType;
    tag?: string;
    page?: number;
    count?: number;
  }

  /**
   * 查询总数
   */
  interface ApiJsonGetParams {
    "[]": ApiJsoParams;
    "total@"?: "/[]/total";
  }

  /**
   * 删除
   */
  interface ApiJsonPutParams {
    [key: string]: ApiJsonTableParams;
    tag: string;
  }

  interface ApiJsonPageQueryResult<T = any> {
    code: number;
    msg: string;
    ok: boolean;
    time: number;
    "[]"?: Array<T>;
  }

  interface PaginationInfo {
    total: number;
    count: number;
    page: number;
    max: number;
    more: boolean;
    first: boolean;
    last: boolean;
  }

  interface ApiJsonResponse<T = any> {
    code: number;
    msg: string;
    ok: boolean;
    time: number;
    [key: string]: T;
    count?: number;
    page?: number;
    listInfo?: PaginationInfo;
    listTotal?: number;
    "[]"?: Array<T>;
  }
}

export {};
