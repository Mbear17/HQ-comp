# 合同与待核销发票

::: tip 组件说明
此组件用于选择待核销发票并录入合同信息，支持发票抬头搜索、发票选择/取消选择、"对方单位无需开票"标记等功能。常用于收款核销/报销流程中关联发票与合同。
:::

## 演示

<ComponentDemo />

## 功能特性

- 显示此次核销金额（`￥` + 千分位格式化）
- 待核销发票列表展示：序号、项目代码及名称、开票日期、应收单位名称、发票备注、发票号码、开票金额、此前已回款（`due_amt - dtldue_amt`）、此前未回款（`dtldue_amt`）
- 支持按发票抬头搜索（点击「搜索」按钮触发，搜索后回到第 1 页）
- 支持表格分页（`el-pagination`，每页 10 条；搜索重置到第 1 页；翻页走 `due_pagging`，选中/取消发票或保存合同后重新加载并回到第 1 页）
- 支持发票选择/取消选择，已选发票置顶显示并高亮行样式（`choose_row_1`），置顶行不占序号
- 支持"对方单位无需开票"勾选（勾选后隐藏发票搜索与列表，仅 USTB 之外的租户显示）
- 支持合同编号、合同名称录入（失焦即 `contract_save` 并重新初始化）
- 提示"如已签订合同，必须填写合同信息"（`el-alert` 警告条）
- 提示"如需开具发票或收据，请先进行票据申请"（USTB 除外）
- 支持查看模式（`detail`：标题变为「发票信息」，顶部显示合同编号/名称描述项，新增「本次回款」列，隐藏金额框、勾选框、搜索与选择列；列表为空时显示"无发票"）
- 支持数据校验消息提示（`datacheck_msg`）
- 选择/取消发票、保存合同信息成功后先 `due_datacheck`，校验通过再 `callParentFunc()` 通知框架刷新

::: tip 租户开关来源
`unitCode` 由组件 `created` 里的 `loadSysInfo((comJo) => { this.unitCode = comJo.unit_code; })` 取回（注意赋值目标是驼峰的 `this.unitCode`，模板里也用 `unitCode`；`comJo.unit_code` 才是下划线），仅用于控制 USTB 是否隐藏「对方单位无需开票」与票据申请提示。
:::

## 使用示例

```html
<script type="text/javascript" charset="UTF-8">
    document.write('<script src="/saap/component/ins-def-4002.js?v=' + Date.now() +'" type="text/javascript" charset="UTF-8"><\/script>');
</script>

<!-- 一般配合框架使用 -->
<ins-def-4002
    v-if="item.panel_id === '4002'"
    :ref="'cpt' + item.panel_id"
    @re-load="reload"
    :datacheck_msg="datacheckMsgMap[item.panel_id] || ''"
>
</ins-def-4002>

<!-- 查看模式下使用 -->
<ins-def-4002 detail :apply_id="apply.apply_id"></ins-def-4002>
```

## API

### 属性

| 属性名         | 说明               | 类型      | 默认值 |
| :------------- | :----------------- | :-------- | :----- |
| detail         | 是否为查看模式     | `Boolean` | false  |
| apply_id       | 业务单号           | `String`  | ''     |
| datacheck_msg  | 数据校验提示消息   | `String`  | ''     |
| divider        | 是否显示底部分割线 | `Boolean` | true   |

### 方法

| 方法名         | 说明                                                     |
| :------------- | :------------------------------------------------------- |
| load           | 重新执行 `confirm_init()`（框架固定方法；detail 模式下同样走此路径，不会调用 `query_load_BankArrV2Due`） |
| save           | 框架固定方法，**当前为空实现**（仅 `console.log`）——发票选择走 `due_save`，合同走 `contract_save` |
| callParentFunc | 触发 `re-load` 事件；`due_datacheck` 校验通过后由组件内部调用 |

### 事件

| 事件名  | 说明               | 回调参数   |
| :------ | :----------------- | :--------- |
| re-load | 需要刷新框架时触发 | ''（空字符串） |

## 接口说明

### 初始化发票列表

- 请求地址：`POST /ExpenseApplyUBankArrV2`
- 说明：加载此次核销金额、合同信息、"无需开票"标记与已选中的发票，随后触发发票查询。

**请求参数**

| 字段 | 类型      | 是否必传 | 示例 | 说明     |
| ---- | --------- | -------- | ---- | -------- |
| ajax | `Boolean` | 是       | true | 默认     |
| act  | `String`  | 是       | due_init | 接口方法 |

**响应示例**
```json
{
    "success": true,
    "isOvertime": false,
    "objectMap": {
        "total_amt": 0,          // 此次核销金额
        "contract_no": "",       // 合同编号
        "contract_name": "",     // 合同名称
        "due_flag": "F",         // 对方单位无需开票标记：T-是 F-否
        "from_name": "",         // 发票抬头
        "duearrivals": []        // 已选中的发票列表
    }
}
```

### 按发票抬头查询发票

- 请求地址：`POST /ExpenseApplyUBankArrV2`
- 说明：仅写入查询条件（由后端落会话）并重置页码为 1，成功后前端继续调用分页接口取数。

**请求参数**

| 字段      | 类型      | 是否必传 | 示例     | 说明     |
| --------- | --------- | -------- | -------- | -------- |
| ajax      | `Boolean` | 是       | true     | 默认     |
| act       | `String`  | 是       | due_load | 接口方法 |
| from_name | `String`  | 否       | 某某大学 | 发票抬头 |

