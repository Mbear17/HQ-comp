# 选择合同

::: tip 组件说明
此组件用于选择报销单关联的合同信息，支持按负责人搜索、包含已申请筛选、合同选择/取消以及合同金额拆分等功能。常用于报销流程中需要关联合同的场景。
:::

## 图示

::: tip 待补充截图
本组件的界面截图待补充，补充后删除本提示。
:::

## 功能特性

- 显示合同编号、合同名称、经费项目号、项目属性、合同总金额、可支付金额
- 支持按负责人搜索合同
- 支持"包含已申请"筛选
- 支持合同选择/取消选择（已申请合同仅显示"已申请"，不可再选）
- 已选合同固定置顶显示并高亮行
- 支持合同金额拆分（将一笔合同金额拆分为两笔，第二笔自动计算）
  - 第一笔留空/为 0 时第二笔自动等于全额，否则第二笔 = 待支付金额 − 第一笔
  - 拆分金额走内部 `currency-input` 组件：编辑中显示原始数字，失焦后按 `decimals`（默认 2）显示千分位
  - 第二笔输入框 `disabled`，只能改第一笔；「确认」后走 `div_save` 并刷新列表、通知框架
- 金额列统一千分位格式化（`formatCurrency`）
- 支持表格分页

::: warning 分页会抛 `TypeError`
`pageChange()` / `handleSizeChange()` 调用的 `this.prj_init()` **在本组件中没有定义**（`methods` 里不存在），点击分页或修改每页条数会直接抛 `TypeError`，列表不会刷新。要翻页只能重新触发 `confirm_init()`（如改筛选条件）。
:::

::: warning 未声明的 `datacheck_msg`
页面会传 `:datacheck_msg="datacheckMsgMap[item.panel_id] || ''"`，但 `InsDef2101` 的 `props` 仅声明了 `divider`，未声明 `datacheck_msg`，该值仅落到根元素的 `attrs`，组件内不读取、也不渲染 `datacheck-alert`。
:::

## 使用示例

```html
<script type="text/javascript" charset="UTF-8">
    document.write('<script src="/saap/component/ins-def-2101.js?v=' + Date.now() +'" type="text/javascript" charset="UTF-8"><\/script>');
</script>

<!-- 一般配合框架使用 -->
<ins-def-2101
    v-if="item.panel_id === '2101'"
    :ref="'cpt' + item.panel_id"
    @re-load="reload"
    :datacheck_msg="datacheckMsgMap[item.panel_id] || ''"
>
</ins-def-2101>
```

真实页面：`expense_apply_Inspect.html`、`expense_apply_pay.html`（组件无 detail 模式，两页写法一致）。

## API

### 属性

`InsDef2101` 声明了 `divider` 属性；页面传入的 `datacheck_msg` 仍作为非 prop 属性落到根元素。

| 属性名   | 说明               | 类型      | 默认值 |
| :------- | :----------------- | :-------- | :----- |
| divider  | 是否显示底部分割线 | `Boolean` | true   |

文件顶部另定义了内部子组件 `CurrencyInput`（模板里注册为 `currency-input`），供金额拆分弹窗使用：

| 属性名   | 说明                                   | 类型                | 默认值 |
| :------- | :------------------------------------- | :------------------ | :----- |
| value    | 金额值，`v-model` 双向绑定             | `Number \| String`  | —      |
| decimals | 失焦后展示的小数位数（千分位格式化）   | `Number`            | 2      |

`CurrencyInput` 对外只透传 `input` / `blur` / `focus`（由内部 `handleInput` / `handleBlur` / `handleFocus` 发出），父页面不监听这些事件。

### 方法

| 方法名         | 说明                                 | 类型                    |
| :------------- | :----------------------------------- | :---------------------- |
| load           | 重新初始化并加载合同列表             | `() => void`            |
| save           | 保存（空实现，仅 console）           | `() => void`            |
| callParentFunc | 触发 `re-load` 通知框架刷新          | `() => void`            |

