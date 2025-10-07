import Dexie from "dexie";
import * as CryptoJS from "crypto-js";

import { useUserStoreHook } from "@/store/modules/user-store";
import dayjs from "dayjs";

// 定义实体类
interface DraftTable<T> {
  id?: number; // 主键，自增
  user: string; // 当前登录用户名
  module: string; // 草稿所属功能模块
  name: string; // 草稿名称
  remarks: string;
  data: T;
  date?: string;
}

class MyDatabase extends Dexie {
  // 声明表的类型
  draft!: Dexie.Table<DraftTable<any>, number>; // <Entity, PrimaryKey>

  SECRET_KEY = "f47ac10b-58cc-4372-a567-0e02b2c3d479"; // 建议从环境变量或安全方式获取
  constructor() {
    super("MyDatabase"); // 数据库名称
    this.version(1).stores({
      // 草稿类型表
      draft: "++id, user, module, name, date", // 定义索引字段
    });
  }

  encryptData(data: any): string {
    const jsonString = typeof data === "string" ? data : JSON.stringify(data);
    return CryptoJS.AES.encrypt(jsonString, this.SECRET_KEY).toString();
  }

  decryptData(cipherText: string): any {
    const bytes = CryptoJS.AES.decrypt(cipherText, this.SECRET_KEY);
    const plaintext = bytes.toString(CryptoJS.enc.Utf8);
    if (!plaintext) return null;
    try {
      return JSON.parse(plaintext);
    } catch {
      return plaintext; // 可能是普通字符串
    }
  }

  /**
   * 添加数据
   * @param name 草稿名
   * @param module 功能模块
   * @param remarks 描述
   * @param data 存储的数据
   * @param encrypted 是否加密数据
   * @returns
   */
  async addDraft<T>(
    module: string,
    name: string,
    data: T,
    remarks: string = "",
    encrypted: boolean = false
  ): Promise<number> {
    const userStore = useUserStoreHook();
    const encryptedData = this.encryptData(data);
    return await this.draft.add({
      user: userStore.userInfo.username || "",
      name,
      module,
      remarks,
      data: encrypted ? encryptedData : data,
      date: dayjs().format("YYYY-MM-DD HH:mm:ss"),
    });
  }

  /**
   *
   * @param id
   * @returns
   */
  async getDraftById<T>(id: number, decrypt: boolean = false): Promise<DraftTable<T> | undefined> {
    const record = await this.draft.get(id);
    if (!record) return undefined;
    if (decrypt) {
      record.data = this.decryptData(record.data);
    }
    return record;
  }

  /**
   * 根据名称获取数据
   * @param name
   * @param decrypt
   * @returns
   */
  async getDraftByName<T>(
    name: string,
    module: string,
    decrypt: boolean = false
  ): Promise<DraftTable<T> | undefined> {
    const userStore = useUserStoreHook();
    const record = await this.draft
      .where("name")
      .equals(name)
      .filter((item) => item.module === module && item.user === userStore.userInfo.username)
      .first();
    if (!record) return undefined;
    if (decrypt) {
      record.data = this.decryptData(record.data);
    }
    return record;
  }

  /**
   * 获取所有数据
   * @param module 功能模块
   * @param decrypt 是否解密数据
   * @returns
   */
  async getAllDraft<T>(module: string, decrypt: boolean = false): Promise<DraftTable<T>[]> {
    const userStore = useUserStoreHook();
    const records = await this.draft
      .where("module")
      .equals(module)
      .filter((item) => item.user === userStore.userInfo.username)
      .toArray();
    return decrypt
      ? records.map((r) => {
          r.data = this.decryptData(r.data);
          return r;
        })
      : records;
  }

  async updateDraft<T>(id: number, data: T, encrypted: boolean = false): Promise<boolean> {
    const record = await this.draft.get(id);
    if (!record) return false;

    // 准备要更新的字段
    const updatedCount = await this.draft.update(id, {
      data: encrypted ? this.encryptData(data) : data,
      date: dayjs().format("YYYY-MM-DD HH:mm:ss"),
    });
    return updatedCount > 0;
  }

  async deleteDraftById(id: number): Promise<boolean> {
    const record = await this.draft.get(id);
    if (!record) return false;
    await this.draft.delete(id); // 删除操作无返回值
    const exists = await this.draft.get(id); // 再次查询确认是否删除
    return !exists; // 如果不存在则说明删除成功
  }
}

// 实例化数据库
const db = new MyDatabase();
export { db, type DraftTable };
