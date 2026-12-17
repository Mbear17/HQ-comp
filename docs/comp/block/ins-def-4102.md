# 填写开票信息

::: tip 组件说明
此组件用于在报账流程中填写发票开具信息，包括开票类型、购买方/销售方信息、商品服务明细及收件信息。常用于开票业务申请中的开票明细填报。
:::

## 图示

::: tip 待补充截图
本组件的界面截图待补充，补充后删除本提示。
:::

## 功能特性

- 支持开票类型选择（专票/普票，由后端根据已选开票内容映射）
- 支持「对方单位无需开票」勾选（`no_inv`，当前不参与 `inv_save` 报文）
- 购买方信息（名称、统一社会信用代码）与销售方信息并排展示，销售方只读
- 商品服务种类旁提示"如需选择页面未列示的其他商品服务种类，请先与财务处确认"
- 商品服务明细单行录入：种类、规格型号、单位、数量、单价、金额
- 数量 / 单价 / 金额三者联动：数量或单价变化自动算金额（数量×单价），金额变化反推单价（金额÷数量），回填为两位小数带千分位
- 数量 / 单价 / 金额只允许输入数字与小数（复用全局 `restore` / `check` / `format`）：聚焦去千分位、输入过滤非法字符、失焦格式化；数量不加千分位
- 含税/不含税开关切换，单价与金额列标签随开关联动；回填时取 `inv_editInit` 响应 `objectMap.tax_flag`（无值兜底 `'T'`）
- 税率/征收率与税额只读，由后端回算回填
- 价税合计支持大写与小写金额自动换算
- 附加信息：收件人邮箱、收件人电话、发票备注，并提示发票发送方式规则
- 购买方信用代码、收件人邮箱、收件人电话做严格格式校验（Element `rules`），提示显示在输入框下方且不撑高行高
- 各字段变更后 300ms 防抖自动保存，必填未齐或严格格式校验不通过时不调接口
- 保存成功后回填后端重算的单价/金额/税额与开票序号
- 保存时若存在数据检测提示（`datacheck_msg` 非空），保存后重跑 `inv_datacheck` 并通知框架刷新
- 查看模式（`detail`）以描述列表只读展示开票信息

## 使用示例

```html
<script type="text/javascript" charset="UTF-8">
    document.write('<script src="/saap/component/ins-def-4102.js?v=' + Date.now() +'" type="text/javascript" charset="UTF-8"><\/script>');
</script>

<!-- 一般配合框架使用 -->
<ins-def-4102
    v-if="item.panel_id === '4102'"
    :ref="'cpt' + item.panel_id"
    @re-load="reload"
    :datacheck_msg="datacheckMsgMap[item.panel_id] || ''"
></ins-def-4102>

<!-- 查看模式下使用 -->
<ins-def-4102 detail :apply_id="apply.apply_id"></ins-def-4102>
```

## API

### 属性

| 属性名         | 说明           | 类型      | 默认值 |
| :------------- | :------------- | :-------- | :----- |
| detail         | 是否为查看模式 | `Boolean` | false  |
| apply_id       | 业务单号       | `String`  | ''     |
| datacheck_msg  | 数据检测提示   | `String`  | ''     |
| divider        | 是否显示底部分割线 | `Boolean` | true   |

### 方法

| 方法名 | 说明                           | 类型                        |
| :----- | :----------------------------- | :-------------------------- |
| load   | 初始化加载（类型/列表/明细）   | `() => void`                |
| save   | 保存开票信息（detail 下跳过）  | `() => void`                |

组件内置固定方法：`callParentFunc()` 触发 `re-load` 通知框架刷新。

### 事件

| 事件名  | 说明               | 类型         |
| :------ | :----------------- | :----------- |
| re-load | 需要刷新框架时触发 | `() => void` |

## 接口说明

### 初始化开票类型与商品（编辑模式）

- 请求地址：`POST /ExpenseApplyUBankArrV2`

**请求参数**

| 字段 | 类型      | 是否必传 | 示例     | 说明     |
| ---- | --------- | -------- | -------- | -------- |
| ajax | `Boolean` | 是       | true     | 默认     |
| act  | `String`  | 是       | inv_init | 接口方法 |

**响应示例**
```json
{
    "success": true,
    "isOvertime": false,
    "objectMap": {
        "inv_type": "增值税普通发票",
        "inv_type_no": "02",
        "goods_taxno": "1010101",
        "invGood": {
            "goods_taxno": "1010101",
            "goods_name": "咨询服务费",
            "taxrate": 6
        }
    }
}
```

