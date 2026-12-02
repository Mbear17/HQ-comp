# 数据检测流程（datacheck）— 流程说明

> 记录时间：2026-06-23（v2 简化版流程，以当前代码为准）
> 涉及模块：`expense_apply_travel.html`、`expense_apply_Inspect.html`、`expense_apply_pay.html`、`expense_apply_receipt.html`、`expense_apply_ins_car.html` 等走「下一步」的页面；组件 `WebRoot/saap/component/datacheck-alert.js`

## 一、背景

积木化报销页面在提交/翻页前需要对各面板（panel）做服务端数据校验。v2 流程的原则：**有错才弹窗，没错直接跳**——去掉了旧版的 loading 动画与中间等待，检测接口返回后立即决策。

## 二、主流程（普通页面，以智能差旅为例）

```
点击「下一步」
   │  （先完成本页保存 / car_next 等前置动作）
   ▼
POST /ExpenseApplyUInsV2  { ajax:true, act:'ins_datacheck', display_stage:'40' }
   │
   ├─ res.success 且 objectMap.errorMsg 为空 ──► 直接 window.location.href 跳转下一步
   │
   └─ res.objectMap.errorMsg 有值
         │
         ▼
      ins_load() 重新拉取 insList（各面板最新 runtime_alertinfo）
         │
         ▼
      构建 datacheckList ──► dialog_datacheck = true 弹出「数据检测」对话框
         │
         ▼
      用户点「确定」──► datacheckConfirm() 关闭弹窗，停留在本页修改
```

关键分支代码位置：`expense_apply_travel.html` 的 `check_data()`（约 435 行起）。

## 三、Inspect 页（一事一表）的差异

Inspect 页把检测封装成 `openDatacheck()`，`next()` 的职责只有两步：

1. `act: 'ins_next'` 成功回调里才调 `openDatacheck()`
2. `openDatacheck()` 内部再发 `act: 'ins_datacheck'`（该页 `display_stage: '20'`，差旅页是 `'40'`）

即：**先 `ins_next` 再 `ins_datacheck`，顺序不能反**。后续分支（有错弹窗 / 无错跳转）与主流程一致，无错时跳 `/ExpenseApply?insApply=T&applyId=...`。

## 四、弹窗数据结构

### datacheckList（弹窗列表）

由 `insList` 过滤 `doc_ord === '0' || doc_ord === 0` 的面板构建，每项：

```js
{
  panel_id,                  // 面板号
  name,                      // panelNameMap[item.panel_id] || panel_id（中文名）
  status,                    // 'success' | 'error'（当前代码构建时为二者之一）
  errorMsgs: []              // runtime_alertinfo.errorMsg 按 '##' 拆分、去空
}
```

`status` 判定：面板的 `runtime_alertinfo`（JSON 字符串）解析后 `errorMsg` 非空 → `error`，否则 `success`。

弹窗渲染要点（`expense_apply_travel.html` 172 行附近）：

- 每项图标：`el-icon-loading`（loading）/ `el-icon-close`（error，红色）/ `el-icon-check`（success）
- 汇总行 `datacheck_summary`：任一项 error → 「检测出数据有异常！请修改后再进行下一步」；全部通过 → 「检测数据无异常！请点击"确定"按钮提交」
- 弹窗 `:close-on-click-modal="false"`、`:show-close="false"`——只能点「确定」关闭
- 确认只关弹窗（`dialog_datacheck = false`），**不跳转**；改完数据再次点「下一步」重新走检测

### datacheckMsgMap（组件内黄条提示）

与弹窗并行的另一条展示链路——把错误直接打在对应组件内部：

```js
// computed：遍历 insList，解析 runtime_alertinfo
// errorMsg 按 '##' 拆分后用 '<br>' 拼接 → map[panel_id]
:datacheck_msg="datacheckMsgMap[item.panel_id] || ''"
```

组件侧由 [数据检测提示组件](/comp/block/datacheck-alert) 渲染黄色警告条（`msg` 支持 HTML）。**两条链路数据同源**（都是 `runtime_alertinfo`），只是一个进弹窗、一个进组件。

## 五、关键约定速查

| 约定 | 说明 |
| --- | --- |
| 有错才弹窗 | `errorMsg` 为空直接跳转，不打断用户 |
| 检测前先 `ins_load` | 弹窗里的状态必须基于最新 `runtime_alertinfo`，不能用旧列表 |
| `##` 分隔多条错误 | 拆分后 `.filter(msg => msg.trim())`，注意可能有尾部 `##` |
| `panelNameMap` 必须注册 | 否则弹窗显示裸 `panel_id` |
| 页面必须加载 `datacheck-alert.js` | 使用 3001~3004 等面板的页面都要带 |
| `display_stage` 按页面传 | 差旅 `'40'`、Inspect `'20'`，以各页面源码为准 |

## 六、关联文档

- 组件页：[数据检测提示组件](/comp/block/datacheck-alert)
- 写新组件时的联动要求：[新组件开发规范 · 数据检测联动](/guide/component-conventions)
