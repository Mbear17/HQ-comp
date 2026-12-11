# 数据检测提示组件

::: tip 组件说明
此组件用于以黄色警告条形式展示数据检测提示信息，常用于报销单据等表单提交后的数据校验结果展示场景。
:::

## 图示

::: tip 待补充截图
本组件的界面截图待补充，补充后删除本提示。
:::

## 功能特性

- 通过 `msg` 属性展示数据检测内容，支持 `v-html` 渲染 HTML 标签
- 黄色边框 + 半透明黄色背景的警告样式，带「数据检测」加粗标题与 `i_datacheck` 图标
- `msg` 为空字符串时整块提示自动隐藏（`v-if` 控制），无需父组件自行 `v-if`
- 支持默认插槽（slot）扩展附加内容
- 纯展示组件：无 `load` / `save` / 接口调用，状态完全由父组件传入的 `msg` 决定
- 样式全部写在 template 的内联 `style` 上——`.js` 组件模板是本项目「禁止内联样式」规则的唯一例外（没有外部 CSS 可挂）

## 使用示例

`datacheck-alert.js` 被几乎每个报账页面加载（`expense_apply_travel` / `Inspect` / `pay` / `query` / `confirm` / `success` / `receipt` / `ins_car` / `travel_apply_new`）。**两步都要做**：`<head>` 引入脚本 + 页面 `components` 注册。

```html
<script type="text/javascript" charset="UTF-8">
    document.write('<script src="/saap/component/datacheck-alert.js?v=' + Date.now() +'" type="text/javascript" charset="UTF-8"><\/script>');
</script>
```

```js
components: {
    'datacheck-alert': DatacheckAlert, //数据检测提示
},
```

在组件模板中（`ins-def-*` 组件内部普遍如此，`msg` 来自父页面传入的 `datacheck_msg`）：

```html
<datacheck-alert :msg="datacheck_msg"></datacheck-alert>
```

结合插槽扩展内容：

```html
<datacheck-alert :msg="datacheck_msg">
    <div>附加说明内容</div>
</datacheck-alert>
```

> `msg` 走 `v-html`，内容由服务端 datacheck 流程生成（`runtime_alertinfo`，字段间以 `##` 分隔后前端转 `<br>`）；不要把用户输入直接拼进 `msg`。

## API

### 属性

| 属性名 | 说明                             | 类型     | 默认值 |
| :----- | :------------------------------- | :------- | :----- |
| msg    | 数据检测提示内容（支持 HTML 文本） | `String` | ''     |

### 插槽

| 插槽名  | 说明                                 |
| :------ | :----------------------------------- |
| default | 提示内容下方的扩展区域（可选插槽）   |
