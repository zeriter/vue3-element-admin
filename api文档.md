# api文档 #
## 接口说明：

***开发测试接口***
> http://192.168.50.55:8989

***测试测试接口***
> 暂无

***生产环境接口***
> http://weilin.faxinai.cn


### 响应参数
| 参数   | 说明     |
|:-----|:-------|
| data | 响应数据   |
| msg  | 响应消息内容 |
| code | 响应状态码  |
### 响应状态
|  状态码  | 说明       |
|:-----:|:---------|
| 00000 | 请求成功     |
| A0400 | 用户请求参数错误 |
| B0001 | 系统异常     |



******
## 案件相关APi接口
***请求前缀***
> /api/v1/case/main

### 获取案件列表 
      
***接口地址：*** 
> `/listCases`

***请求方式：*** `GET`  

***接口描述：*** --  

***请求参数：***  

| 参数名称                       | 说明                  | 参数类型   | 必填    | 备注                                                                                                                                               |
|:---------------------------|:--------------------|:-------|:------|:-------------------------------------------------------------------------------------------------------------------------------------------------|
| keywords                   | 关键字(法院/被告姓名/省市区/案号) | string | false |                                                                                                                                                  |
| keywordsFollowup           | 关键字(办案日志)           | string | false |                                                                                                                                                  |
| eventRecordMethod          | 录入方式                | int    | false | 0:系统录入 1:人工录入                                                                                                                                    |        |
| eventTypes                 | 跟进类型                | array  | false | 110: "联系法院",120: "联系被告",130: "法院回联",140: "被告回联",150: "立案平台",160: "法院消息",170: "邮寄",180: "缴费",185: "开庭",188: "履行",190: "法律文书",200: "其他",6: "系统录入", |
| lawyerIds                  | 律师id                | array  | false |                                                                                                                                                  |
| lawyerAccountIds           | 提交律师账号              | array  | false |                                                                                                                                                  |
| fromLawyerIds              | 交接律师id              | array  | false |                                                                                                                                                  |
| batchIds                   | 批次模板id              | array  | false |                                                                                                                                                  |
| clientIds                  | 案源方ID               | array  | false |                                                                                                                                                  |
| spvIds                     | 原告id                | array  | false |                                                                                                                                                  |
| stateIds                   | 案件系统自身状态            | array  | false |                                                                                                                                                  |
| sueTplIds                  | 资金模板结构id            | array  | false |                                                                                                                                                  |
| submitStates               | 提交立案状态              | array  | false |                                                                                                                                                  |
| platformStates             | 立案平台状态              | array  | false |                                                                                                                                                  |
| courtIds                   | 法院id                | array  | false |                                                                                                                                                  |
| followStartTime            | 跟进时间-开始             | string | false |                                                                                                                                                  |
| followEndTime              | 跟进时间-结束             | string | false |                                                                                                                                                  |
| rpaPlatformUpdateStartTime | 立案平台更新时间-开始         | string | false |                                                                                                                                                  |
| rpaPlatformUpdateEndTime   | 立案平台更新时间-结束         | string | false |                                                                                                                                                  |
| categories                 | 标签类别                | array  | false | 立案情况 案件状态 还款方式                                                                                                                                   |
| labelKeys                  | 标签名                 | array  | false |                                                                                                                                                  |
| labelValues                | 标签值                 | array  | false |                                                                                                                                                  |
| provinces                  | 法院省份                | array  | false |                                                                                                                                                  |
| areaCodes                  | 法院城市区号              | array  | false |                                                                                                                                                  |
| caseIds                    | 案件id                | array  | false |                                                                                                                                                  |
| repayIntentIndex           | 是否高潜                | string | false | 是/否                                                                                                                                              |
| sortProp                   | 排序字段                | string | false |                                                                                                                                                  |
| sortOrder                  | 升序/降序               | string | false |                                                                                                                                                  |                  | string  |false||

***请求示例：***
> http://localhost:3000/prod-api/api/v1/case/main/listCases?pageNum=1&pageSize=10&lawyerIds=42&lawyerIds=30&sortProp=lastFollowTime&lawyerAccountIds=9&provinces=%E9%99%95%E8%A5%BF%E7%9C%81&areaCodes=0910&keywords=&eventRecordMethod=0

***响应参数：***


