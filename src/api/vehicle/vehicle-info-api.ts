import { apiJsonGetParams, apiJsonPageQuery } from "@/utils/apijson";
import request from "@/utils/request";
import { apiJsonOmit } from "../../utils/apijson";

const VEHICLEINFO_BASE_URL = "/api/v1/vehicle-info";
const APIJSON_BASE_URL = "/api";
const VehicleInfoAPI = {
  /** 获取车辆基本信息分页数据 */
  getPage(queryParams?: VehicleInfoPageQuery) {
    return request<any, PageResult<VehicleInfoPageVO[]>>({
      url: `${VEHICLEINFO_BASE_URL}/page`,
      method: "get",
      params: queryParams,
    });
  },

  /** 获取车辆基本信息分页数据 */
  getPageApiJson(queryParams?: VehicleInfoPageQuery) {
    return request<any, PageResult<VehicleInfoPageVO[]>>({
      url: `${APIJSON_BASE_URL}/json/get`,
      method: "post",
      data: apiJsonGetParams(
        "VehicleInfo",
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
    return request<any, VehicleInfoForm>({
      url: `${VEHICLEINFO_BASE_URL}/${id}/form`,
      method: "get",
    });
  },

  /**
   *  添加车辆基本信息
   *
   *  @param data 车辆基本信息表单数据
   */
  create(data: VehicleInfoForm) {
    return request({
      url: `${VEHICLEINFO_BASE_URL}`,
      method: "post",
      data,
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
      url: `${VEHICLEINFO_BASE_URL}/${id}`,
      method: "put",
      data,
    });
  },

  /**
   * 批量删除车辆基本信息，多个以英文逗号(,)分割
   *
   * @param ids 车辆基本信息ID字符串，多个以英文逗号(,)分割
   */
  deleteByIds(ids: string) {
    return request({
      url: `${VEHICLEINFO_BASE_URL}/${ids}`,
      method: "delete",
    });
  },
};

export default VehicleInfoAPI;

/** 车辆基本信息分页查询参数 */
export interface VehicleInfoPageQuery extends PageQuery {}

/** 车辆基本信息表单对象 */
export interface VehicleInfoForm {
  /** 主键ID */
  id?: number;
  /** 车辆唯一编号（内部系统编号） */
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
  /** 燃料类型：汽油、柴油、电、混动、氢能源 */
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
  /** 变速箱类型：手动、自动、手自一体 */
  gearboxType?: string;
  /** 车辆状态：在用、停用、维修中、已报废、已转卖 */
  status?: string;
  /** 所属部门ID（无外键约束） */
  ownerDeptId?: number;
  /** 当前驾驶人ID（无外键约束） */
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
  /** 车辆唯一编号（内部系统编号） */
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
  /** 燃料类型：汽油、柴油、电、混动、氢能源 */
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
  /** 变速箱类型：手动、自动、手自一体 */
  gearboxType?: string;
  /** 车辆状态：在用、停用、维修中、已报废、已转卖 */
  status?: string;
  /** 所属部门ID（无外键约束） */
  ownerDeptId?: number;
  /** 当前驾驶人ID（无外键约束） */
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
