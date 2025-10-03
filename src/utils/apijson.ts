import { ApiCodeEnum, ApiJsonCodeEnum } from "@/enums";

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

export function apiJsonGetParams(
  tableName: string,
  params: ApiJsonGetTableParams,
  pager: ApiJsonPageQuery | undefined = undefined,
  query: ApiJsonGetQueryType | undefined = 2
): ApiJsonGetParams {
  return {
    "[]": {
      [tableName]: params,
      query,
      page: pager?.page,
      count: pager?.count,
    },
    "total@": "/[]/total",
  };
}

export function apiJsonResponseToApiResponse(res: ApiJsonResponse): ApiResponse {
  const code = res.code === ApiJsonCodeEnum.SUCCESS ? ApiCodeEnum.SUCCESS : ApiCodeEnum.ERROR;
  const data = res["[]"] as any[];
  const list = data.map((e) => Object.values(e)[0]);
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
