# 选择结算单

::: tip 组件说明
此组件用于选择和管理采购结算单信息，支持按负责人搜索、模糊搜索、包含已申请筛选、结算单选择/取消选择、作废退回等功能。常用于采购报销流程中关联招采系统结算单。
:::

## 图示

::: tip 待补充截图
本组件的界面截图待补充，补充后删除本提示。
:::

## 功能特性

- 支持按负责人搜索结算单
- 支持结算单号/合同名称模糊搜索
- 支持"包含已申请"筛选
- 支持结算单选择/取消选择（已选行置顶并高亮）
- 支持已申请结算单提示（悬浮显示经办人、业务单号、业务摘要、联系电话）
- 支持结算单刷新（同步招采系统的采购结算数据后重新加载列表）
- 支持结算单作废退回（带确认提示）：
  - 仅当前负责人（`charge_uid` 与 `confirm_init` 返回一致）的结算单可退回，他人经办的按钮置灰并提示「无权退回他人经办的业务」
  - 已被申请占用（有 `apply_id` 且非当前单已选行）的结算单不可退回
- 支持表格分页，当前页无数据时自动回退到最后一页有数据的页
- 显示结算单号、合同名称、结算类型、经费项目、本次结算金额

::: warning 未声明的 `datacheck_msg`
页面会传 `:datacheck_msg="datacheckMsgMap[item.panel_id] || ''"`，但组件 `props` 仅声明了 `divider`，未声明 `datacheck_msg`，该值仅落到根元素的 `attrs`，组件内不读取、也不渲染 `datacheck-alert`。
:::

## 使用示例

```html
<script type="text/javascript" charset="UTF-8">
    document.write('<script src="/saap/component/ins-def-2001.js?v=' + Date.now() +'" type="text/javascript" charset="UTF-8"><\/script>');
</script>

<!-- 一般配合框架使用 -->
<ins-def-2001
    v-if="item.panel_id === '2001'"
    :ref="'cpt' + item.panel_id"
    @re-load="reload"
    :datacheck_msg="datacheckMsgMap[item.panel_id] || ''"
>
</ins-def-2001>
```

真实页面：`expense_apply_Inspect.html`、`expense_apply_pay.html`（组件无 detail 模式，两页写法一致）。

## API

### 属性

| 属性名   | 说明               | 类型      | 默认值 |
| :------- | :----------------- | :-------- | :----- |
| divider  | 是否显示底部分割线 | `Boolean` | true   |

### 方法

| 方法名 | 说明                       | 类型         |
| :----- | :------------------------- | :----------- |
| load   | 重新初始化并加载列表       | `() => void` |
| save   | 保存（空实现，仅 console） | `() => void` |
| callParentFunc | 触发 `re-load` 通知框架刷新 | `() => void` |

组件由 `created()` 自动调用 `confirm_init()` 完成首屏加载；`save()` 不做任何事，父框架的 `runtime_needsave` 触发它也不会产生请求。

### 事件

| 事件名  | 说明               | 类型         |
| :------ | :----------------- | :----------- |
| re-load | 需要刷新框架时触发 | `() => void` |

选择/取消选择、作废退回成功后由组件内部调用 `callParentFunc()` 发出。

## 接口说明

以下接口均请求 `POST /ExpenseApplyUInsV2`。

### 初始化

组件创建及重新加载时调用，获取默认负责人与已选结算单列表。

**请求参数**

| 字段 | 类型      | 是否必传 | 示例         | 说明         |
| ---- | --------- | -------- | ------------ | ------------ |
| ajax | `Boolean` | 是       | true         | 默认         |
| act  | `String`  | 是       | confirm_init | 接口方法     |

**响应示例**

```json
{
    "success": true,
    "objectMap": {
        "charge_uid": "",
        "insappList": []
    }
}
```

### 搜索加载

按筛选条件重新加载结算单列表（服务端筛选）。

**请求参数**

| 字段       | 类型      | 是否必传 | 示例       | 说明                             |
| ---------- | --------- | -------- | ---------- | -------------------------------- |
| ajax       | `Boolean` | 是       | true       | 默认                             |
| act        | `String`  | 是       | confirm_load | 接口方法                       |
| contract   | `String`  | 否       |            | 结算单号/合同名称（模糊搜索）    |
| charge_uid | `String`  | 否       |            | 负责人                           |
| isApply    | `String`  | 是       | F          | 是否包含已申请：T-是、F-否       |

**响应示例**

```json
{
    "success": true
}
```

### 结算单列表分页

**请求参数**

| 字段  | 类型      | 是否必传 | 示例           | 说明     |
| ----- | --------- | -------- | -------------- | -------- |
| ajax  | `Boolean` | 是       | true           | 默认     |
| act   | `String`  | 是       | confirm_pagging | 接口方法 |
| page  | `Number`  | 是       | 1              | 当前页   |

**响应示例**

```json
{
    "success": true,
    "list": [],
    "pagging": [10, 1, 0]
}
```

**行为说明**

- 返回后每行补 `row_icon`（`el-icon-plus pointer` 未选 / `el-icon-minus pointer` 已选），已选行 `unshift` 到当前页顶部并加 `choose_row_1` 行高亮，序号列对已选行留空。
- `pagging` 为 `[每页条数, 当前页, 总条数]`，前端取 `pagging[1]` 回写页码、`pagging[2]` 作为 `total`。
- 空页检测：当前页 `list` 为空且不是第 1 页时，自动回退到 `ceil(total / page_size)` 再查一次。

### 选择/取消选择结算单

选中或取消选中后，将当前全部已选 `request_id`（逗号分隔）提交保存。

**请求参数**

| 字段       | 类型      | 是否必传 | 示例               | 说明                     |
| ---------- | --------- | -------- | ------------------ | ------------------------ |
| ajax       | `Boolean` | 是       | true               | 默认                     |
| act        | `String`  | 是       | confirm_save       | 接口方法                 |
| request_id | `String`  | 是       | JSD001,JSD002      | 结算单号（逗号分隔全量） |

**响应示例**

```json
{
    "success": true
}
```

### 作废退回结算单

**请求参数**

| 字段       | 类型      | 是否必传 | 示例         | 说明         |
| ---------- | --------- | -------- | ------------ | ------------ |
| ajax       | `Boolean` | 是       | true         | 默认         |
| act        | `String`  | 是       | confirm_cancel | 接口方法   |
| request_id | `String`  | 是       | JSD001       | 结算单号     |

**响应示例**

```json
{
    "success": true
}
```

**行为说明**：调用前先做两次前端拦截——非当前负责人经办（`charge_uid` 不一致）弹「无权退回他人经办的业务」；已被申请占用弹「结算单[xxx]已申请，不可作废退回」。通过后 `Vconfirm` 二次确认，成功则清空模糊搜索条件并回到第 1 页重新加载。

### 刷新（同步招采系统数据）

表格「操作」列的刷新按钮调用。同步采购结算与资产明细数据后，前端按当前搜索条件重新加载列表。

**请求参数**

| 字段 | 类型      | 是否必传 | 示例 | 说明     |
| ---- | --------- | -------- | ---- | -------- |
| ajax | `Boolean` | 是       | true | 默认     |
| act  | `String`  | 是       | confirm_refresh | 接口方法 |

**响应示例**

```json
{
    "success": true
}
```

**行为说明**：后端执行 `ContractPaydtls.executeSettleSync`（采购结算同步）与 `executeAssetItemSync`（资产明细同步），同步失败会写系统日志并抛出；前端成功后依次调用 `confirm_load` → `confirm_pagging`。
