# 选择订单（携程）

::: tip 组件说明
此组件用于选择携程平台的订单信息，支持按差旅行程/紧急行程切换订单池、预定人员搜索、订单选择与取消、火车票开票状态修改、数据检测等。常用于差旅报销流程中关联携程订单。
:::

## 演示

<ComponentDemo />

## 图示

**1. 初始状态** — 未选择行程时只展示差旅行程卡片与「紧急行程」入口，订单表尚未加载。

![初始状态](/images/cpt-img/ins-def-3005-initial.png)

**2. 异常行程** — 行程卡片边框显示为黄色，通常还会有弹窗提示，表示该行程数据存在异常，需先处理再勾选订单。

![异常行程，卡片边框为黄色](/images/cpt-img/ins-def-3005-trip-abnormal.png)

**3. 正常选择的状态** — 选中行程卡片后加载该行程的订单列表并自动选择，已选订单置顶并高亮。

![正常选择的状态](/images/cpt-img/ins-def-3005-order-selected.png)

**4. datacheck 联动报错** — 数据检测不通过时，顶部弹出「数据检测」黄条，列出本次行程中**未选择**的订单号；表格中高亮标红的行是**已选中**的订单行。

![datacheck 联动报错](/images/cpt-img/ins-def-3005-datacheck.png)

## 功能特性

- 展示订单编号、预定人、报销人、订单概要、出行/入住时间、订单日期、金额、经费入账状态、申请开票状态、选择
- 出行/入住时间列：住宿显示"入住 ~ 离店"并自动计算"共N晚"，机票等显示起飞日期
- 金额 = `settle_amtc + settle_amtp`，千分位格式化
- 经费入账状态标签：待报账 / 无效订单 / 状态异常 / 已报销 / 无需报销
- 申请开票状态标签：未申请 / 已申请 / 线下开票 / 已完成 / 状态异常
- 火车票订单（`order_type=32`）且尚未添加时，申请开票状态列可下拉改为「未申请 / 线下开票」，改为线下开票后才允许添加
- 选择列 `+`/`-` 图标切换选择与取消；已选订单置顶并高亮（`choose_row_1`）
- 标准版（非 CUP）：不展示行程选项卡，进入组件即直接加载全部可添加订单表格（`trip_id` 传空串，不按行程过滤），可按预定人员搜索，每行均可通过选择列添加/取消
- CUP 支持差旅行程选项卡切换（选项卡位移带 FLIP 动画），并支持「紧急行程」单独报销或与普通行程合并报销
- 表格分页（每页 10 条，翻页重新加载）
- 数据检测提示条（`datacheck_msg`）与温馨提示横幅
- 选择/取消、切换开票状态后自动重跑数据检测并通知框架刷新
- 查看模式（detail）只读展示订单，不显示选择列与操作

## 使用示例

```html
<script type="text/javascript" charset="UTF-8">
    document.write('<script src="/saap/component/ins-def-3005.js?v=' + Date.now() +'" type="text/javascript" charset="UTF-8"><\/script>');
</script>

<!-- 一般配合框架使用 -->
<ins-def-3005
    v-if="item.panel_id === '3005'"
    :ref="'cpt' + item.panel_id"
    @re-load="reload"
    :datacheck_msg="datacheckMsgMap[item.panel_id] || ''"
>
</ins-def-3005>

<!-- 查看模式下使用 -->
<section class="mb20" v-if="expend_ins.some(item => item.panel_id === '3005')">
    <ins-def-3005 detail :apply_id="apply.apply_id"></ins-def-3005>
</section>
```

## API

### 属性

| 属性名        | 说明                       | 类型      | 默认值 |
| :------------ | :------------------------- | :-------- | :----- |
| detail        | 是否为查看模式             | `Boolean` | false  |
| apply_id      | 业务单号（查看模式必传）   | `String`  | ''     |
| datacheck_msg | 数据校验提示信息（展示用） | `String`  | ''     |
| divider       | 是否显示底部分割线         | `Boolean` | true   |

### 方法

| 方法名 | 说明                                       | 类型         |
| :----- | :----------------------------------------- | :----------- |
| load   | 重新加载差旅行程与已选订单                 | `() => void` |
| save   | 无保存动作（占位，父框架约定方法）         | `() => void` |

组件内置固定方法：`callParentFunc()` 触发 `re-load` 通知框架刷新。

### 事件

| 事件名  | 说明               | 类型         |
| :------ | :----------------- | :----------- |
| re-load | 需要刷新框架时触发 | `() => void` |

