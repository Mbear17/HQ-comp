# 选择到款信息

::: tip 组件说明
此组件用于选择和认领银行到款信息，支持多条件搜索、到款选择/取消选择、到款金额拆分等功能。常用于收款认领/报销流程中关联到款记录。
:::

## 图示

::: tip 待补充截图
本组件的界面截图待补充，补充后删除本提示。
:::

## 功能特性

- 显示到款总金额
- 支持按当前可认领金额范围搜索（USTB 学校除外）
- 支持按到款金额范围搜索
- 支持按交易日期范围搜索
- 支持按附言备注关键字搜索
- 支持按付款单位（账户或名称）搜索
- 表格展示付款单位名称、交易日期、银行票据号、付款附言/备注、到款金额、已认领（含本次）、未认领、当前认领
- 已认领记录置顶显示并高亮行样式（`choose_row_1`），置顶行序号留空、其余行序号按全局连续计算
- 支持到款选择/取消选择，选择与取消后立即重新加载列表并触发数据校验
- 支持到款金额拆分弹窗（将一笔到款拆分为两笔，可编辑拆分金额与来款附言/备注）；第二笔金额自动 = 原到款金额 − 本次认领金额，失焦时格式化
- 支持表格分页（每页固定 10 条）
- 空数据展示自定义空态图标与文案
- 支持 `tip` 提示条展示业务提示语
- 支持数据校验消息提示（`datacheck_msg`，`datacheck-alert` 黄条）
- 支持查看模式（`detail`）：只读展示已认领到款，隐藏搜索区、分页、选择列与拆分按钮

## 使用示例

```html
<script type="text/javascript" charset="UTF-8">
    document.write('<script src="/saap/component/ins-def-4001.js?v=' + Date.now() +'" type="text/javascript" charset="UTF-8"><\/script>');
</script>

<!-- 一般配合框架使用 -->
<ins-def-4001
    v-if="item.panel_id === '4001'"
    :ref="'cpt' + item.panel_id"
    @re-load="reload"
    tip="到款拆分时只拆分本人需认领金额，无需拆分其他认领人认领金额"
    :datacheck_msg="datacheckMsgMap[item.panel_id] || ''"
>
</ins-def-4001>

<!-- 查看模式下使用 -->
<ins-def-4001 detail :apply_id="apply.apply_id"></ins-def-4001>
```

## API

### 属性

| 属性名         | 说明                             | 类型      | 默认值 |
| :------------- | :------------------------------- | :-------- | :----- |
| detail         | 是否为查看模式                   | `Boolean` | false  |
| apply_id       | 业务单号                         | `String`  | ''     |
| tip            | 顶部提示语                       | `String`  | ''     |
| datacheck_msg  | 数据校验提示消息                 | `String`  | ''     |
| divider        | 是否显示底部分割线               | `Boolean` | true   |

### 方法

| 方法名 | 说明 | 类型 |
| :----- | :--- | :--- |
| load | 重新加载（始终走 `bankarr_init` → 查询 → 分页） | `() => void` |
| save | 保存入口，**当前为空实现**（认领/取消/拆分均已即时提交） | `() => void` |
| callParentFunc | 通知父组件刷新，触发 `re-load` | `() => void` |

### 事件

| 事件名  | 说明               | 类型         |
| :------ | :----------------- | :----------- |
| re-load | 需要刷新框架时触发 | `() => void` |

## 接口说明

### 初始化到款列表

- 请求地址：`POST /ExpenseApplyUBankArrV2`
- 说明：加载到款总金额与已选中的到款记录，随后按「查询 → 分页」顺序触发列表加载。

**请求参数**

| 字段 | 类型      | 是否必传 | 示例 | 说明     |
| ---- | --------- | -------- | ---- | -------- |
| ajax | `Boolean` | 是       | true | 默认     |
| act  | `String`  | 是       | bankarr_init | 接口方法 |

**响应示例**
```json
{
    "success": true,
    "isOvertime": false,
    "objectMap": {
        "totalAmt": 0,       // 到款总金额
        "charge_uid": "",    // 责任人
        "banks": []          // 已选中的到款列表
    }
}
```

### 按条件查询到款

- 请求地址：`POST /ExpenseApplyUBankArrV2`
- 说明：仅写入查询条件（由后端落会话），成功后前端继续调用分页接口取数；点「搜索」会先把页码重置为 1。

**请求参数**

| 字段       | 类型      | 是否必传 | 示例       | 说明                   |
| ---------- | --------- | -------- | ---------- | ---------------------- |
| ajax       | `Boolean` | 是       | true       | 默认                   |
| act        | `String`  | 是       | bankarr_load | 接口方法             |
| amtFrom    | `String`  | 否       | 100        | 当前可认领金额-最小值  |
| amtTo      | `String`  | 否       | 1000       | 当前可认领金额-最大值  |
| in_amtFrom | `String`  | 否       | 100        | 到款金额-最小值        |
| in_amtTo   | `String`  | 否       | 1000       | 到款金额-最大值        |
| dateFrom   | `String`  | 否       | 2024-01-01 | 交易日期-起始          |
| dateTo     | `String`  | 否       | 2024-12-31 | 交易日期-终止          |
| remark     | `String`  | 否       | 软件       | 附言备注关键字         |
| vague      | `String`  | 否       | 某某公司   | 付款单位账户或名称     |

