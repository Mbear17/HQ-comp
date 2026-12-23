# 出差人员列表

::: tip 组件说明
此组件用于维护差旅报销单中的出差人员名单，支持人员添加、删除、行程起止日期与目的地城市编辑、行程状态（正常出行/未出行）切换、拖拽排序等操作。常用于差旅报销流程的出差人员信息登记。组件内部按学校代码 `unitCode` 区分 USTB 定制（差标等级、职级/职称可输入等），详见文末「学校定制（USTB）」。
:::

## 演示

<ComponentDemo />

## 功能特性

- 展示出差人员列表（工号-姓名、审批单号、职级/类别、职称）
- 支持行程起始日、行程结束日、目的地城市（省-市级联）编辑，变更后同步到所有人员行
- 支持「行程状态」下拉切换（正常出行=`1` / 未出行=`0`）：按人员表 `request_appid` 回填选中值，切换后调用 `staff_travel_status` 接口，成功则刷新本组件数据并通知框架刷新其他组件
- 「行程状态」整块可由 `enable_travel_status` 开关：默认 `true` 启用（描述区 4 列）；传 `false` 时不渲染该项、不发起相关请求，描述区恢复 3 列布局
- 支持弹窗添加出差人员（多选）
- 支持人员删除（带确认提示）
- 支持行拖拽排序，拖拽后自动保存
- 支持编辑/保存切换，保存后触发数据校验
- 外单位人员职称支持下拉选择（二级教授及以上/三、四级教授/其他）
- 支持查看模式（detail），只读展示（行程状态下拉在 detail 模式下禁用）
- **USTB 定制**（`unitCode === 'USTB'`）：不展示「行程状态」与「审批单号」列；编辑态「职级/类别」「职称」可手工输入；新增「差标等级」列（数据来自 `hotel_loadFilter`）；`abroad === 'T'` 时目的地城市改为手工输入。详见 [学校定制（USTB）](#学校定制-ustb)

## 使用示例

```html
<script type="text/javascript" charset="UTF-8">
    document.write('<script src="/saap/component/ins-def-3001.js?v=' + Date.now() +'" type="text/javascript" charset="UTF-8"><\/script>');
</script>

<!-- 一般配合框架使用 -->
<ins-def-3001
    v-if="item.panel_id === '3001'"
    :ref="'cpt' + item.panel_id"
    :datacheck_msg="datacheck.msg3001"
    @re-load="reload"
>
</ins-def-3001>

<!-- 查看模式下使用 -->
<section class="mb20" v-if="expend_ins.some(item => item.panel_id === '3001')">
    <ins-def-3001 detail :apply_id="apply.apply_id" :datacheck_msg="datacheck.msg3001"></ins-def-3001>
</section>

<!-- 关闭「行程状态」（默认开启，不传即为 true）：该列不渲染，描述区由 4 列回到 3 列 -->
<ins-def-3001
    v-if="item.panel_id === '3001'"
    :ref="'cpt' + item.panel_id"
    :enable_travel_status="false"
    @re-load="reload"
>
</ins-def-3001>

<!-- 境外行程：传 abroad='T'（与 expense_apply_travel.html 一致；USTB 下目的地城市改为手工输入） -->
<ins-def-3001
    v-if="item.panel_id === '3001'"
    :ref="'cpt' + item.panel_id"
    :abroad="item.runtime_params ? JSON.parse(item.runtime_params).abroad : 'F'"
    @re-load="reload"
>
</ins-def-3001>
```

## API

### 属性

| 属性名              | 说明                                                   | 类型      | 默认值 |
| :------------------ | :----------------------------------------------------- | :-------- | :----- |
| detail              | 是否为查看模式                                         | `Boolean` | false  |
| apply_id            | 业务单号（查看模式必传）                               | `String`  | ''     |
| datacheck_msg       | 数据校验提示信息（展示用）                             | `String`  | ''     |
| data_check          | 保存后是否调用 `staff_datacheck`，`false` 时直接 `re-load` | `Boolean` | true   |
| enable_travel_status | 是否启用车程状态（正常出行/未出行）切换；`false` 时隐藏该项并恢复 3 列布局；USTB 定制下恒不展示 | `Boolean` | true   |
| abroad              | 是否境外行程：`'T'` 时 USTB 定制下目的地城市改为手工输入，其他情况维持省-市级联选择 | `String`  | 'F'    |
| divider             | 是否显示底部分割线                                     | `Boolean` | true   |

### 方法或事件

| 事件名  | 说明               | 类型         |
| :------ | :----------------- | :----------- |
| re-load | 需要刷新框架时触发 | `() => void` |

组件内置固定方法：`load()` 重新加载人员与城市数据，`save()` 提交编辑中的人员列表。

## 接口说明

### 加载差标等级（仅 USTB）

- 请求地址：`POST /ExpenseApplyUTravelV2`
- 触发时机：仅当 `unitCode === 'USTB'` 时在 `loadSysInfo` 回调（`created`）与 `load()` 中调用，其他学校不请求

**请求参数**

| 字段 | 类型      | 是否必传 | 示例 | 说明     |
| ---- | --------- | -------- | ---- | -------- |
| ajax | `Boolean` | 是       | true | 默认     |
| act  | `String`  | 是       | hotel_loadFilter | 接口方法 |

**响应示例**
```json
{
    "success": true,
    "objectMap": {
        "stdlevels": []    // 差标等级列表
    }
}
```

### 加载省市数据

- 请求地址：`POST /ExpenseApplyUTravel`

**请求参数**

| 字段 | 类型      | 是否必传 | 示例 | 说明     |
| ---- | --------- | -------- | ---- | -------- |
| ajax | `Boolean` | 是       | true | 默认     |
| act  | `String`  | 是       | tra_init | 接口方法 |

**响应示例**
```json
{
    "success": true,
    "objectMap": {
        "provMap": {
            "北京市": [
                { "std_ord": "110100", "city": "北京市" }
            ]
        }
    }
}
```

### 加载出差人员列表

- 请求地址：`POST /ExpenseApplyUTravelV2`

**请求参数**

| 字段 | 类型      | 是否必传 | 示例 | 说明     |
| ---- | --------- | -------- | ---- | -------- |
| ajax | `Boolean` | 是       | true | 默认     |
| act  | `String`  | 是       | staff_load | 接口方法 |

**响应示例**
```json
{
    "success": true,
    "objectMap": {
        "teamdtls": [
            {
                "apply_id": "BT20250101001",
                "ord": 100,
                "traveller_uid": "zhangsan",
                "traveller_name": "张三",
                "traveller_type": "一般在职人员",
                "traveller_title": "其他",
                "date_departure": "2025-01-01",
                "date_return": "2025-01-05",
                "std_ord": "110100",
                "request_appid": "202600001"
            }
        ]
    }
}
```

> `request_appid` 同时是「审批单号」列（非 USTB 展示）和「行程状态」下拉（USTB 不展示）的回填依据：取第一行，值等于 `未出行` 时下拉选中「未出行」（`0`），否则选中「正常出行」（`1`）；列表为空时默认「正常出行」。

### 加载出差人员列表（detail 模式）

- 请求地址：`POST /ExpenseApplyUQuery`

**请求参数**

| 字段     | 类型      | 是否必传 | 示例             | 说明     |
| -------- | --------- | -------- | ---------------- | -------- |
| ajax     | `Boolean` | 是       | true             | 默认     |
| act      | `String`  | 是       | query_load_TravelV2Staff | 接口方法 |
| applyId  | `String`  | 是       | BT20250101001    | 业务单ID |

**响应示例**
```json
{
    "success": true,
    "objectMap": {
        "teamdtls": []    // 出差人员列表
    }
}
```

### 添加出差人员

- 请求地址：`POST /ExpenseApplyUTravelV2`

**请求参数**

| 字段       | 类型      | 是否必传 | 示例                                                     | 说明         |
| ---------- | --------- | -------- | -------------------------------------------------------- | ------------ |
| ajax       | `Boolean` | 是       | true                                                     | 默认         |
| act        | `String`  | 是       | staff_add                                                | 接口方法     |
| isEdit     | `Boolean` | 是       | false                                                    | 固定 false   |
| formDatas  | `String`  | 是       | [{"name":"张三","ord":100,"uni_no":"zhangsan","dtl":[]}]  | 人员数据JSON |

**响应示例**
```json
{
    "success": true
}
```

### 删除出差人员

- 请求地址：`POST /ExpenseApplyUTravelV2`

**请求参数**

| 字段      | 类型      | 是否必传 | 示例             | 说明     |
| --------- | --------- | -------- | ---------------- | -------- |
| ajax      | `Boolean` | 是       | true             | 默认     |
| act       | `String`  | 是       | staff_del        | 接口方法 |
| apply_id  | `String`  | 是       | BT20250101001    | 业务单号 |
| ord       | `Number`  | 是       | 100              | 行号     |

**响应示例**
```json
{
    "success": true
}
```

### 保存出差人员列表

- 请求地址：`POST /ExpenseApplyUTravelV2`

**请求参数**

| 字段      | 类型      | 是否必传 | 示例 | 说明                     |
| --------- | --------- | -------- | ---- | ------------------------ |
| ajax      | `Boolean` | 是       | true | 默认                     |
| act       | `String`  | 是       | staff_save | 接口方法             |
| formDatas | `String`  | 是       | []   | 完整人员列表数据 JSON    |

**响应示例**
```json
{
    "success": true
}
```

### 出差人员数据校验

- 请求地址：`POST /ExpenseApplyUTravelV2`

**请求参数**

| 字段 | 类型      | 是否必传 | 示例 | 说明     |
| ---- | --------- | -------- | ---- | -------- |
| ajax | `Boolean` | 是       | true | 默认     |
| act  | `String`  | 是       | staff_datacheck | 接口方法 |

**响应示例**
```json
{
    "success": true
}
```

### 设置出行状态（正常出行 / 未出行）

- 请求地址：`POST /ExpenseApplyUTravelV2`
- 触发方式：行程状态下拉 `@change` → `travelStatusChange(status)`（USTB 定制不展示该下拉，不会触发）

**请求参数**

| 字段  | 类型      | 是否必传 | 示例 | 说明                             |
| ----- | --------- | -------- | ---- | -------------------------------- |
| ajax  | `Boolean` | 是       | true | 默认                             |
| act   | `String`  | 是       | staff_travel_status | 接口方法，后端方法为 `ajax_staff_travel_status`（`HQServlet` 按 `ajax_ + act` 反射） |
| status | `String` | 是       | 0    | `1`-正常出行，`0`-未出行         |

**行为说明**

| status | 后端处理 |
| ------ | -------- |
| `1` | `staff_traveled`：清空 3001/3002/3003/1012 组件运行时的行程与票据数据，重新分析订单、回填 `request_appid` |
| `0` | `staff_untraveled`：人员表 `request_appid` 全部写为 `未出行`；若存在未退票订单（结算金额不小于 0）则抛出「订单[xxx]存在未退票的订单，不能设置人员未出行!」 |

前端成功后的处理顺序：

1. 重新调用 `staff_load` 刷新人员数据并回填下拉选中值；
2. 回填完成后再 `callParentFunc()` 触发 `re-load`，通知框架刷新其他组件（顺序不能颠倒，否则框架的 `refresh_and_save` 可能用旧 `request_appid` 覆盖本次状态）。

后端返回 `success=false` 或请求异常时，下拉回退为切换前的值并弹出错误提示。

**响应示例**
```json
{
    "success": true
}
```

## 学校定制（USTB）

组件为单一实现 `InsDef3001`（原 `InsDef3001_ustb` 已合并移除），学校定制在组件内部区分：`created` 中调用 `loadSysInfo((comJo) => { this.unitCode = comJo.unit_code; })` 获取学校代码，模板与逻辑以 `unitCode === 'USTB'` 控制。页面统一注册 `InsDef3001`，无需再切换组件版本。

| 差异点 | 默认（非 USTB） | USTB 定制 |
| :----- | :-------------- | :-------- |
| 行程状态 | 按 `enable_travel_status` 展示（默认展示） | 不展示，描述区固定为 3 列 |
| 审批单号列 `request_appid` | 展示 | 不展示 |
| 目的地城市 | 省-市级联选择 | 由 `abroad` 决定：`'T'` 文本输入，否则级联选择 |
| 差标等级列 | 不展示，也不请求 `hotel_loadFilter` | 展示，编辑态下拉选择（`stdlevels`） |
| 编辑态「职级/类别」 | 只读 | 文本输入 |
| 编辑态「职称」 | 仅“外单位人员”可下拉选择 | 文本输入 |

`abroad`、`data_check` 为两版合并后统一的 props（`data_check` 为 `false` 时保存后直接触发 `re-load`，跳过 `staff_datacheck` 调用），对全部学校生效。
