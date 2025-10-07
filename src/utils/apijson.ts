import { ApiCodeEnum, ApiJsonCodeEnum } from "@/enums";
import { table } from "console";
import request from "@/utils/request";

// 工具类型：将单个 snake_case 字符串转为 camelCase
type SnakeToCamel<S extends string> = S extends `${infer T}_${infer U}`
  ? `${T}${Capitalize<U>}`
  : S;

// 将对象第一层的 key 从 snake_case 转为 camelCase
type ToCamelCase<T> = {
  [K in keyof T as SnakeToCamel<string & K>]: T[K];
};

// 实现函数（仅处理第一层）
function keysToCamelCase<T extends Record<string, any>>(obj: T): ToCamelCase<T> {
  const result = {} as any;
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      // 转换 key: snake_case -> camelCase
      const camelKey = key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
      result[camelKey] = obj[key]; // 直接赋值，不递归
    }
  }
  return result;
}

// 工具函数：将 camelCase 转换为 snake_case
function camelToSnake(str: string): string {
  return str.replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase();
}

// 非递归版本：将 camelCase 转换为 snake_case
function camelToSnakeKeys<T extends object>(obj: T): { [key: string]: any } {
  const result: { [key: string]: any } = {};

  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      const snakeKey = camelToSnake(key);
      result[snakeKey] = obj[key]; // 直接赋值，不做递归处理
    }
  }

  return result;
}

/**
 * apijson 分页
 * @param page 当前页
 * @param size 每页数量
 * @returns ApiJsonPageQuery
 */
export function apiJsonPageQuery(page: number = 1, size: number = 10): ApiJsonPageQuery {
  return {
    page: page - 1,
    count: size,
  };
}

/**
 * PageQuery 转换为 ApiJsonPageQuery
 * @param pager
 * @returns
 */
export function PageQueryToApiJsonPageQuery(pager: PageQuery): ApiJsonPageQuery {
  if (pager.pageNum === undefined || pager.pageSize === undefined) {
    return apiJsonPageQuery();
  }
  return apiJsonPageQuery(pager.pageNum, pager.pageSize);
}

/**
 * 忽略对象属性
 * @param obj
 * @param keys 忽略的key
 * @returns
 * apiJsonOmit(obj, 'key1', 'key2', ...)
 */
export function apiJsonOmit<T extends object, K extends keyof T>(
  obj: T | undefined,
  ...keys: K[]
): Omit<T, K> {
  if (!obj) {
    return {} as Omit<T, K>;
  }
  const result = { ...obj };
  keys.forEach((key) => {
    delete result[key];
  });
  return result;
}

/**
 * ApiJsonResponse 转换为 ApiResponse
 * @param res
 * @returns
 */
export function apiJsonResponseToApiResponse(res: ApiJsonResponse): ApiResponse {
  const code = res.code === ApiJsonCodeEnum.SUCCESS ? ApiCodeEnum.SUCCESS : ApiCodeEnum.ERROR;
  const data = res["[]"] as { [key: string]: ApiJsonTableParams }[];
  const list = data ? data.map((e) => keysToCamelCase(Object.values(e)[0])) : [];
  return {
    code,
    data: {
      list,
      total: res.listInfo?.total,
      page: res.listInfo?.page,
      count: res.listInfo?.count,
    },
    msg: res.msg,
  };
}

/**
 * 单表查询，拼接get请求表参数
 * @param tableName
 * @param params
 * @param pager
 * @param query
 * @returns
 */
export function apiJsonGetOneTableParams(
  tableName: string,
  params: ApiJsonTableParams,
  pager: ApiJsonPageQuery | undefined = undefined,
  query: ApiJsonGetQueryType | undefined = 2
): ApiJsonGetParams {
  return {
    "[]": {
      [tableName]: camelToSnakeKeys(params),
      query,
      page: pager?.page,
      count: pager?.count,
    },
    "total@": "/[]/total",
  };
}

/**
 * 多表查询，拼接get请求参数
 * @param tables
 * @param pager
 * @param query
 * @returns
 */
export function apiJsonGetTableParams(
  tables: ApiJsonTableParams,
  pager: ApiJsonPageQuery | undefined = undefined,
  query: ApiJsonGetQueryType | undefined = 2
): ApiJsonGetParams {
  return {
    "[]": {
      ...camelToSnakeKeys(tables),
      query,
      page: pager?.page,
      count: pager?.count,
    },
    "total@": "/[]/total",
  };
}

export function apiJsonPostTableParams(
  tableName: string,
  params: ApiJsonTableParams,
  tag: string
): ApiJsonPutParams {
  return {
    [tableName]: camelToSnakeKeys(params),
    tag,
  } as ApiJsonPutParams;
}