**响应示例**
```json
{
    "success": true,
    "isOvertime": false
}
```

### 待核销发票分页

- 请求地址：`POST /ExpenseApplyUBankArrV2`
- 说明：列表放顶层 `list`、分页信息放顶层 `pagging`（**不在 `objectMap` 内**），`pagging` 为 `[每页条数, 当前页码, 总条数]`；数据来自上次 `due_load` 的缓存结果；已选中的发票会被 `unshift` 到返回列表最前。

**请求参数**

| 字段 | 类型      | 是否必传 | 示例 | 说明     |
| ---- | --------- | -------- | ---- | -------- |
| ajax | `Boolean` | 是       | true | 默认     |
| act  | `String`  | 是       | due_pagging | 接口方法 |
| page | `Number`  | 否       | 1    | 当前页码 |

**响应示例**
```json
{
    "success": true,
    "isOvertime": false,
    "pagging": [10, 1, 7],
    "list": []    // 当前页待核销发票列表
}
```

### 选择发票

- 请求地址：`POST /ExpenseApplyUBankArrV2`

**请求参数**

| 字段       | 类型      | 是否必传 | 示例          | 说明     |
| ---------- | --------- | -------- | ------------- | -------- |
| ajax       | `Boolean` | 是       | true          | 默认     |
| act        | `String`  | 是       | due_save      | 接口方法 |
| duerec_id  | `String`  | 是       | 2024010100001 | 待核销发票记录ID |

**响应示例**
```json
{
    "success": true,
    "isOvertime": false
}
```

### 取消选择发票

- 请求地址：`POST /ExpenseApplyUBankArrV2`

**请求参数**

| 字段       | 类型      | 是否必传 | 示例          | 说明     |
| ---------- | --------- | -------- | ------------- | -------- |
| ajax       | `Boolean` | 是       | true          | 默认     |
| act        | `String`  | 是       | due_del       | 接口方法 |
| duerec_id  | `String`  | 是       | 2024010100001 | 待核销发票记录ID |

**响应示例**
```json
{
    "success": true,
    "isOvertime": false
}
```

### 发票数据校验

- 请求地址：`POST /ExpenseApplyUBankArrV2`
- 说明：选择/取消发票或保存合同信息后触发校验，校验通过后通知父组件刷新。

**请求参数**

| 字段 | 类型      | 是否必传 | 示例 | 说明     |
| ---- | --------- | -------- | ---- | -------- |
| ajax | `Boolean` | 是       | true | 默认     |
| act  | `String`  | 是       | due_datacheck | 接口方法 |

**响应示例**
```json
{
    "success": true,
    "isOvertime": false
}
```

### 保存合同信息

- 请求地址：`POST /ExpenseApplyUBankArrV2`
- 说明：合同编号/名称失焦或切换"对方单位无需开票"时触发。

**请求参数**

| 字段          | 类型      | 是否必传 | 示例       | 说明                             |
| ------------- | --------- | -------- | ---------- | -------------------------------- |
| ajax          | `Boolean` | 是       | true       | 默认                             |
| act           | `String`  | 是       | contract_save | 接口方法                      |
| contract_no   | `String`  | 否       | HT-2024-001 | 合同编号                        |
| contract_name | `String`  | 否       | 某某采购合同 | 合同名称                        |
| due_flag      | `String`  | 是       | F          | 对方单位无需开票标记：T-是 F-否 |

**响应示例**
```json
{
    "success": true,
    "isOvertime": false
}
```

### 加载发票（detail模式）

- 请求地址：`POST /ExpenseApplyUQuery`

**请求参数**

| 字段    | 类型      | 是否必传 | 示例                    | 说明     |
| ------- | --------- | -------- | ----------------------- | -------- |
| ajax    | `Boolean` | 是       | true                    | 默认     |
| act     | `String`  | 是       | query_load_BankArrV2Due | 接口方法 |
| applyId | `String`  | 是       |                         | 业务单ID |

**响应示例**
```json
{
    "success": true,
    "isOvertime": false,
    "objectMap": {
        "total_amt": 0,          // 此次核销金额
        "duearrivals": [],       // 发票列表
        "contract_no": "",       // 合同编号
        "contract_name": ""      // 合同名称
    }
}
```

## 版本说明

1. **USTB 不显示"无需开票"与申请提示**

`unitCode` 为 USTB 时隐藏"对方单位无需开票"勾选与"如需开具发票或收据，请先进行票据申请"提示条，其他学校正常显示：
```html{1}
<el-checkbox v-if="!detail && unitCode !== 'USTB'" class="ml20" v-model="form.due_flag" true-label="T" false-label="F" @change="formChange">对方单位无需开票</el-checkbox>
<div class="title_line" v-if="!detail && unitCode !== 'USTB'">
    <span class="tips">
        <i class="el-icon-warning-outline"></i>
        如需开具发票或收据，请先进行票据申请
    </span>
</div>
```

2. **待核销发票列表分页（2026-12-23）**

默认每页 10 条：`confirm_init` 后先 `due_load` 重新查询并重置页码，再调 `due_pagging` 取当前页；点「搜索」时页码重置为 1，翻页只调 `due_pagging`（后端用会话缓存列表切片）。