| 参数名称                     | 说明         | 参数类型   | 必填    | 备注                                   |
|:-------------------------|:-----------|:-------|:------|:-------------------------------------|
| data                     | 数据         | object | true  |                                      |
| list                     | 数据列表       | array  | true  |                                      |
| id                       | id         | int    | true  |                                      |
| lawyerId                 | 办案律师id     | int    | true  |                                      |
| lawyer                   | 办案律师       | string | true  |                                      |
| batchId                  | 批次号        | int    | true  |                                      |
| opsBatchName             | 委案批次       | string | true  |                                      |
| client                   | 案源方        | string | true  |                                      |
| spvId                    | 原告id       | string | true  |                                      |
| spvName                  | 原告公司       | string | true  |                                      |
| sueTplId                 | 诉讼模板id     | string | true  |                                      |
| sueTpl                   | 诉讼模板       | string | true  |                                      |
| repayIntentIndex         | 高潜客户指数     | string | false  |                                      |
| courtShortName           | 法院名称       | string | true  |                                      |
| ccProjectAlias           | 法院预计名称     | string | true  |                                      |
| areaCode                 | 地区code     | string | true  |                                      |
| areaCodeFullname         | 地区名称       | string | true  |                                      |
| assetCount               | 起诉的资产笔数    | int    | false  |                                      |
| borrowerName             | 被告姓名       | string | true  |                                      |
| idCardNumber             | 被告身份证号     | string | true  |                                      |
| sex                      | 性别         | string | false  |                                      |
| birthDate                | 生日         | date   | false  |                                      |
| ethnicity                | 种族         | string | false  |                                      |
| province                 | 被告住址省份     | string | false  |                                      |
| city                     | 被告住址城市     | string | false  |                                      |
| county                   | 被告住址区县     | string | false  |                                      |
| submitLawyerName         | 提交律师名称     | string | true  |                                      |
| submitSpvTel             | 提交原告电话     | string | false  |                                      |
| submitLawyerTel          | 提交律师电话     | string | false  |                                      |
| state                    | 案件状态       | string | true  |                                      |
| submitState              | 案件提交状态     | string | true  |                                      |
| rpaCaseId                | 提交立案的ID    | string | false  |                                      |
| platformState            | 立案平台案件状态   | string | false  |                                      |
| caseNumbersInfo          | 案号         | string | false  |                                      |
| lastFollowTime           | 最后跟进时间     | date   | false  |                                      |
| followRecords            | 办案日志       | array  | true  |                                      |
| smsEntranceBOs           | 短信信息       | array  | false  |                                      |
| effectiveActions         | 案件跟进日志     | array  | false  |                                      |
| labels                   | 案件标签       | object | false  |                                      |
| todoNotes                | 待办笔记       | string | false  |                                      |
| mailRequirements         | 邮寄要求       | string | false  |                                      |
| mailInfo                 | 邮寄信息       | string | false  |                                      |
| remarks                  | 备注         | string | false  |                                      |
| printSubmissionCount     | 打印提交次数     | int    | false  |                                      |
| lastPrintSubmissionTime  | 最近一次打印提交时间 | date   | false  |                                      |
| sueDate                  | 起诉日期       | date   | false  |                                      |
| overdueBaseAmount        | 诉讼本金基数     | double | false  | 用于计算诉讼利息的诉讼本金基数(未代偿即为剩余未还本金，否则为代偿总额) |
| overdueInterestStartDate | 逾期利息起算日期   | date   | false  | （通常为最后一笔代偿日期的次日）                     |
| overdueDays              | 逾期天数       | int    | false  | （逾期利息起算日期至起诉日期）                      |
| overdueInterestRate      | 逾期利息年利率    | double | false  |                                      |
| overdueInterestAmount    | 逾期利息       | double | false  | （代偿本金 x 逾期利息年利率 x 逾期天数/360）          |
| lawyerFeeAmount          | 律师费        | double | false  |                                      |
| travelFeeAmount          | 差旅费        | double | false  |                                      |
| sueDebtTotalAmount       | 债务总额       | double | false  | （代偿总额 + 逾期利息）                        |
| sueClaimTotalAmount      | 诉讼请求总额     | double | false  | （债务总额 + 律师费 + 差旅费）                   |
| total                    | 页数         | int    | false |                                      |

| 参数名称              | 说明      | 参数类型   | 必填   | 备注                                                          |
|:------------------|:--------|:-------|:-----|:------------------------------------------------------------|
| followRecords     | 数据列表    | array  | true |                                                             |
| id                | id      | int    | true |                                                             |
| caseId            | 案件id    | int    | true |                                                             |
| followTime        | 跟踪时间    | date   | true |                                                             |
| deleteTime        | 删除时间    | date   | false |                                                             |
| eventType         | 信息来源    | int    | true | 1:主动联系法院; 2:法院回联; 3:法院短信通知; 4:律师平台反馈; 5:执行操作; 6:系统录入; 7:其他' |
| content           | 内容      | String | true |                                                             |
| readTime          | 读取时间    | date   | true |                                                             |
| lsptMessageId     |         | string | true |                                                             |
| isCreatedBySystem | 是否管理员创建 | Byte   | false |                                                             |
| createUserId      | 创建人id   | int    | false |                                                             |
| createUserName    | 创建人名称   | string | false |                                                             |
| infoId            | 信息ID    | int    | false |                                                             |
| infoSource        | 信息来源    | string | false |                                                             |

| 参数名称           | 说明   | 参数类型  | 必填   | 备注 |
|:---------------|:-----|:------|:-----|:---|
| smsEntranceBOs | 数据列表 | array | true |    |

| 参数名称             | 说明   | 参数类型  | 必填   | 备注 |
|:-----------------|:-----|:------|:-----|:---|
| effectiveActions | 数据列表 | array | true |    |

| 参数名称   | 说明   | 参数类型  | 必填   | 备注 |
|:-------|:-----|:------|:-----|:---|
| labels | 数据列表 | array | true |    |


