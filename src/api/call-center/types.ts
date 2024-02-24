/**
 * 角色查询参数
 */
export interface PhoneRouteQuery extends PageQuery {
  keywords?: string;
}

/**
 * 电话路由分页对象
 */
export interface PhoneRoutePageVO {
  /**
   * ID
   */
  id?: number;
  /**
   * 被叫号码标签
   */
  calleeNumber?: string;
  /**
   * 被叫号码技能组ID
   */
  calleeSkillId?: number;
  /**
   * 座机区号
   */
  areaCode?: string;
  /**
   * 省份
   */
  province?: string;
  /**
   * 城市
   */
  city?: string;
  /**
   * 电话号码，去掉0086前缀
   */
  callerNumber?: string;
  /**
   * 坐席人员ID
   */
  userId?: number;
  /**
   * 坐席人员姓名
   */
  userName?: string;
  /**
   * 创建时间
   */
  createTime?: string;

  /**
   * 是否禁用
   */
  disable?: number;
}

/**
 * 电话坐席分配分页
 */
export type PhoneRoutePageResult = PageResult<PhoneRoutePageVO[]>;

export interface Project {
  /**
   * ID
   */
  id: number;
  /**
   * 项目名称
   */
  name: string;
  /**
   * 项目名称
   */
  alias: string;
}

export interface AreaCode {
  /**
   * ID
   */
  id: number;
  /**
   * 座机区号
   */
  code: string;
  /**
   * 座机区号对应省份
   */
  province: string;
  /**
   * 座机区号对应城市
   */
  city: string;
}

export interface UserTelphone {
  /**
   * ID
   */
  id: number;
  /**
   * 用户ID
   */
  userId: number;
  /**
   * 用户名称
   */
  userName: string;
  /**
   * 管理系统用户ID
   */
  sysUserId: number;
  /**
   * 管理系统用户名
   */
  sysUserName: string;
  /**
   * 话机类型
   */
  telType?: string;
  /**
   * 坐席话机号码
   */
  innerNumber?: string;
  /**
   * 创建时间
   */
  createTime?: string;
}

/**
 * 电话坐席表单对象
 */
export interface PhoneRouteForm {
  /**
   * ID
   */
  id?: number;
  /**
   * 项目名称
   */
  project?: string;
  /**
   * 座机区号
   */
  areaCode?: string[];
  /**
   * 电话号码，去掉0086前缀
   */
  callerNumber?: string;
  /**
   * 坐席人员
   */
  userName?: string;
}