组件由 `created()` 自动调用 `confirm_init()` 完成首屏加载；`save()` 不做任何事。选择/取消选择、拆分保存成功后由组件内部调用 `callParentFunc()`。

### 事件

| 事件名  | 说明               | 类型         |
| :------ | :----------------- | :----------- |
| re-load | 需要刷新框架时触发 | `() => void` |

## 接口说明

### 初始化（获取已选合同与负责人）

- 请求地址：`POST /ExpenseApplyUInsV2`

**请求参数**

| 字段 | 类型      | 是否必传 | 示例 | 说明     |
| ---- | --------- | -------- | ---- | -------- |
| ajax | `Boolean` | 是       | true | 默认     |
| act  | `String`  | 是       | confirm_init | 接口方法 |

**响应示例**
```json
{
    "success": true,
    "objectMap": {
        "charge_uid": "zhangsan",   // 默认负责人
        "insappList": []            // 已选合同列表
    }
}
```

### 加载合同列表（筛选条件保存）

- 请求地址：`POST /ExpenseApplyUInsV2`

**请求参数**

| 字段       | 类型      | 是否必传 | 示例      | 说明                           |
| ---------- | --------- | -------- | --------- | ------------------------------ |
| ajax       | `Boolean` | 是       | true      | 默认                           |
| act        | `String`  | 是       | confirm_load | 接口方法                    |
| charge_uid | `String`  | 是       | zhangsan  | 负责人                         |
| isApply    | `String`  | 是       | F         | 是否包含已申请：T-包含、F-不包含 |

**响应示例**
```json
{
    "success": true
}
```

### 合同列表分页

- 请求地址：`POST /ExpenseApplyUInsV2`

**请求参数**

| 字段 | 类型      | 是否必传 | 示例 | 说明     |
| ---- | --------- | -------- | ---- | -------- |
| ajax | `Boolean` | 是       | true | 默认     |
| act  | `String`  | 是       | confirm_pagging | 接口方法 |
| page | `Number`  | 是       | 1    | 当前页   |

**响应示例**
```json
{
    "success": true,
    "pagging": [10, 1, 50],   // [每页条数, 当前页, 总条数]
    "list": []                 // 合同列表
}
```

**行为说明**：每行补 `row_icon`（`el-icon-plus pointer` 未选 / `el-icon-minus pointer` 已选）后，把 `targetPrj1` 整体 `unshift` 到当前页顶部并加 `choose_row_1` 行高亮（未按当前页去重，与 2001 的写法不同）；`pagging[1]` 回写页码、`pagging[2]` 作为 `total`。

### 选择/取消选择合同

- 请求地址：`POST /ExpenseApplyUInsV2`

**请求参数**

| 字段        | 类型      | 是否必传 | 示例                | 说明                                 |
| ----------- | --------- | -------- | ------------------- | ------------------------------------ |
| ajax        | `Boolean` | 是       | true                | 默认                                 |
| act         | `String`  | 是       | confirm_save        | 接口方法                             |
| request_id  | `String`  | 是       | 1001,1002           | 已选合同 request_id，逗号拼接（选择时追加，取消时移除） |

**响应示例**
```json
{
    "success": true
}
```

### 合同金额拆分

- 请求地址：`POST /ContractSplit`

**请求参数**

| 字段       | 类型      | 是否必传 | 示例      | 说明               |
| ---------- | --------- | -------- | --------- | ------------------ |
| ajax       | `Boolean` | 是       | true      | 默认               |
| act        | `String`  | 是       | div_save  | 接口方法           |
| pay1       | `String`  | 是       | 1000.00   | 第一笔拆分金额     |
| pay2       | `String`  | 是       | 2000.00   | 第二笔拆分金额     |
| request_id | `String`  | 是       | 1001      | 合同申请 ID        |

**响应示例**
```json
{
    "success": true
}
```
