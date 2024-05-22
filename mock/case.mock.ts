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
]);
