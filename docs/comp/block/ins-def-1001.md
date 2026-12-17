# 票据信息

::: tip 组件说明
此组件用于报销流程中的发票管理，支持移动端扫码提取、上传图片从发票池提取、按票号从发票池提取三种方式添加发票，并支持非税票据认证。常用于费用报销单关联发票信息。
:::

## 演示

<ComponentDemo />

## 图示

上方是三种添加发票的方式，下方卡片列表是**已加载到的票据**（一般会随单据自动带出），可分页浏览、点击预览图像、删除。

**1. 移动端扫描提取** — 微信"扫一扫"提取，增值税与非税票据均支持。

![移动端扫描提取](/images/cpt-img/ins-def-1001-scan.png)

**2. 上传图片从发票池提取** — 点击上传票据影像（png / jpg / jpeg / pdf）。

![上传图片从发票池提取](/images/cpt-img/ins-def-1001-upload.png)

**3. 按票号从发票池提取** — 增值税票输入发票右上角 20 位号码精确搜索，非税票据走「新增认证」。

![按票号从发票池提取](/images/cpt-img/ins-def-1001-by-no.png)

## 功能特性

- 支持三种发票提取方式：
  - 移动端扫描提取（微信"扫一扫"，增值税与非税票据均可提取）
  - 上传图片从发票池提取（支持 png、jpg、jpeg、pdf）
  - 按票号从发票池提取（支持单条输入与批量输入）
- 支持非税票据认证（发票代码、发票号码、开票日期、价税合计、校验码）
- 支持发票卡片列表展示（发票类型、销方名称、发票号码、开票日期、价税合计）
- 支持区分增值税发票与财政非税票据展示（非税卡片显示发票代码前 8 位 + 发票号码后 10 位，且不可点击预览图像）
- 支持票据图像预览（点击卡片查看大图，`el-image` 可再点开原图）
- 支持发票删除（带确认提示）
- 支持表格分页浏览
- 支持票号批量添加（弹窗内多行输入，确定后按行转为逗号分隔；真正提交前由 `formatInvoice` 统一中英文逗号/空格切分并去重）
- 支持纸质发票报销金额登记：勾选「我有纸质发票需要报销，金额：」并填写金额，金额失焦/回车或取消勾选时立即保存；金额必须是大于 0、最多两位小数的数字，清空金额即取消勾选
- 支持底部显示/隐藏分割线（`divider` 属性）

## 使用示例

```html
<script type="text/javascript" charset="UTF-8">
    document.write('<script src="/saap/component/ins-def-1001.js?v=' + Date.now() +'" type="text/javascript" charset="UTF-8"><\/script>');
</script>

<!-- 框架内挂载（真实写法见 expense_apply_travel.html / expense_apply_pay.html / expense_apply_Inspect.html） -->
<ins-def-1001
        v-if="item.panel_id === '1001'"
        :ref="'cpt' + item.panel_id"
        @re-load="reload" title="票据信息" :apply_id="item.apply_id"
>
</ins-def-1001>

<!-- 组件注册 -->
components: {
    'ins-def-1001': InsDef1001, //智能报账电子发票列表组件
}
```

> 真实页面还会绑 `:datacheck_msg="datacheckMsgMap[item.panel_id] || ''"`，但组件 `props` 只声明 `title`、`apply_id`、`divider` 三项，该属性不会被组件读取。

## API

### 属性

| 属性名    | 说明             | 类型     | 默认值 |
| :-------- | :--------------- | :------- | :----- |
| title     | 区域标题         | `String` | 无     |
| apply_id  | 业务单号         | `String` | 无     |
| divider   | 是否显示底部分割线 | `Boolean` | true   |

### 方法

| 方法名         | 说明                                       | 类型                       |
| :------------- | :----------------------------------------- | :------------------------- |
| load           | 重新加载票据列表并回到第 1 页               | `() => void`               |
| callParentFunc | 固定写法：`$emit('re-load')` 通知框架刷新   | `() => void`               |

组件在 `mounted()` 中会自动执行一次 `inv_appLoad` + `inv_appPagging(1)`，父页面一般无需手动调用 `load()`。

### 事件

| 事件名  | 说明               | 类型         |
| :------ | :----------------- | :----------- |
| re-load | 需要刷新框架时触发 | `() => void` |

## 接口说明

以下接口均请求 `POST /ExpenseApplyUInsV2`。

### 加载已选票据列表

**请求参数**

| 字段 | 类型      | 是否必传 | 示例 | 说明         |
| ---- | --------- | -------- | ---- | ------------ |
| ajax | `Boolean` | 是       | true | 默认         |
| act  | `String`  | 是       | inv_appLoad | 接口方法 |

**响应示例**

```json
{
    "success": true,
    "list": [],
    "pagging": [12, 1, 0],
    "objectMap": {
        "paperinv_amt": "236.50"
    }
}
```

> `objectMap.paperinv_amt` 为纸质发票报销金额：有值时组件勾选「我有纸质发票需要报销」并回填金额，为空则不勾选。