## 接口说明

### 加载差旅行程

- 请求地址：`POST /ExpenseApplyUTravelV2`

**请求参数**

| 字段 | 类型      | 是否必传 | 示例              | 说明     |
| ---- | --------- | -------- | ----------------- | -------- |
| ajax | `Boolean` | 是       | true              | 默认     |
| act  | `String`  | 是       | orders_loadFilter | 接口方法 |

**响应示例**
```json
{
    "success": true,
    "isOvertime": false,
    "objectMap": {
        "applys": [
            { "apply_id": "BT20260601001", "apply_abst": "长沙出差" }
        ]
    }
}
```

> CUP 下用 `applys` 渲染差旅行程选项卡；标准版（非 CUP）不展示选项卡，改为预定人员搜索框，并直接加载全部可添加订单表格。

### 初始化已选订单

- 请求地址：`POST /ExpenseApplyUTravelV2`

**请求参数**

| 字段 | 类型      | 是否必传 | 示例 | 说明     |
| ---- | --------- | -------- | ---- | -------- |
| ajax | `Boolean` | 是       | true | 默认     |
| act  | `String`  | 是       | orders_init | 接口方法 |

**响应示例**
```json
{
    "success": true,
    "isOvertime": false,
    "objectMap": {
        "orders": []    // 已挂到本业务单的订单（settle 记录）
    }
}
```

**行为说明**：前端用返回的 `trip_id` 是否为空判断紧急行程是否已选中，并据此回填差旅行程选项卡选中态。

### 加载订单列表

- 请求地址：`POST /ExpenseApplyUTravelV2`

**请求参数**

| 字段         | 类型      | 是否必传 | 示例        | 说明                                       |
| ------------ | --------- | -------- | ----------- | ------------------------------------------ |
| ajax         | `Boolean` | 是       | true        | 默认                                       |
| act          | `String`  | 是       | settle_load | 接口方法（组件内方法名为 `orders_load`）   |
| plat_id      | `String`  | 是       | ctrip       | 平台标识，ctrip 代表携程                   |
| trip_id      | `String`  | 是       | BT20260601001 | 差旅行程单号；`S` 表示紧急行程（trip_id 为空）；标准版（非 CUP）传空串，不按行程过滤 |
| includeSFlag | `String`  | 是       | F           | 是否同时包含紧急行程：T-是、F-否           |

**响应示例**
```json
{
    "success": true,
    "isOvertime": false,
    "pagging": [10, 1, 2],
    "list": [],
    "objectMap": {
        "staffs": []    // 预定人备选
    }
}
```

> 后端只查询 `act_appid` 为空且 `prj_actstatus` 为 0/7（待报账）的订单，即"可报账"的订单池。

### 订单列表分页

- 请求地址：`POST /ExpenseApplyUTravelV2`

**请求参数**

| 字段      | 类型      | 是否必传 | 示例           | 说明     |
| --------- | --------- | -------- | -------------- | -------- |
| ajax      | `Boolean` | 是       | true           | 默认     |
| act       | `String`  | 是       | settle_pagging | 接口方法（组件内方法名为 `orders_pagging`） |
| page      | `Number`  | 是       | 1              | 当前页   |
| page_size | `Number`  | 否       | 10             | 每页条数，缺省 10 |

**响应示例**
```json
{
    "success": true,
    "isOvertime": false,
    "pagging": [10, 1, 2],
    "list": [],
    "objectMap": {
        "staffs": []
    }
}
```

### 选择订单

- 请求地址：`POST /ExpenseApplyUTravelV2`

**请求参数**

| 字段     | 类型      | 是否必传 | 示例             | 说明                                   |
| -------- | --------- | -------- | ---------------- | -------------------------------------- |
| ajax     | `Boolean` | 是       | true             | 默认                                   |
| act      | `String`  | 是       | orders_add       | 接口方法                               |
| plat_id  | `String`  | 是       | ctrip            | 平台标识                               |
| order_no | `String`  | 二选一   | 1132546488133534 | 单条订单选择时传                        |
| trip_id  | `String`  | 二选一   | BT20260601001    | 整个差旅行程关联时传；`S` 表示紧急行程  |

`order_no` 与 `trip_id` 至少传一个，否则后端抛「订单号不能为空!」。

**响应示例**
```json
{
    "success": true,
    "isOvertime": false
}
```

### 取消选择订单

- 请求地址：`POST /ExpenseApplyUTravelV2`