### 加载开票类型与商品（查看模式）

- 请求地址：`POST /ExpenseApplyUQuery`

**请求参数**

| 字段    | 类型      | 是否必传 | 示例                  | 说明     |
| ------- | --------- | -------- | --------------------- | -------- |
| ajax    | `Boolean` | 是       | true                  | 默认     |
| act     | `String`  | 是       | query_load_UBankArrV2Inv | 接口方法 |
| applyId | `String`  | 是       |                        | 业务单ID |

**响应示例**
```json
{
    "success": true,
    "isOvertime": false,
    "objectMap": {
        "inv_type": "增值税普通发票",
        "inv_type_no": "02",
        "goods_taxno": "1010101",
        "invGood": {
            "goods_taxno": "1010101",
            "goods_name": "咨询服务费",
            "taxrate": 6
        }
    }
}
```

### 加载开票申请列表

- 请求地址：`POST /ExpenseApplyUBankArrV2`

**请求参数**

| 字段 | 类型      | 是否必传 | 示例     | 说明     |
| ---- | --------- | -------- | -------- | -------- |
| ajax | `Boolean` | 是       | true     | 默认     |
| act  | `String`  | 是       | inv_load | 接口方法 |

**响应示例**
```json
{
    "success": true,
    "isOvertime": false,
    "objectMap": {
        "invApply": {},
        "invIssues": [
            { "apply_id": "20260101001", "inv_ord": "1" }
        ],
        "ubpApply": {}
    }
}
```

### 初始化开票编辑明细

- 请求地址：`POST /ExpenseApplyUBankArrV2`

**请求参数**

| 字段         | 类型      | 是否必传 | 示例           | 说明             |
| ------------ | --------- | -------- | -------------- | ---------------- |
| ajax         | `Boolean` | 是       | true           | 默认             |
| act          | `String`  | 是       | inv_editInit   | 接口方法         |
| inv_applyId  | `String`  | 是       | 20260101001    | 开票申请业务单ID |
| inv_applyOrd | `String`  | 是       | 1              | 开票序号         |

**响应示例**
```json
{
    "success": true,
    "isOvertime": false,
    "objectMap": {
        "inv_editapply": {
            "inv_type": "增值税普通发票",
            "unit_name": "某某公司",
            "unit_code": "91110000XXXXXXXX"
        },
        "inv_editissue": {
            "inv_type": "增值税普通发票",
            "unit_name": "某某公司",
            "unit_code": "91110000XXXXXXXX",
            "result_email": "test@example.com",
            "tax_tel": "13800138000",
            "remark": ""
        },
        "inv_editissuedtl": {
            "goods_taxno": "1010101",
            "list_standard": "",
            "list_unit": "次",
            "list_number": "1",
            "list_price": "1000.00",
            "list_amount": "1000.00",
            "list_taxamount": "60.00",
            "_prop": { "taxrate": 6 }
        },
        "tax_flag": "T"
    }
}
```

### 保存开票信息

- 请求地址：`POST /ExpenseApplyUBankArrV2`

**请求参数**

| 字段          | 类型      | 是否必传 | 示例          | 说明                                         |
| ------------- | --------- | -------- | ------------- | -------------------------------------------- |
| ajax          | `Boolean` | 是       | true          | 默认                                         |
| act           | `String`  | 是       | inv_save      | 接口方法                                     |
| inv_applyOrd  | `String`  | 否       | 1             | 有值则更新该序号；空则新建（maxOrd+1）       |
| formDatas     | `String`  | 是       | 见下方 JSON   | 开票信息 JSON 字符串                         |

**formDatas 示例**
```json
{
    "unit_name": "某某公司",
    "unit_code": "91110000XXXXXXXX",
    "list_standard": "",
    "list_unit": "次",
    "list_number": "1",
    "list_price": "1000.00",
    "invoice_amt": "1000.00",
    "tax_amt": "60.00",
    "deliver_email": "test@example.com",
    "tax_mphone": "13800138000",
    "invoice_note": "",
    "tax_flag": "T"
}
```

**响应示例**
```json
{
    "success": true,
    "isOvertime": false,
    "objectMap": {
        "inv_issue": { "inv_ord": "1" },
        "inv_issuedtl": {
            "list_taxamount": "60.00",
            "list_amount": "1000.00",
            "list_price": "1000.00"
        }
    }
}
```

**行为说明**：