### 票据列表分页

**请求参数**

| 字段          | 类型      | 是否必传 | 示例 | 说明           |
| ------------- | --------- | -------- | ---- | -------------- |
| ajax          | `Boolean` | 是       | true | 默认           |
| act           | `String`  | 是       | inv_appPagging | 接口方法       |
| page_now_inv  | `Number`  | 是       | 1    | 当前页         |
| page_size_inv | `Number`  | 是       | 12   | 每页条数       |

**响应示例**

```json
{
    "success": true,
    "list": [],
    "pagging": [12, 1, 0]
}
```

### 查验/搜索发票

按票号从发票池查验发票；非税认证时 `invoice_no` 为「发票代码|发票号码|校验码|开票日期|价税合计」拼接串。

**请求参数**

| 字段        | 类型      | 是否必传 | 示例                    | 说明                     |
| ----------- | --------- | -------- | ----------------------- | ------------------------ |
| ajax        | `Boolean` | 是       | true                    | 默认                     |
| act         | `String`  | 是       | inv_search              | 接口方法                 |
| invoice_no  | `String`  | 是       | 12345678901234567890    | 发票号码（逗号分隔可多条） |

**响应示例**

```json
{
    "success": true,
    "objectMap": {
        "inv_docs": [],
        "not_founds": "111111",
        "sel_inv_nos": "222222"
    }
}
```

### 保存已选票据 / 保存纸质发票金额

同一个 `act` 承担两条分支：

| 分支 | 触发场景 | `invoice_no` | `paperinv_amt` |
| ---- | -------- | ------------ | -------------- |
| 保存已选票据 | 按票号查询、非税认证、图片上传成功后 | 选中发票号，逗号分隔 | 不传 |
| 保存纸质发票金额 | 纸质金额输入失焦/回车、取消勾选 | 空字符串 `''` | 金额；取消勾选时传空 |

**请求参数**

| 字段         | 类型      | 是否必传 | 示例              | 说明                                       |
| ------------ | --------- | -------- | ----------------- | ------------------------------------------ |
| ajax         | `Boolean` | 是       | true              | 默认                                       |
| act          | `String`  | 是       | inv_save          | 接口方法                                   |
| invoice_no   | `String`  | 是       | 1234,5678         | 选中发票号（逗号分隔）；仅保存金额时传空串 |
| paperinv_amt | `String`  | 否       | 236.50            | 纸质发票报销金额，仅金额分支使用           |

**响应示例**

```json
{
    "success": true,
    "objectMap": {
        "errorMsgs": []
    }
}
```

> 金额校验在前端完成：必须匹配 `/^\d+(\.\d{1,2})?$/` 且大于 0，否则弹提示且不提交。`errorMsgs` 非空时以 HTML 列表形式弹出后端校验提示。

### 删除票据

**请求参数**

| 字段        | 类型      | 是否必传 | 示例           | 说明     |
| ----------- | --------- | -------- | -------------- | -------- |
| ajax        | `Boolean` | 是       | true           | 默认     |
| act         | `String`  | 是       | inv_delete     | 接口方法 |
| invoice_no  | `String`  | 是       | 12345678901234 | 发票号码 |

**响应示例**

```json
{
    "success": true
}
```

### 上传票据影像

- 请求地址：`POST /ExpenseApplyUInsV2?resp=true&act=inv_upload&vApplyId={apply_id}`

由 `el-upload` 直接上传文件（multipart/form-data），上传成功后自动查验并保存。

**请求参数**

| 字段     | 类型     | 是否必传 | 示例    | 说明     |
| -------- | -------- | -------- | ------- | -------- |
| resp     | `Boolean`| 是       | true    | 默认     |
| act      | `String` | 是       | inv_upload | 接口方法 |
| vApplyId | `String` | 是       |         | 业务单号 |

### 生成扫码二维码

- 请求地址：`GET /ExpenseApplyUInsV2?ajax=true&act=inv_createQR`

返回二维码图片，供移动端微信"扫一扫"提取发票。

**请求参数**

| 字段 | 类型      | 是否必传 | 示例 | 说明         |
| ---- | --------- | -------- | ---- | ------------ |
| ajax | `Boolean` | 是       | true | 默认         |
| act  | `String`  | 是       | inv_createQR | 接口方法 |

### 加载票据图像

- 请求地址：`GET /ExpenseApplyUInsV2?act=inv_imgLoad&ajax=true&ord=1&doc_id={doc_id}`

返回票据影像图片，用于卡片预览与弹窗大图查看。

**请求参数**

| 字段   | 类型      | 是否必传 | 示例 | 说明         |
| ------ | --------- | -------- | ---- | ------------ |
| ajax   | `Boolean` | 是       | true | 默认         |
| act    | `String`  | 是       | inv_imgLoad | 接口方法 |
| ord    | `Number`  | 是       | 1    | 图像序号     |
| doc_id | `String`  | 是       |      | 票据文档ID   |