**请求参数**

| 字段     | 类型      | 是否必传 | 示例             | 说明                                   |
| -------- | --------- | -------- | ---------------- | -------------------------------------- |
| ajax     | `Boolean` | 是       | true             | 默认                                   |
| act      | `String`  | 是       | orders_cancel    | 接口方法                               |
| plat_id  | `String`  | 是       | ctrip            | 平台标识                               |
| order_no | `String`  | 二选一   | 1132546488133534 | 单条订单取消时传                        |
| trip_id  | `String`  | 二选一   | BT20260601001    | 整个差旅行程取消时传；`S` 表示紧急行程  |

**响应示例**
```json
{
    "success": true,
    "isOvertime": false
}
```

### 火车票线下开票

- 请求地址：`POST /ExpenseApplyUTravelV2`

**请求参数**

| 字段          | 类型      | 是否必传 | 示例             | 说明                              |
| ------------- | --------- | -------- | ---------------- | --------------------------------- |
| ajax          | `Boolean` | 是       | true             | 默认                              |
| act           | `String`  | 是       | orders_ticket_offline | 接口方法                     |
| plat_id       | `String`  | 是       | ctrip            | 平台标识                          |
| order_no      | `String`  | 是       | 1132546488133534 | 订单号                           |
| ticket_status | `String`  | 是       | 2                | 0-未申请、2-线下开票              |

**行为说明**：直接更新订单的 `ticket_status`；订单不存在时后端返回「订单不存在，请刷新页面再试！」。成功后前端重新 `orders_init` 并重跑 `orders_datacheck`。

**响应示例**
```json
{
    "success": true,
    "isOvertime": false
}
```

### 订单数据检测

- 请求地址：`POST /ExpenseApplyUTravelV2`

**请求参数**

| 字段 | 类型      | 是否必传 | 示例 | 说明     |
| ---- | --------- | -------- | ---- | -------- |
| ajax | `Boolean` | 是       | true | 默认     |
| act  | `String`  | 是       | orders_datacheck | 接口方法 |

**行为说明**：CUP 下执行 `orders_datacheck_cup`——同一业务单不能混合多个行程的订单，且本行程内未选择的可报账订单会被写入 `runtime_alertinfo`。成功后触发 `re-load` 通知框架刷新。

**响应示例**
```json
{
    "success": true,
    "isOvertime": false
}
```

### 加载订单（detail 模式）

- 请求地址：`POST /ExpenseApplyUQuery`

**请求参数**

| 字段    | 类型      | 是否必传 | 示例                      | 说明     |
| ------- | --------- | -------- | ------------------------- | -------- |
| ajax    | `Boolean` | 是       | true                      | 默认     |
| act     | `String`  | 是       | query_load_TravelV2Orders | 接口方法 |
| applyId | `String`  | 是       |                           | 业务单ID |

**响应示例**
```json
{
    "success": true,
    "isOvertime": false,
    "objectMap": {
        "orders": []
    }
}
```

## 版本说明

1. **差旅行程各学校不一致**

目前仅有 CUP 有差旅行程，代码差异如下：
```html{1}
<el-form-item v-if="unitCode === 'CUP'" label="差旅行程:">
    <el-select clearable filterable multiple collapse-tags v-model="selectedApplys" placeholder="请选择差旅行程" style="width: 350px;" @change="handleApplysChange">
        <el-option v-for="item in applysList" :key="item.apply_id" :label="item.apply_id + '-' + item.apply_abst" :value="item.apply_id"></el-option>
    </el-select>
</el-form-item>
```

标准版（非 CUP）没有行程选项卡：表格显示条件额外满足 `showStdTable`（`unitCode` 已加载且不为 CUP），`settle_load` 的 `trip_id` 传空串不按行程过滤，`orders_init` 首次进入也直接加载表格，`canToggleRow` 对非 CUP 恒为 `true`（每行都可选择添加/取消）。

2. **紧急行程**

`trip_id` 为空的订单视为紧急行程，前端用特殊值 `'S'` 表示；关闭紧急行程时会逐条调用 `orders_cancel` 取消已选的紧急订单。

3. **订单数据源切换**

组件内的 `orders_load` / `orders_pagging` 方法自改为调用 `settle_load` / `settle_pagging`（数据源由 `SAAP_travel_orders` 改为 `SAAP_travel_settle`），旧的 `ajax_orders_load` / `ajax_orders_pagging` 接口本组件已不再调用。
