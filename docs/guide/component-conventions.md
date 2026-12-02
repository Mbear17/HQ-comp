# 新组件开发规范

本篇汇总写**新组件 / 新页面**时必须遵守的横向约定。单个组件怎么用看对应组件页；改动来龙去脉看「重要改动记录」；本篇只回答「新代码该怎么写」。

## 一、技术栈基线

| 项 | 约定 |
| --- | --- |
| 框架 | Vue 2 Options API + **Element UI**（不是 Element Plus） |
| 组件定义 | `const InsDefXXXX = { template: '...', ... }`，放 `WebRoot/saap/js/` 或 `WebRoot/saap/component/` |
| 移动端页面 | `WebRoot/saap/mov/*.html`（独立 HTML 非 JSP）：Vant UI + Vue 2 |
| 浏览器 | 不支持 IE11 |
| 构建 | 无构建步骤，脚本用 `document.write` 动态加载，带 `?v=` + `Date.now()` 防缓存 |

## 二、组件文件与注册（ins-def 积木组件）

1. 组件文件命名 `ins-def-{number}.js`，放 `WebRoot/saap/component/`
2. 页面 `<head>` 里 `document.write` 引入脚本
3. 组件内部 `components: { 'ins-def-XXXX': InsDefXXXX }` 注册
4. 模板挂载约定：

```html
<ins-def-XXXX
    v-if="item.panel_id === 'XXXX'"
    :ref="'cpt' + item.panel_id"
    @re-load="reload"
    :datacheck_msg="datacheckMsgMap[item.panel_id] || ''">
</ins-def-XXXX>
```

5. `panelNameMap['XXXX'] = '中文名'` 必须补一项——数据检测弹窗按它显示面板名
6. 组件引用其他 `Cpt*` 常量时（如 4101 → CptExpenseApplyFund），**每个用到的页面都要先加载依赖脚本**
7. 把共享组件抽成独立文件时，顶层常量要加唯一前缀（如 `Cpt` → `CptExpenseApplyFund`）——原文件可能还在别处加载，裸名重复声明会直接 SyntaxError

### `callParentFunc` 使用规则

> 调用完接口需要重新加载数据时**不要**用 `callParentFunc`，直接调用需要刷新的接口就好；`callParentFunc` 是在**其他组件**需要刷新时才用。

即使当前用不到，方法也要保留定义。

## 三、主题与样式（四主题体系）

- 颜色**只从** `WebRoot/css/theme/tokens.css` 取（`:root` = CUP，`[data-theme=USTB|HEUET|CQJTU]`），严禁硬编码主题色
- **不用 LESS 改主题**——没有构建步骤；旧的 `*_red/*_blue` 文件是给冻结 JSP 用的门面（`@import`），不要复制成完整副本
- 危险色一律 `var(--hq-danger)`，不要用 `var(--hq-primary)` 冒充
- **页面 / HTML / JS 组件里不写颜色样式、不写内联 `style=""`**。唯一例外：`.js` 组件文件里的 template 字符串（没有外部 CSS 可挂）
- 图标色禁止用绿色 `#67C23A`，用主题色
- 主题类可用：`theme-color`、`theme-bgcolor`、`amt_box`、`choose_row_1`、`item_card/_active`、`travel_card/_active`、`link_tab`、`border_theme`、`tips_info`、`myinput`、`mytable`、`box-top`/`box-title`、`bottom_button`、`cell-box`、`main_box`
- 工具类（类似 Tailwind 但不是 Tailwind）：`flex tr tc fr fb p5 mt5 ml10 pr vm wp100 hp100`；表格 `class="common" border stripe`；弹窗 `class="w_center"`；按钮 `size="mini" round plain`
- 主题接入：`refFiles.js` 经 theme.js 统一换肤；`refFiles_blue.js` 等是**绝对路径兼容壳**（`/模块/js/refFiles.js?v=`），不要改回 `./` 相对路径
- 新组件要跟随运行时主题，可参考劳酬税金计算器的做法：挂载时 `getComputedStyle` 从页面现有元素取色，组件内不写死颜色

## 四、表单数据绑定与计算

