# 国际差旅报销

::: tip 组件说明
此组件用于国际差旅报销场景，支持差旅行程与人员信息维护、多币种外币金额录入、汇率折算及折合人民币合计。常用于报账申请单中的国际差旅费用填报。
:::

## 图示

::: tip 待补充截图
本组件的界面截图待补充，补充后删除本提示。
:::

## 功能特性

- 存在行程费用类型（`amt_dealtype === '2011'`）时显示差旅行程子组件 `expense-apply-travel-car25`，支持行程表单回填与「添加出差人员」弹窗（`expense-apply-travel-staff`）
- 按费用类型分组录入多币种外币金额，可增删多行明细（费用类型过滤掉 `2511` / `2512`）
- 费用类型支持金额类型 2511 / 2512：2511 折合人民币总计只读展示、2512 可手工填写总金额（失焦后自动保存）
- 集成中国银行外汇牌价参考链接，便于录入现汇卖出价
- 汇率信息表格汇总各币种外币金额，按现汇卖出价自动折算人民币（折合人民币 = 外币金额 × 现汇卖出价 ÷ 100）
- 汇率或金额一有变动即触发 `travelSaveExp` → `carSave` → `refreshTotalAmt` 自动保存并回写总计
- 折合人民币总计实时联动，并随保存流程回写业务单
- 附件张数填写，仅允许输入数字
- 同一费用类型下相同币种校验，重复时提示「当前费用类型已经存在」并清空该行币种
- 汇率整数部分限制 5 位，超出时提示「整数部分不能超出5位」
- 支持数据检测提示（`datacheck_msg` 渲染 `datacheck-alert`）
- `save()` 前置校验：差旅行程明细必填、附件数量必填、出差人员必填且每人都要有职级
- 支持底部显示/隐藏分割线（`divider` 属性）

::: tip `detail` 与 `apply_id`
`detail` 仅用于跳过 `created()` 里的初始化（`traInit`），**当前没有任何页面对 3007 传 `detail`**；`apply_id` 在源码中声明后从未被读取，实际人员/附件数据来自 `car_init` 返回的 `apply.app_params01` 与 `vApplyId`。
:::

## 使用示例

```html
<script type="text/javascript" charset="UTF-8">
    document.write('<script src="/saap/component/ins-def-3007.js?v=' + Date.now() +'" type="text/javascript" charset="UTF-8"><\/script>');
</script>

<!-- 一般配合框架使用 -->
<ins-def-3007
    v-if="item.panel_id === '3007'"
    :ref="'cpt' + item.panel_id"
    @re-load="reload"
    :datacheck_msg="datacheckMsgMap[item.panel_id] || ''"
></ins-def-3007>
```

真实页面：`expense_apply_travel.html`（目前唯一使用方，未传 `detail` / `apply_id`）。

## API

### 属性

| 属性名         | 说明                                                       | 类型      | 默认值 |
| :------------- | :--------------------------------------------------------- | :-------- | :----- |
| detail         | 是否为查看模式：为 `true` 时跳过 `created()` 中的 `traInit` 初始化，**当前无页面使用** | `Boolean` | false  |
| apply_id       | 业务单号：源码中声明但**从未被读取**                       | `String`  | ''     |
| datacheck_msg  | 数据检测提示，传给内部 `datacheck-alert` 展示               | `String`  | ''     |
| divider        | 是否显示底部分割线（与“折合人民币总计｜附件”间的竖直分割线无关） | `Boolean` | true   |

### 方法

| 方法名         | 说明                                           | 类型                      |
| :------------- | :--------------------------------------------- | :------------------------ |
| load           | 重新执行 `traInit` 加载费用定义、人员与外币数据 | `() => void`              |
| save           | 顺序保存：`travelSave` → `travelSaveExp` → `busiSave` → `carSave` | `(vApplyId?: string) => void` |
| callParentFunc | 触发 `re-load` 通知框架刷新                    | `() => void`              |

- `save(vApplyId)` 只接收一个可选的业务单内存标识码（写入 `this.vApplyId` 后随 `busi_save` / `car_save` 一起提交），**不接收回调**。
- `save()` 内任一步校验不通过或接口失败即中断链路，只弹 `Valert` 提示，不会回滚已保存的步骤。
- 汇率/金额变动时的自动保存由 `refreshTableFc` / `refreshRowTableFc` 内部串联，不经过 `save()`。

### 事件

| 事件名  | 说明               | 类型         |
| :------ | :----------------- | :----------- |
| re-load | 需要刷新框架时触发 | `() => void` |

`refreshTotalAmt()` 计算出新的折合人民币总计并回写后发出；`save()` 链路末尾 `carSave` 成功后也会经 `refreshTotalAmt` 间接触发。

## 接口说明

### 加载业务费用定义

- 请求地址：`POST /ExpenseApply`

**请求参数**

| 字段 | 类型      | 是否必传 | 示例 | 说明     |
| ---- | --------- | -------- | ---- | -------- |
| ajax | `Boolean` | 是       | true | 默认     |
| act  | `String`  | 是       | busi_load | 接口方法 |

**响应示例**
```json
{
    "success": true,
    "isOvertime": false,
    "objectMap": {
        "busiDefs": [
            {
                "expend_code": "25-0099",
                "expend_name": "国际差旅费",
                "amt_dealtype": "2512",
                "e_desc": "费用说明"
            }
        ]
    }
}
```

### 初始化业务单（获取附件数、人员等）

- 请求地址：`POST /ExpenseApply`

