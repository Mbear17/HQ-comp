# 智能差旅平台
::: warning
按功能查询模式暂未完善，待后续设计
:::
[[toc]]

## 开启新行程

## 差旅行程报销
1. **业务总说明** *expense_apply_matternotice.html*
2. **业务要件** *expense_apply_Inspect.html*
   - 选择订单 [ins-def-3005.js](block/ins-def-3005.md) `组件`
   - 票据信息 [ins-def-1001.js](block/ins-def-1001.md) `组件`
3. **确定经费项目** *expense_apply_fund.html*
4. **填写业务单** *expense_apply_travel.html*
   - 出差人员列表 [ins-def-3001.js](block/ins-def-3001.md) `组件`
   - 城市间交通 [ins-def-3002.js](block/ins-def-3002.md) `组件`
   - 住宿及补助 [ins-def-3003.js](block/ins-def-3003.md) `组件`
   - 其他差旅杂费 [ins-def-3004.js](block/ins-def-3004.md) `组件`
   - 票据信息 [ins-def-1001.js](block/ins-def-1001.md) `组件`
   - 上传附件 [cpt-upload.js](block/cpt-upload.md) `组件`
   - 填写基本信息 *multi_expense_apply_car.js* `非新组件`
5. **选择结算方式**
6. **业务单提交** （包含以上组件的detail模式）

> `expense_apply_travel.html` 通过 `lastPanelId` 判断 `insList` 中实际渲染的最后一个组件（排除 `require_flag === '2'` 的隐藏项），向其传 `:divider="false"` 隐藏底部分割线。

### CUP版
CUP版为首次开发版，即原版

### USTB版
USTB版有以下不同:

- 选择订单 [ins-def-3005.js](block/ins-def-3005.md) `代码修改`
- 出差人员列表 [ins-def-3001.js](block/ins-def-3001.md) `组件内按 unitCode 定制`

`ins-def-3001` 原 `InsDef3001_ustb` 定制版已合并进 `InsDef3001`，页面统一注册 `InsDef3001`，不再做版本切换；组件内部通过 `loadSysInfo` 取学校代码 `unitCode`，`unitCode === 'USTB'` 时启用差标等级、职级/职称可输入、隐藏行程状态与审批单号等定制（详见 [ins-def-3001 · 学校定制（USTB）](block/ins-def-3001.md)）。

`expense_apply_travel.html` 将 `runtime_params` 中的 `abroad` 传给组件（USTB 下 `'T'` 时目的地城市为手工输入）：

```html
<ins-def-3001
    v-if="item.panel_id === '3001'"
    v-show="item.require_flag !== '2'"
    :divider="item.panel_id !== lastPanelId"
    :ref="'cpt' + item.panel_id"
    @re-load="reload"
    :datacheck_msg="datacheckMsgMap[item.panel_id] || ''"
    :abroad="item.runtime_params ? JSON.parse(item.runtime_params).abroad : 'F'"
>
</ins-def-3001>
```