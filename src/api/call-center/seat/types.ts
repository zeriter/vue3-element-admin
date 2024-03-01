export interface Seat {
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

  deleted: number;
}