**请求参数**

| 字段 | 类型      | 是否必传 | 示例 | 说明     |
| ---- | --------- | -------- | ---- | -------- |
| ajax | `Boolean` | 是       | true | 默认     |
| act  | `String`  | 是       | car_init | 接口方法 |

**响应示例**
```json
{
    "success": true,
    "isOvertime": false,
    "objectMap": {
        "apply": {
            "invoice_cnt": "2",
            "app_params01": "[[\"U001\",\"张三\",\"教授\"]]"
        },
        "vApplyId": "20260101001"
    }
}
```

### 加载外币及费用金额

- 请求地址：`POST /ExpenseApplyUTravelOld`

**请求参数**

| 字段 | 类型      | 是否必传 | 示例 | 说明     |
| ---- | --------- | -------- | ---- | -------- |
| ajax | `Boolean` | 是       | true | 默认     |
| act  | `String`  | 是       | load | 接口方法 |

**响应示例**
```json
{
    "success": true,
    "isOvertime": false,
    "objectMap": {
        "fctype": [
            { "fc_code": "USD", "fc_name": "美元", "fc_rate": "" }
        ],
        "expendfc": [
            { "expend_code": "25-0099", "fc_code": "USD", "fc_amt": "100", "fc_rate": "720.00" }
        ]
    }
}
```

### 保存差旅行程

- 请求地址：`POST /ExpenseApplyUTravelOld`

**请求参数**

| 字段      | 类型      | 是否必传 | 示例               | 说明                 |
| --------- | --------- | -------- | ------------------ | -------------------- |
| ajax      | `Boolean` | 是       | true               | 默认                 |
| act       | `String`  | 是       | saveTravel         | 接口方法             |
| formDatas | `String`  | 是       | {"2026-01": ["北京"]} | 差旅行程 JSON 字符串 |

**响应示例**
```json
{
    "success": true,
    "isOvertime": false
}
```

### 保存外币金额与汇率

- 请求地址：`POST /ExpenseApplyUTravelOld`

**请求参数**

| 字段      | 类型      | 是否必传 | 示例                                                        | 说明                                           |
| --------- | --------- | -------- | ----------------------------------------------------------- | ---------------------------------------------- |
| ajax      | `Boolean` | 是       | true                                                        | 默认                                           |
| act       | `String`  | 是       | saveCurrencys                                               | 接口方法                                       |
| formDatas | `String`  | 是       | {"amt25-0099":["100"],"fc25-0099":["USD"],"rates":"USD<3>720<2>"} | 金额/币种/汇率 JSON 字符串         |

**响应示例**
```json
{
    "success": true,
    "isOvertime": false
}
```

### 保存总金额与附件信息

- 请求地址：`POST /ExpenseApply`

**请求参数**

| 字段      | 类型      | 是否必传 | 示例                                                       | 说明                                                     |
| --------- | --------- | -------- | ---------------------------------------------------------- | -------------------------------------------------------- |
| ajax      | `Boolean` | 是       | true                                                       | 默认                                                     |
| act       | `String`  | 是       | car_save                                                   | 接口方法                                                 |
| formDatas | `String`  | 是       | {"busiCodes":"25-0099","amt25-0099":"720.00","apply_invcnt":"2","traveller":"U001/张三#教授"} | 业务编码/总金额/附件/人员 JSON |
| vApplyId  | `String`  | 是       | 20260101001                                                | 业务单内存标识码                                         |

**响应示例**
```json
{
    "success": true,
    "isOvertime": false
}
```

### 保存业务费用金额

- 请求地址：`POST /ExpenseApply`

**请求参数**

| 字段      | 类型      | 是否必传 | 示例                                            | 说明                   |
| --------- | --------- | -------- | ----------------------------------------------- | ---------------------- |
| ajax      | `Boolean` | 是       | true                                            | 默认                   |
| act       | `String`  | 是       | busi_save                                       | 接口方法               |
| formDatas | `String`  | 是       | {"open25-0099":"T","amt25-0099":"720.00"} | 费用开关与金额 JSON |
| vApplyId  | `String`  | 是       | 20260101001                                     | 业务单内存标识码       |

**响应示例**
```json
{
    "success": true,
    "isOvertime": false
}
```

### 保存链路与触发时机

组件内三段保存链路（均按顺序串行，前一步失败即中断）：

| 触发时机 | 链路 |
| --- | --- |
| 框架调用 `save(vApplyId)` | `saveTravel`（差旅明细+附件+人员）→ `saveCurrencys`（外币金额与汇率）→ `busi_save`（总金额）→ `car_save`（业务编码/金额/附件/人员） |
| 汇率表或外币金额变动 | `saveCurrencys` → `car_save` → `refreshTotalAmt`（由 `refreshTableFc` / `refreshRowTableFc` 内部串联） |
| 2512 总金额输入框失焦 | `busi_save` → `car_save` |

`refreshTotalAmt()` 在折合人民币总计 > 0 时写入 `form.totalAmt` 并置 `isNeedRefresh`，随后再跑一次 `busi_save` 并 `callParentFunc()` 通知框架刷新。

初始化 `traInit` 的请求顺序：`busi_load` 成功后再并行发起 `car_init`（取附件数与人员 `app_params01`、`vApplyId`）与 `/ExpenseApplyUTravelOld load`（取币种 `fctype` 与已录外币金额 `expendfc`），并据 `busiDefs` 中是否存在 `amt_dealtype === '2011'` 决定是否显示行程子组件。
