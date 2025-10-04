import request from "@/utils/request";
import {
  apiJsonGetOneTableParams,
  apiJsonOmit,
  apiJsonPageQuery,
  apiJsonPostTableParams,
} from "@/utils/apijson";

const APIJSON_BASE_URL = "/api";
const TABLE_NAME = "VehicleInfo";

const VehicleInfoAPI = {
  /** 获取车辆基本信息分页数据 */
  getPage(queryParams?: VehicleInfoPageQuery) {
    return request<any, PageResult<VehicleInfoPageVO[]>>({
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
   * 获取车辆基本信息表单数据
   *
   * @param id 车辆基本信息ID
   * @returns 车辆基本信息表单数据
   */
  getFormData(id: number) {
    return request<any, PageResult<VehicleInfoForm[]>>({
      url: `${APIJSON_BASE_URL}/json/get`,
      method: "post",
      data: apiJsonGetOneTableParams(TABLE_NAME, { id }, apiJsonPageQuery(1, 1)),
    });
  },

  /**
   *  添加车辆基本信息
   *
   *  @param data 车辆基本信息表单数据
   */
  create(data: VehicleInfoForm) {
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
   * 更新车辆基本信息
   *
   * @param id 车辆基本信息ID
   * @param data 车辆基本信息表单数据
   */
  update(id: string, data: VehicleInfoForm) {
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
   * 批量删除车辆基本信息，多个以英文逗号(,)分割
   *
   * @param ids 车辆基本信息ID字符串，多个以英文逗号(,)分割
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

export default VehicleInfoAPI;

/** 车辆基本信息分页查询参数 */
export interface VehicleInfoPageQuery extends PageQuery {
  /** 车辆唯一编号 */
  vehicleId?: string;
  /** 车牌号 */
  licensePlate?: string;
  /** 车辆识别代号(VIN) */
  vin?: string;
  /** 核定载客数 */
  seats?: number;
  /** 颜色 */
  color?: string;
  /** 变速箱类型 */
  gearboxType?: string;
  /** 车辆状态 */
  status?: string;
}

/** 车辆基本信息表单对象 */
export interface VehicleInfoForm {
  /** 车辆唯一编号 */
  vehicleId?: string;
  /** 车牌号 */
  licensePlate?: string;
  /** 车辆识别代号(VIN) */
  vin?: string;
  /** 品牌 */
  brand?: string;
  /** 车型 */
  model?: string;
  /** 车系 */
  series?: string;
  /** 发动机型号 */
  engineModel?: string;
  /** 发动机号 */
  engineNumber?: string;
  /** 购置日期 */
  purchaseDate?: Date;
  /** 购置价格 */
  purchasePrice?: number;
  /** 购自单位/个人 */
  purchaseFrom?: string;
  /** 注册日期 */
  registrationDate?: Date;
  /** 首次上牌日期 */
  firstRegistrationDate?: Date;
  /** 燃料类型 */
  fuelType?: string;
  /** 排量(L) */
  displacement?: number;
  /** 功率(kW) */
  power?: number;
  /** 核定载客数 */
  seats?: number;
  /** 核定载质量(吨) */
  tonnage?: number;
  /** 颜色 */
  color?: string;
  /** 变速箱类型 */
  gearboxType?: string;
  /** 车辆状态 */
  status?: string;
  /** 所属部门ID */
  ownerDeptId?: number;
  /** 当前驾驶人ID */
  currentDriverId?: number;
  /** 创建时间 */
  createdAt?: Date;
  /** 更新时间 */
  updatedAt?: Date;
  /** 扩展字段1 */
  extendedField1?: string;
  /** 扩展字段2 */
  extendedField2?: string;
  /** 扩展字段3 */
  extendedField3?: string;
}

/** 车辆基本信息分页对象 */
export interface VehicleInfoPageVO {
  /** 主键ID */
  id?: number;
  /** 车辆唯一编号 */
  vehicleId?: string;
  /** 车牌号 */
  licensePlate?: string;
  /** 车辆识别代号(VIN) */
  vin?: string;
  /** 品牌 */
  brand?: string;
  /** 车型 */
  model?: string;
  /** 车系 */
  series?: string;
  /** 发动机型号 */
  engineModel?: string;
  /** 发动机号 */
  engineNumber?: string;
  /** 购置日期 */
  purchaseDate?: Date;
  /** 购置价格 */
  purchasePrice?: number;
  /** 购自单位/个人 */
  purchaseFrom?: string;
  /** 注册日期 */
  registrationDate?: Date;
  /** 首次上牌日期 */
  firstRegistrationDate?: Date;
  /** 燃料类型 */
  fuelType?: string;
  /** 排量(L) */
  displacement?: number;
  /** 功率(kW) */
  power?: number;
  /** 核定载客数 */
  seats?: number;
  /** 核定载质量(吨) */
  tonnage?: number;
  /** 颜色 */
  color?: string;
  /** 变速箱类型 */
  gearboxType?: string;
  /** 车辆状态 */
  status?: string;
  /** 所属部门ID */
  ownerDeptId?: number;
  /** 当前驾驶人ID */
  currentDriverId?: number;
  /** 创建时间 */
  createdAt?: Date;
  /** 更新时间 */
  updatedAt?: Date;
  /** 扩展字段1 */
  extendedField1?: string;
  /** 扩展字段2 */
  extendedField2?: string;
  /** 扩展字段3 */
  extendedField3?: string;
}