- 300ms 防抖后才发起；`validateInvForm()` 校验必填/数值项（购买方名称、商品种类、单位、数量/单价/金额 > 0），未填齐直接跳过不调接口。
- 随后 `validateInvFormat()` 做严格格式校验（信用代码/邮箱/手机），有错误则**不提交** `inv_save`，只在对应输入框下方显示错误提示。
- 成功后用 `inv_issuedtl` 回填后端重算的税额、金额、单价（保留两位小数），并记录 `inv_issue.inv_ord` 供下次更新。
- `datacheck_msg` 非空时，保存成功后追加调用 `inv_datacheck`，完成后再 `callParentFunc()` 通知框架刷新。

### 开票信息数据检测

- 请求地址：`POST /ExpenseApplyUBankArrV2`

**请求参数**

| 字段 | 类型      | 是否必传 | 示例           | 说明     |
| ---- | --------- | -------- | -------------- | -------- |
| ajax | `Boolean` | 是       | true           | 默认     |
| act  | `String`  | 是       | inv_datacheck  | 接口方法 |

**响应示例**
```json
{
    "success": true,
    "isOvertime": false
}
```

## 版本说明

1. **销售方信息当前写死**

销售方名称与统一社会信用代码在前端暂写死（便于测试），后续有接口再替换：

```javascript
unit_name2: '北京科技大学',
unit_code2: '121000004000022245',
```

2. **加载链路**

编辑模式：`inv_init`（4101 已选类型/商品）→ `inv_load`（开票列表）→ `inv_editInit`（取第一条明细）；查看模式第一步改走 `query_load_UBankArrV2Inv`。接口支持多张开票单，当前功能只取第一条。

3. **`no_inv`（对方单位无需开票）未持久化**

该勾选只存在于前端 `inv_form.no_inv`，`inv_save` 的 `formDatas` 中不含此字段，后端不会保存。

4. **数量/单价/金额联动与输入限制（2026-12-11）**

数量、单价、金额三个输入框联动：数量或单价变化自动算金额（金额 = 数量 × 单价），金额变化反推单价（单价 = 金额 ÷ 数量），结果以两位小数带千分位回填。输入限制复用项目全局 `restore` / `check` / `format`（聚焦还原纯数字、输入只放行数字与单个小数点、失焦格式化）；**数量不加千分位**——后端 `ajax_inv_save` 对 `list_number` 走 `Formater.ntrim`，逗号会原样入库并导致 `list_priceNotax` 计算错误（`list_price` / `invoice_amt` / `tax_amt` 走 `Formater.nMoney`，会去逗号）。失焦时比对聚焦时的数值，未真正改动则不重算、不保存，避免只聚焦失焦导致金额被四舍五入漂移、以及无谓的保存请求。

5. **严格格式校验：信用代码 / 邮箱 / 手机（2026-12-16）**

- 用 Element 官方 `rules`（`el-form` + `el-form-item` 包裹；`el-form-item` 必须有 `el-form` 祖先，单独使用会抛错）。规则 `trigger` 统一设为 `'manual'`：失焦不触发，只在 `invSave` 防抖回调里调 `validateInvFormat()` 时执行（`el-form.validateField` 内部传 `trigger: ''`，会放行全部规则）。
- 规则：统一社会信用代码 18 位（GB 32100-2015，字符集不含 I/O/S/V/Z）或 15 位纯数字老税号；邮箱用项目严格 RFC5322 子集正则；手机号 `^1[3-9]\d{9}$`。
- 参与校验的字段 = 用户 `@focus` 过的 ∪ 有内容的；「没碰过 + 空」跳过（用户还没填到不提前标红）。正在打字的字段不参与本次校验（避免撞上半成品）。
- 校验出错误时**不提交** `inv_save`（后端不做格式校验）。错误提示以 Element 默认的绝对定位错误行显示在输入框下方，不撑高 form-item 高度。
- `inv_editInit` 回填数据后也会跑一遍 `validateInvFormat()`，刷新页面后回填的错值能看到提示。
- 样式钩子：`inv_apply_new.css` 的 `.ins-inv-fi`（`margin-bottom:0`、`min-width:0`、`.ins-inv-fi .el-input{width:100%}`）。

6. **`validateInvForm` 职责调整**

只保留必填/数值项（购买方名称、商品种类、单位、数量/单价/金额 > 0），不再包含格式检查；信用代码/邮箱/手机的格式校验移到 `validateInvFormat()`，作为发请求前的第二道门。

7. **含税标志回填（2026-12-17）**

`inv_editInit` 响应 `objectMap` 顶层新增 `tax_flag`（`"T"` 含税 / `"F"` 不含税），`invEditInit` 回填到 `inv_form.tax_flag`，无值时兜底 `'T'`。
