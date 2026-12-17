# 选择开票内容

::: tip 组件说明
此组件用于在报账流程中选择开票内容（开票业务类型），按开票部门分组展示卡片，并与经费项目组件联动过滤。常用于开票相关业务申请中的开票内容与经费项目选择。
:::

## 图示

::: tip 待补充截图
本组件的界面截图待补充，补充后删除本提示。
:::

## 功能特性

- 按开票部门分组展示开票内容卡片，左侧「所有部门」及各部门带项数统计
- 接口 `invDptsMap` 按部门分组，值为该部门的开票业务类型数组（`{ dpt_code: [ ... ] }`），前端展开平铺为卡片列表
- 卡片名优先显示 `catalog_name`（开票业务类型名称），回退 `_prop.goods_name` / `goods_taxno`
- 支持按关键字搜索开票内容（不区分大小写，匹配卡片显示名）
- 卡片点击选择/取消，已选卡片高亮并展示「已选：xxx」提示
- 文本溢出时悬停显示完整名称与税率（`el-tooltip`，100ms 防抖检测）；卡片 `key` 与溢出判定映射使用 `dpt_code` + `catalog_no`（不同部门/业务可共用 `goods_taxno`）
- 选择/取消后重新加载开票内容及已选状态
- 选择/取消请求进行中锁定卡片点击（`invBusy`），避免连续点击引发并发请求；请求失败或加载完成后自动解锁
- 卡片区域 loading 覆盖保存/取消与重新加载全过程（`v-loading="initLoading || invBusy"`）；`invDpt_init` 使用请求序号（`initSeq`）丢弃过期响应，仅最新一次响应生效
- 选中判定优先按「部门 + 业务大类」（`dpt_code` + `catalog_no`）匹配，无值时回退 `goods_taxno`；「已选」提示同样按该规则查找已选卡片
- 卡片区无匹配结果时展示「暂无匹配的开票内容」空态
- 内嵌经费项目组件（`expense-apply-fund`），按当前开票内容的 `prj_codedef` 联动过滤；该子组件带 `:manual-load="true"`，**不自行发起请求**，由本组件 `fundReload()` / `fundClearChecked()` 驱动
- 取消开票内容时先清空已选经费项目，再刷新开票内容与经费列表
- 标题随模式切换：编辑态「选择开票内容」、`detail` 态「开票内容信息」
- 数据检测提示条（`datacheck-alert` 组件，由 `datacheck_msg` 驱动）仅编辑态显示
- 查看模式（`detail`）只读展示已选开票内容，点击卡片不生效

## 使用示例