**响应示例**
```json
{
    "success": true,
    "isOvertime": false
}
```

### 到款列表分页

- 请求地址：`POST /ExpenseApplyUBankArrV2`
- 说明：列表放顶层 `list`、分页信息放顶层 `pagging`（**不在 `objectMap` 内**）；已认领记录会被 `unshift` 到返回列表最前。

**请求参数**

| 字段 | 类型      | 是否必传 | 示例 | 说明     |
| ---- | --------- | -------- | ---- | -------- |
| ajax | `Boolean` | 是       | true | 默认     |
| act  | `String`  | 是       | bankarr_pagging | 接口方法 |
| page | `Number`  | 是       | 1    | 当前页   |

**响应示例**
```json
{
    "success": true,
    "isOvertime": false,
    "pagging": [10, 1, 2],
    "list": []    // 到款列表
}
```

### 认领到款（选择）

- 请求地址：`POST /ExpenseApplyUBankArrV2`
- 说明：成功后依次 `confirm_init()` 重新加载、`bankarr_datacheck()` 校验。

**请求参数**

| 字段         | 类型      | 是否必传 | 示例         | 说明         |
| ------------ | --------- | -------- | ------------ | ------------ |
| ajax         | `Boolean` | 是       | true         | 默认         |
| act          | `String`  | 是       | bankarr_save | 接口方法     |
| bank_arrivno | `String`  | 是       | 20240101001  | 银行票据号   |
| dtlno        | `String`  | 是       | 1            | 明细序号     |

**响应示例**
```json
{
    "success": true,
    "isOvertime": false
}
```

### 取消认领到款

- 请求地址：`POST /ExpenseApplyUBankArrV2`
- 说明：成功后同样依次 `confirm_init()`、`bankarr_datacheck()`。

**请求参数**

| 字段         | 类型      | 是否必传 | 示例         | 说明     |
| ------------ | --------- | -------- | ------------ | -------- |
| ajax         | `Boolean` | 是       | true         | 默认     |
| act          | `String`  | 是       | bankarr_del  | 接口方法 |
| bank_arrivno | `String`  | 是       | 20240101001  | 银行票据号 |
| dtlno        | `String`  | 是       | 1            | 明细序号 |

**响应示例**
```json
{
    "success": true,
    "isOvertime": false
}
```

### 到款数据校验

- 请求地址：`POST /ExpenseApplyUBankArrV2`
- 说明：选择/取消认领后触发校验，**校验通过才** `callParentFunc()` 通知父组件刷新；校验不通过只弹错误提示、不刷新。

**请求参数**

| 字段 | 类型      | 是否必传 | 示例 | 说明     |
| ---- | --------- | -------- | ---- | -------- |
| ajax | `Boolean` | 是       | true | 默认     |
| act  | `String`  | 是       | bankarr_datacheck | 接口方法 |

**响应示例**
```json
{
    "success": true,
    "isOvertime": false
}
```

### 到款拆分

- 请求地址：`POST /ExpenseApplyUBankArrV2`
- 说明：将一笔到款拆分为两笔，三个参数均为 JSON 字符串；成功后关闭弹窗、`confirm_init()` 重新加载，并 `callParentFunc()` 通知框架刷新。

**请求参数**

| 字段      | 类型      | 是否必传 | 示例 | 说明                       |
| --------- | --------- | -------- | ---- | -------------------------- |
| ajax      | `Boolean` | 是       | true | 默认                       |
| act       | `String`  | 是       | bankarr_div | 接口方法              |
| splitArr  | `String`  | 是       | {}   | 原到款记录 JSON 字符串     |
| splitArr1 | `String`  | 是       | {}   | 拆分第一笔 JSON 字符串（本次认领） |
| splitArr2 | `String`  | 是       | {}   | 拆分第二笔 JSON 字符串（余未认领） |

**响应示例**
```json
{
    "success": true,
    "isOvertime": false
}
```

### 加载到款（detail模式）

- 请求地址：`POST /ExpenseApplyUQuery`

**请求参数**

| 字段    | 类型      | 是否必传 | 示例                     | 说明     |
| ------- | --------- | -------- | ------------------------ | -------- |
| ajax    | `Boolean` | 是       | true                     | 默认     |
| act     | `String`  | 是       | query_load_BankArrV2Bank | 接口方法 |
| applyId | `String`  | 是       |                          | 业务单ID |

**响应示例**
```json
{
    "success": true,
    "isOvertime": false,
    "objectMap": {
        "banks": []    // 已认领到款列表
    }
}
```

## 版本说明

1. **USTB 不显示"当前可认领金额"搜索项**

`unitCode` 为 USTB 时隐藏"当前可认领金额"金额范围搜索，其他学校正常显示：
```html{2}
<el-form-item label="当前可认领金额:" v-if="unitCode !== 'USTB'">
    <el-col :span="11">
        <el-input placeholder="最小金额" clearable v-model="searchForm.amtFrom" style="width: 100%;"></el-input>
    </el-col>
    ...
</el-form-item>
```