***响应示例：***


```json
{
    "code": "00000",
    "msg": "OK",
    "data": {
        "list": [
          {
            "id": 22271,
            "lawyerId": 42,
            "lawyer": "龙亮平",
            "batchId": null,
            "opsBatchName": "洋钱罐第3批-240406",
            "client": "洋钱罐",
            "spvId": null,
            "spvName": "武汉红色森林商务咨询有限公司",
            "sueTplId": null,
            "sueTpl": "洋钱罐3全国第3批-20240406",
            "repayIntentIndex": null,
            "courtShortName": "礼泉县人民法院",
            "ccProjectAlias": "洋钱罐第二批",
            "areaCode": "0910",
            "areaCodeFullname": "陕西省咸阳市",
            "assetCount": 1,
            "borrowerName": "张文鹏",
            "idCardNumber": "610425199601092814",
            "sex": "男",
            "birthDate": "1996-01-09",
            "ethnicity": "汉",
            "province": "陕西省",
            "city": "咸阳市",
            "county": "礼泉县",
            "submitLawyerName": null,
            "submitSpvTel": null,
            "submitLawyerTel": null,
            "state": "审查中",
            "submitState": "已提交",
            "rpaCaseId": "24500",
            "platformState": "审查不通过",
            "caseNumbersInfo": null,
            "lastFollowTime": "2024-05-17 17:55:02",
            "smsEntranceBOs": [],
            "effectiveActions": [],
            "labels": {},
            "todoNotes": null,
            "mailRequirements": null,
            "mailInfo": null,
            "remarks": null,
            "printSubmissionCount": null,
            "lastPrintSubmissionTime": null,
            "sueDate": "2024-04-06",
            "overdueBaseAmount": null,
            "overdueInterestStartDate": null,
            "overdueDays": null,
            "overdueInterestRate": null,
            "overdueInterestAmount": null,
            "lawyerFeeAmount": null,
            "travelFeeAmount": null,
            "sueDebtTotalAmount": 6861.47,
            "sueClaimTotalAmount": 9361.47,
            "followRecords": [
              {
                "createTime": "2024-05-17 17:56:38",
                "updateTime": "2024-05-17 17:56:38",
                "id": 324147,
                "caseId": 22271,
                "followTime": "2024-05-17 17:55:02",
                "deleteTime": null,
                "eventType": 130,
                "content": "18710369012先转诉前联调。",
                "readTime": "2024-05-17 17:56:38",
                "lsptMessageId": null,
                "isCreatedBySystem": 0,
                "createUserId": 42,
                "createUserName": "龙亮平",
                "infoId": null,
                "infoSource": null
              }
            ]
          }
        ]
    }
}
```

### 通过案件ID查询案件 
      
***接口地址：*** 
> `/{id}`

***请求方式：*** `GET`  

***接口描述：*** --  

***请求参数：***  


| 参数名称         | 说明   | 参数类型   | 必填    | 备注 |
|:-------------|:-----|:-------|:------|:---|
| id      | 案件id | int  | true  |    |

***请求示例：***
> http://localhost:3000/prod-api/api/v1/case/main/184515

***响应参数：***
> 同案件列表查询接口请求参数一致


***响应示例：***


```json
{
    "code": "00000",
    "msg": "OK",
    "data": {
        ...
    }
}
```

### 批量退案

***接口地址：***
> `/addBatchOpsBackCase`

***请求方式：*** `POST`

***接口描述：*** --

***请求参数：***


| 参数名称         | 说明   | 参数类型   | 必填    | 备注 |
|:-------------|:-----|:-------|:------|:---|
| caseIds      | 案件id | array  | true  |    |
| type         | 退案类型 | string | true  |    |
| remark       | 备注   | string | false |    |        |
| sendbackDate | 退案时间 | array  | true  |    |

**请求示例：**
```json
{
  "caseIds": [1,2,3,4,5],
  "type": "退案",
  "remark": "xxxx",
  "sendbackDate": "2024-06-13"
}
```

***响应参数：***


| 参数名称 | 说明 | 参数类型   | 必填   | 备注 |
|:-----|:---|:-------|:-----|:---|
| data |    | object | true |    |



***响应示例：***


```json
{
    "code": "00000",
    "msg": "OK",
    "data": {
        
    }
}
```

******


## 获取案件信息相关下拉选择数据源API
***请求前缀***
> /api/v1/case/misc


### 获取原告列表

***接口地址：***
> `/listSpvs`

***请求方式：*** `GET`

***接口描述：*** --

***请求参数：***
> 同案件列表查询接口请求参数一致

***响应参数：***


| 参数名称  | 说明    | 参数类型   | 必填   | 备注 |
|:------|:------|:-------|:-----|:---|
| data  |       | array  | true |    |
| id    | key   | int    | true |    |
| name  | value | string | true |    |
| alias | 别名    | string | true |    |
| count | 数量    | int    | true |    |

***响应示例：***


```json
{
    "code": "00000",
    "msg": "OK",
    "data": [
      {
        "id": 3,
        "name": "xxxx",
        "alias": null,
        "count": 14996
      }
    ]
}
```
******