```html
<script type="text/javascript" charset="UTF-8">
    document.write('<script src="/saap/component/ins-def-4101.js?v=' + Date.now() +'" type="text/javascript" charset="UTF-8"><\/script>');
</script>

<!-- 一般配合框架使用（当前仅 expense_apply_Inspect.html 以此方式挂载） -->
<ins-def-4101
    v-if="item.panel_id === '4101'"
    :ref="'cpt' + item.panel_id"
    @re-load="reload"
    :datacheck_msg="datacheckMsgMap[item.panel_id] || ''"
>
</ins-def-4101>

<!-- 查看模式（组件已实现 detail 分支，当前无页面挂载） -->
<ins-def-4101 detail :apply_id="apply.apply_id"></ins-def-4101>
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

| 方法名 | 说明         | 类型                        |
| :----- | :----------- | :-------------------------- |
| load   | 加载组件数据（按 `detail` 走 detail / 编辑两条分支） | `(callback?: Function) => void` |
| save   | 保存入口，**当前为空实现**（选择/取消由 `invDpt_save` / `invDpt_del` 即时落库） | `() => void`                |
| callParentFunc | 通知父组件刷新，触发 `re-load` | `() => void`          |

### 事件

| 事件名  | 说明               | 类型         |
| :------ | :----------------- | :----------- |
| re-load | 需要刷新框架时触发 | `() => void` |

## 接口说明

### 初始化开票内容

- 请求地址：`POST /ExpenseApplyUBankArrV2`
- 说明：加载全部开票内容卡片、按部门分组统计、已选开票内容与已选经费项目；成功后回调中会 `$nextTick` 调用子组件 `fundReload()` 按新 `prj_codedef` 重查经费。

**请求参数**

| 字段 | 类型      | 是否必传 | 示例         | 说明     |
| ---- | --------- | -------- | ------------ | -------- |
| ajax | `Boolean` | 是       | true         | 默认     |
| act  | `String`  | 是       | invDpt_init  | 接口方法 |

**响应示例**
```json
{
    "success": true,
    "isOvertime": false,
    "objectMap": {
        "invDptsMap": {
            "C0100": [
                {
                    "dpt_code": "C0100",
                    "catalog_no": "1",
                    "catalog_name": "文献检索费",
                    "inv_type_no": "02",
                    "goods_taxno": "1010101",
                    "prj_codedef": "BGT01",
                    "expend_code": "E0101",
                    "_prop": { "goods_name": "咨询服务费", "taxrate": 6, "dpt_name": "科研处" }
                },
                {
                    "dpt_code": "C0100",
                    "catalog_no": "2",
                    "catalog_name": "科技查新费",
                    "inv_type_no": "02",
                    "goods_taxno": "1010102",
                    "prj_codedef": "BGT01",
                    "expend_code": "E0102",
                    "_prop": { "goods_name": "科技服务费", "taxrate": 6, "dpt_name": "科研处" }
                }
            ],
            "B0800": [
                {
                    "dpt_code": "B0800",
                    "catalog_no": "1",
                    "catalog_name": "资产管理费",
                    "inv_type_no": "02",
                    "goods_taxno": "1010101",
                    "prj_codedef": "BGT02",
                    "expend_code": "E0801",
                    "_prop": { "goods_name": "咨询服务费", "taxrate": 6, "dpt_name": "资产处" }
                }
            ]
        },
        "invDpt": {
            "inv_type_no": "01",
            "goods_taxno": "1010101",
            "dpt_code": "D001",
            "catalog_no": "C01",
            "prj_codedef": "BGT01"
        },
        "project": []
    }
}
```

> `invDptsMap` 结构为 `{ 部门编码: UBP_inv_departs[] }`，每个元素是一条开票业务类型（唯一标识为 `dpt_code` + `catalog_no`），部门名称、商品服务名称、税率在 `_prop` 中。
>
> 未选中时 `invDpt` 为空对象，前端会把 `inv_type_no` / `goods_taxno` / `dpt_code` / `catalog_no` / `prj_codedef` 一并清空。

### 选择开票内容

- 请求地址：`POST /ExpenseApplyUBankArrV2`
- 说明：选择成功后重新执行 `invDpt_init`，并 `$nextTick` 调用子组件 `fundReload()` 刷新经费列表。

**请求参数**

| 字段         | 类型      | 是否必传 | 示例      | 说明         |
| ------------ | --------- | -------- | --------- | ------------ |
| ajax         | `Boolean` | 是       | true      | 默认         |
| act          | `String`  | 是       | invDpt_save | 接口方法   |
| dpt_code     | `String`  | 否       | D001      | 开票部门编码 |
| catalog_no   | `String`  | 否       | C01       | 业务大类     |
| inv_type_no  | `String`  | 否       | 01        | 开票类型编号 |
| goods_taxno  | `String`  | 否       | 1010101   | 商品税号     |

**响应示例**
```json
{
    "success": true,
    "isOvertime": false
}
```

### 取消开票内容

- 请求地址：`POST /ExpenseApplyUBankArrV2`
- 说明：取消成功后先调用子组件 `fundClearChecked()` 清空已选经费项目，再执行 `invDpt_init` 并 `$nextTick` 调用 `fundReload()`。

**请求参数**

| 字段        | 类型      | 是否必传 | 示例    | 说明         |
| ----------- | --------- | -------- | ------- | ------------ |
| ajax        | `Boolean` | 是       | true    | 默认         |
| act         | `String`  | 是       | invDpt_del | 接口方法   |
| inv_type_no | `String`  | 是       | 01      | 开票类型编号 |
| goods_taxno | `String`  | 是       | 1010101 | 商品税号     |

**响应示例**
```json
{
    "success": true,
    "isOvertime": false
}
```

### 加载开票内容（detail 模式）

- 请求地址：`POST /ExpenseApplyUQuery`

**请求参数**

| 字段     | 类型      | 是否必传 | 示例                  | 说明         |
| -------- | --------- | -------- | --------------------- | ------------ |
| ajax     | `Boolean` | 是       | true                  | 默认         |
| act      | `String`  | 是       | query_load_UBankArrV2InvDpt | 接口方法 |
| applyId  | `String`  | 是       |                        | 业务单ID     |

**响应示例**
```json
{
    "success": true,
    "isOvertime": false,
    "objectMap": {
        "invDptsMap": {},
        "invDpt": {
            "inv_type_no": "01",
            "goods_taxno": "1010101",
            "dpt_code": "D001",
            "catalog_no": "C01",
            "prj_codedef": "BGT01"
        },
        "project": []
    }
}
```

::: tip 经费项目联动说明
`fund_init` / `fund_load` / `fund_pagging` / `fund_save` 在本文件中**已整体注释停用**（历史的内嵌经费表格），现由组合的 `expense-apply-fund` 组件（`CptExpenseApplyFund`）承担，本组件只通过 `prj_codedef` 属性与 `fundReload()` / `fundClearChecked()` 方法驱动它，接口详见 [报账-选经费卡](./expense-apply-fund.md)。
:::

## 版本说明

- 早期版本在组件内嵌经费项目表格与 `fund_*` 系列请求，现已注释保留但不再执行，改为组合 `expense-apply-fund` 组件（带 `manual-load` 手动加载模式）。
- 卡片选中判定由「按 `goods_taxno` 匹配」演进为「优先 `dpt_code` + `catalog_no`，无值再回退 `goods_taxno`」。
- 适配后端 `invDpt_init` 新数据结构（2026-12-15）：`invDptsMap` 由 `{ 部门编码: 单个对象 }` 改为 `{ 部门编码: 对象数组 }`；卡片名称优先取 `catalog_name`；卡片 `key`、tooltip 溢出映射与「已选」提示匹配改用 `dpt_code` + `catalog_no`。
- loading 与并发点击优化（2026-12-16）：新增 `invBusy` 点击锁与 `initSeq` 过期响应丢弃；经费项目区域改为组件内统一 loading（见 [报账-选经费卡](./expense-apply-fund.md) 版本说明第 5 条），连续点击卡片不再出现两个先后 loading 或残留全屏 loading。
