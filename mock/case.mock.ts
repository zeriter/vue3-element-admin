import path from "path";
import { createDefineMock } from "vite-plugin-mock-dev-server";

const defineMock = createDefineMock((mock) => {
  mock.url = path.join(import.meta.env.VITE_APP_BASE_API, mock.url); // 路径会拼接为: /dev-api + url
});

export default defineMock([
  {
    url: "/api/v1/case/llm/action/update",
    method: ["GET", "POST"],
    body: { code: "00000", data: 11380, msg: "一切ok" },
  },
  {
    url: "/api/v1/case/push/l1ist",
    method: ["GET"],
    body: {
      code: "00000",
      data: {
        list: [
          {
            id: 1043,
            userId: 9,
            pushTime: "2024-04-05 20:51:16",
            content:
              "24年4月5日08:28贵公司帐户尾号0231转入人民币650.00[互联汇入24040500071478]杜晶,尾号6530杜晶【浦发银行】",
            createTime: "2024-04-05 23:13:35",
            updateTime: "2024-04-06T18:27:25",
            userName: "杜晶",
          },
          {
            id: 1044,
            userId: 58,
            pushTime: "2024-04-05 20:51:16",
            content:
              "24年4月5日10:43贵公司帐户尾号0231转入人民币1,250.00[互联汇入24040500167257]手机银行转账,尾号1867李波【浦发银行】",
            createTime: "2024-04-05 23:14:46",
            updateTime: "2024-04-06T18:27:25",
            userName: "李波",
          },
          {
            id: 1040,
            userId: 46,
            pushTime: "2024-04-04 20:51:16",
            content:
              "24年4月4日01:30贵公司帐户尾号0231转入人民币490.00[互联汇入24040400021606],尾号4267张盼盼【浦发银行】",
            createTime: "2024-04-04 21:13:15",
            updateTime: "2024-04-06T18:27:25",
            userName: "张盼盼",
          },
          {
            id: 1041,
            userId: 40,
            pushTime: "2024-04-04 20:51:16",
            content:
              "24年4月4日10:50贵公司帐户尾号0231转入人民币4,141.58[互联汇入24040400168962]还款,尾号8072马翔【浦发银行】",
            createTime: "2024-04-04 21:14:04",
            updateTime: "2024-04-06T18:27:25",
            userName: "马翔",
          },
          {
            id: 1029,
            userId: 42,
            pushTime: "2024-04-03 20:51:16",
            content: null,
            createTime: "2024-04-03 20:51:16",
            updateTime: "2024-04-06T18:27:25",
            userName: "蒋桂勇",
          },
          {
            id: 1030,
            userId: 76,
            pushTime: "2024-04-03 20:51:16",
            content: null,
            createTime: "2024-04-03 20:51:49",
            updateTime: "2024-04-06T18:27:25",
            userName: "吴勇庆",
          },
          {
            id: 1031,
            userId: 11,
            pushTime: "2024-04-03 20:51:16",
            content: null,
            createTime: "2024-04-03 20:52:10",
            updateTime: "2024-04-06T18:27:25",
            userName: "房金泉",
          },
          {
            id: 1032,
            userId: 25,
            pushTime: "2024-04-03 20:51:16",
            content: null,
            createTime: "2024-04-03 20:52:30",
            updateTime: "2024-04-06T18:27:25",
            userName: "唐俊",
          },
          {
            id: 1033,
            userId: 14,
            pushTime: "2024-04-03 20:51:16",
            content: null,
            createTime: "2024-04-03 20:52:46",
            updateTime: "2024-04-06T18:27:25",
            userName: "李宇",
          },
          {
            id: 1034,
            userId: 36,
            pushTime: "2024-04-03 20:51:16",
            content: null,
            createTime: "2024-04-03 20:53:07",
            updateTime: "2024-04-06T18:27:25",
            userName: "施源",
          },
        ],
        total: 530,
      },
      msg: "一切ok",
    },
  },
  {
    url: "/api/v1/case/scanned_doc/entrance/list",
    method: ["GET"],
    body: {
      code: "00000",
      data: {
        list: [
          {
            id: 1043,
            filename: "测试文书-很长很长很长很长很长很长很长的名字",
            ossKey:
              "http://weilin.faxinai.cn/prod-api/api/v1/files/view?fullpath=oss://sms_attachments/20240517/083802410c55472e9278e8b5b2ecbb9a.pdf",
            state: "已处理",
            scanTime: "2024-04-05 20:51:16",
            createTime: "2024-04-05 23:13:35",
            createUserName: "陈XX",
            lastEditUserName: "刘XX",
            caseId: 1111,
            caseLawyer: "结案池",
            court: "XXX法院",
            plaintiff: "XX原告",
            defendant: "XX被告",
            caseNumber: "第xxxxx批",
            executor: "XX承办人",
            executorIdentity: "XX承办人身份",
            executorPhone: "13312341234",
            feeType: "受理费",
            feeAmount: 88,
            courtTime: "2024-05-05 20:51:16",
            ocrText:
              "申请人：武汉红色森林商务咨询有限公司，住所地:湖北省武汉市东湖新技术开发区佛祖岭街道湖新路 9 号（光谷和昌城 A地块）2 幢 1 层 5 号-27。法定代表人:王卉，总经理。委托诉讼代理人：任远，广东云云律师事务所律师。申请人:杜成，男，1992 年 6 月 13 日出生，公民身份证号:150404199206130013，蒙古族，无职业，住内蒙古自治区赤峰松山区锡泊河小区 1 号楼 1 单元 131 室。本院于 2024 年 4 月 24 日立案受理申请人武汉红色森林商务咨询有限公司与杜成关于司法确认调解协议的申请并进行了审查，现已审查终结。申请人因追偿权纠纷，于 2024 年 4 月 21 日经赤峰市松山区涉诉纠纷人民调解委员会主持调解，达成调解协议如下：杜成偿还武汉红色森林商务咨询有限公司代偿款本",
          },
        ],
        total: 530,
      },
      msg: "一切ok",
    },
  },
]);