1. **参与保存的输入框一律 `v-model` 到 `*_SendData` 对象**（如 `paySendData.amt_62`、`paySendData['amt_78_' + dtl.ord]`），不要绑到明细行对象（`v-model="dtl.amt_app"`）——保存只序列化 `*_SendData`，汇总也只遍历它的 `amt_*` 键
2. **金额/税费计算在后端做**：前端只存表单、回显服务端结果；含税/不含税切换同理
3. 展示格式化（`formatTwoDecimals`、两位小数）与计算精度分离——计算链路里不写 `.toFixed(2)`
4. UI 功能优先纯前端实现：现有保存接口能带条件参数解决的，不新增后端端点

## 五、接口对接

- 请求信封固定：`axios({ method:'post', url:'/XxxV2', data: { ajax: true, act: 'xxx', ... } })`，响应看 `res.success` / `res.objectMap`
- **后端参数名以 Java 源码为准**（`src/com/hq/saap/*.java` 里 `request.getParameter()`），不要凭猜
- 联表字段在 `item._prop` 子对象里（`item._prop.taxrate`，不是 `item.taxrate`）；表格模板渲染 `scope.row[item.display_field]` 对嵌套键会**显示空白**——赋值前先 `{ ...item, ...item._prop }` 拍平（Vue 2 响应式要求在赋值前完成）
- `runtime_alertinfo` 是 JSON 字符串：先 `JSON.parse` 再取 `errorMsg`；多条错误以 `##` 分隔（可能带尾部 `##`），`.filter(msg => msg.trim())`

## 六、数据检测（datacheck）联动

新积木组件若参与「下一步」数据检测，三件事缺一不可：

1. 接收 `:datacheck_msg="datacheckMsgMap[item.panel_id] || ''"` 并透传给内部的 `<datacheck-alert :msg="...">`
2. 页面引入 `/saap/component/datacheck-alert.js`（使用 3001~3004 的页面必须带）
3. 页面 `panelNameMap` 注册组件中文名

完整流程（触发时机、弹窗结构、跳转分支）见 [重要改动记录 · 数据检测流程](/changes/datacheck数据检测流程)。

## 七、Vue 2 / Element UI 常见坑

| 坑 | 正确做法 |
| --- | --- |
| `$set` 对已存在的普通属性是静默 no-op（本项目 `vue.min.js` 实测） | 键先在 `data()` 里声明；或保证 `$set` 是第一次写入 |
| 下划线属性 `prj_codedef` 用 kebab 绑定 | 写 `:prj_codedef="..."`；`:prj-codedef` 会驼峰化导致永远匹配不上（静默回退默认值） |
| axios loading 遮罩互相覆盖 | `axiosHeader.js` 按 CSS 选择器存实例，相同 `loading.target` 并发会串——串行请求或用不同 target |
| el-upload `on-error` 网络失败（status 0）拿到的是 `ProgressEvent` | 取 `err.message`，否则弹窗显示 `[object ProgressEvent]` |
| ElPopover / popper 定位 | `boundariesElement` 只认 `"window"`/`"viewport"`，传 `.el-form` 这类选择器会静默降级 |
| el-tabs 所有面板都渲染（非 active 是 `display:none`） | 自动化点击先点 tab 头 |
| 金额字段显示 `NaN.00` | 说明服务端响应里缺这个字段，不是格式化问题 |
| `formatAmount` 直接 `toFixed(2)` | 非数字会渲染出 `NaN.00`，注意上游取值 |

## 八、交付前自检

- [ ] JS 语法自查：`methods` 对象相邻方法没丢逗号、括号配对（每次改完必查）
- [ ] 没有硬编码主题色 / 页面层内联样式
- [ ] 参与保存的输入绑在 `*_SendData` 上
- [ ] `panelNameMap`、`datacheck_msg`、依赖脚本加载齐全
- [ ] 后端参数名与 Java 源码核对过
- [ ] 新组件已建文档页，并在 `config.mts` sidebar 挂上（参照 [如何运行项目](/guide/) 第六节）
- [ ] 页面 UI 元素没有把用户已删掉的东西加回来

## 九、编码提醒

主仓库 `HQWeb_deving` 大部分 `.java` / JSP 是 **GBK**，`saap/js` 下多数组件是 UTF-8——动手前先确认目标文件编码，GBK 文件不能用常规编辑器直接存成 UTF-8（中文注释会损坏）。详见项目内编码约定，本文档站本身是 UTF-8。
