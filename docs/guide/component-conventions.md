# 新组件开发规范

本篇汇总写**新组件 / 新页面**时必须遵守的横向约定。单个组件怎么用看对应组件页；改动来龙去脉看「重要改动记录」；本篇只回答「新代码该怎么写、怎么挂、怎么测」。

## 一、技术栈基线

| 项 | 约定 |
| --- | --- |
| 框架 | Vue 2 Options API + **Element UI**（不是 Element Plus） |
| 组件定义 | `const InsDefXXXX = { template: '...', ... }`，放 `WebRoot/saap/js/` 或 `WebRoot/saap/component/` |
| 移动端页面 | `WebRoot/saap/mov/*.html`（独立 HTML 非 JSP）：Vant UI + Vue 2 |
| 浏览器 | 不支持 IE11 |
| 构建 | 无构建步骤，脚本用 `document.write` 动态加载，带 `?v=` + `Date.now()` 防缓存 |
| 接口层 | 新代码统一用 `hqRequest`（见第四章） |

## 二、组件文件与注册

### 2.1 框架组件与通用组件的区别

本项目的组件分两类，写法不同、挂载方式也不同：

| | **框架组件** | **通用组件** |
| --- | --- | --- |
| 命名 | `ins-def-XXXX.js` + 顶层常量 `InsDefXXXX`，四位编号 | 语义化命名，如 `cpt-upload.js`、`labor-tax-calculator.js` |
| 谁来挂载 | **框架页面**按后端返回的组件定义列表（`insList`）动态挂载 | 任何页面 / 其他组件按需直接引入 |
| 是否受框架接口驱动 | 是：显示与否、顺序、透传参数、数据检测、刷新/保存都由框架统一调度 | 否：只靠 props / emit 与宿主交互 |
| 是否需要 `panelNameMap` | 需要（数据检测弹窗按它显示中文名） | 不需要 |
| 典型组件 | 1001 票据信息、3001 出差人员列表、4001 到款信息、4102 填写开票信息 | cpt-upload 附件上传、2101 金额输入框、劳务税计算器 |

以下 2.2 ~ 2.4 讲框架组件的整套机制；通用组件遵守 2.5 的基本规范即可。

### 2.2 框架组件是怎么运作的（框架页面 ↔ 后端定义接口 ↔ 框架组件）

以差旅报销填报页 `WebRoot/saap/expense_apply_travel.html` 为例，三者关系如下：

**① 框架页面是「组件容器」**：页面本身不写死业务区块，打开时向后端要「这一单在当前阶段该展示哪些组件」。

**② 后端组件定义接口 `ins_load`**：`POST /ExpenseApplyUInsV2`，参数 `{ ajax: true, act: 'ins_load', display_stage: '40' }`（`display_stage` 是显示阶段，如填报阶段 `'40'`）。后端按「业务事项 + 显示阶段」生成组件列表并返回 `objectMap.insList`（另带 `applyId`、`vApplyId`）：

- 新单（还没有 `apply_id`）：按 `matter_code`（业务事项编码）+ `display_stage` 查 **`SAAP_matter_compdef`（事项组件定义表）** 生成；其中 1012 要件组件还会按 **`SAAP_matter_reqdocdef`（事项要件定义表）** 展开成多条（每个附件类别一条）
- 已保存的单据：按 **`SAAP_app_inspectdtls`（单据要件明细表）** 关联定义表，按 `component_ord` 排序返回

> 换句话说：**一个组件编号是否出现、排第几、是否隐藏、带什么参数，是后端在定义表里配置的**；页面和组件只负责「按定义渲染」。

**③ `insList` 的每一项就是该框架组件的定义**，页面靠这些字段渲染与联动：

| 字段 | 用途 |
| --- | --- |
| `panel_id` | 组件编号（如 `'3001'` ↔ `ins-def-3001.js`），页面据此 `v-if` 渲染对应组件 |
| `require_flag` | `'2'` 表示该项隐藏，页面用 `v-show="item.require_flag !== '2'"` 控制 |
| `runtime_params` | JSON 字符串，透传组件专属参数（如 `abroad`、`attachtypes`），页面 `JSON.parse` 后传给组件 |
| `runtime_alertinfo` | 数据检测错误信息（JSON 字符串，`errorMsg` 多条以 `##` 分隔） |
| `runtime_needreload` / `runtime_needsave` | 框架重新加载后，是否要调用该子组件的 `load()` / `save()` |
| `ins_ord` / `doc_ord` | 排序值 / 要件明细序号（`doc_ord === '0'` 是面板行，其余是 1012 的附件类别行） |

**④ 框架页面渲染**：`<app-area-content v-for="item in insList" :key="item.ins_ord">` 里，为每个 `panel_id` 写一段挂载代码：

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

**⑤ 组件与框架页面的交互协议**（方法名固定，框架按名字调用）：

- `load()`：框架要求组件重新拉取数据时调用（如其他组件触发了刷新）
- `save()`：框架保存时调用
- `callParentFunc()`：组件里写 `this.$emit('re-load')`，通知框架「需要重新加载」
- 页面的 `reload()` 流程：组件 `emit('re-load')` → 页面重新 `ins_load` → `nextTick` 后对 `runtime_needreload === 'T'` 的组件调 `load('T')`、`runtime_needsave === 'T'` 的调 `save(vApplyId)`
- 「下一步」流程：`next()` → `ins_next` → `car_next` → `ins_datacheck`；有错误则重新 `ins_load` 并弹数据检测弹窗（按 `panelNameMap` 显示中文名），无错误才进入下一页

**⑥ 数据检测联动**：参与数据检测的组件，把 `:datacheck_msg` 透传给内部 `<datacheck-alert :msg="...">`，页面引入 `/saap/component/datacheck-alert.js`，并在 `panelNameMap` 注册中文名（详见第五章）。

### 2.3 新增框架组件的步骤

1. 新建组件文件 `WebRoot/saap/component/ins-def-XXXX.js`（顶层 `const InsDefXXXX = { template, props, data, methods, ... }`）
2. 页面 `<head>` 用 `document.write` 引入脚本，并在页面的 `components` 里注册 `'ins-def-XXXX': InsDefXXXX`
3. 在框架页面模板的 `insList` 循环内加上该组件的挂载段（见 2.2 ④ 的模板），按需传 `runtime_params` 里的参数
4. `panelNameMap` 补一项：`'XXXX': '中文名'`（数据检测弹窗按它显示面板名）
5. 依赖脚本加载齐全：组件引用其他 `Cpt*` 常量时（如 4101 → `CptExpenseApplyFund`），**每个用到的页面都要先加载依赖脚本**；把共享组件抽成独立文件时，顶层常量要加唯一前缀（如 `CptExpenseApplyFund`）——原文件可能还在别处加载，裸名重复声明会直接 SyntaxError
6. 学校定制：**在组件内部按 `unitCode` 分支**，不要复制整个组件文件做 `_ustb` 版。取法：`created` 里 `loadSysInfo(comJo => { this.unitCode = comJo.unit_code })`，模板与逻辑用 `unitCode === 'XXX'` 控制（可参考 `ins-def-3001`）
7. 后端定义表配置：新编号要让后端在 `SAAP_matter_compdef`（及 1012 用的 `SAAP_matter_reqdocdef`）里配好，该组件才会出现在 `insList` 里——这一步找后端确认
8. 补文档页与 demo（见第六章）

### 2.4 `callParentFunc` 使用规则

> 调用完接口需要重新加载数据时**不要**用 `callParentFunc`，直接调用需要刷新的接口就好；`callParentFunc` 是在**其他组件**需要刷新时才用。

即使当前用不到，方法也要保留定义。

### 2.5 通用组件基本规范

- 文件同样放 `WebRoot/saap/component/`（或 `saap/js/`），命名语义化（如 `cpt-xxx.js`）
- 同样用 `const Xxx = { template, props, data, methods }` 定义；使用方先 `document.write` 加载脚本，再在 `components` 里注册后按标签使用
- 只通过 props / emit 与宿主交互；**不订阅** `insList`、不依赖 `panel_id` / `datacheck_msg` 等框架字段
- 默认值和边界在 props 里写清楚（`type`、`default`），不要在组件内部偷偷读全局状态
- 组件内主题色按 token 取（见第三章）
- 同样要补文档页与 demo（见第六章）

## 三、主题与样式（四主题体系）

新版主题由一套 CSS 变量统一驱动（四套主题：CUP / USTB / HEUET / CQJTU，由页面 `<html data-theme="...">` 切换），**结构样式只写一份**，不要为每个学校复制样式。完整色板、工作原理、加主题/调色步骤见 [系统主题](/comp/theme)，这里只列新代码必须遵守的几条：

- 颜色**只从** `WebRoot/css/theme/tokens.css` 的变量取：`var(--hq-primary)`、`var(--hq-primary-selected)`、`var(--hq-primary-fade)`、`var(--hq-border-light)`、`var(--hq-danger)` 等；**严禁写死主题色 hex**
- **不用 LESS**（`hq_elui_*_var.less` 已冻结，无构建步骤）；旧的 `*_red.css` / `*_blue.css` 只是给老 JSP 的门面，不要改成副本
- 页面 / HTML / JS 里不写内联 `style=""` 主题色（唯一例外：`.js` 组件文件里的 template 字符串没有外部 CSS 可挂入时）
- 错误、删除等危险语义一律 `var(--hq-danger)`，不要拿 `var(--hq-primary)` 冒充（否则蓝主题下危险按钮会变蓝）
- 图标/强调色不要用绿色 `#67C23A`，跟主题色；主题图标按 `images/icon/theme_<主题>/` 存放，引用用 `--hq-icon-*` 变量
- 现成可用的主题类：`theme-color`、`theme-bgcolor`、`amt_box`、`choose_row_1`、`item_card/_active`、`travel_card/_active`、`link_tab`、`border_theme`、`tips_info`、`myinput`、`mytable`、`box-top`/`box-title`、`bottom_button`、`cell-box`、`main_box`
- 工具类（仿 Tailwind 的极简版，非 Tailwind）：`flex tr tc fr fb p5 mt5 ml10 pr vm wp100 hp100`；表格 `class="common" border stripe`；弹窗 `class="w_center"`；按钮 `size="mini" round plain`
- 组件若在运行时动态取色（如挂载时 `getComputedStyle`），参考劳酬税金计算器的做法，不要写死颜色

```css
/* ✅ 正确 */
.my-title { color: var(--hq-primary); }
.my-row-active { background: var(--hq-primary-selected); }

/* ❌ 错误：写死色值，换主题不会变 */
.my-title { color: #EF3531; }
```

## 四、接口对接（`hqRequest` 统一 AJAX 入口）

新代码**一律用 `hqRequest`** 对接后端；存量的 `axios({...})` 一行不用改（两者可同页面共存）。背景、错误清单、新旧混用规则详见 [重要改动记录 · hqRequest 统一 AJAX 入口](/changes/hqRequest统一AJAX入口)，这里给出最小可用写法。

### 4.1 引入

在业务模块的 `refFiles.js` 中，放在 `axiosHeader.js` **之后**（存量旧代码还需要它）：

```javascript
// 引入axios拦截器（旧，已有，不动）
document.write(`<script src="/javascript/axiosHeader.js" type="text/javascript" charset="GBK"></script>`);
// 新代码统一用 hqRequest（新增行）
document.write(`<script src="/javascript/hqRequest.js" type="text/javascript" charset="UTF-8"></script>`);
```

> `charset="UTF-8"` 不能省（页面多为 GBK，靠 script 标签的 charset 解码）；若提示文字乱码先查这里。

### 4.2 写法

```javascript
hqRequest(url, act, data, opts) → Promise
```

- `url`：接口地址，如 `'/ExpenseApplyUTravelV2'`
- `act`：后端 `act` 参数（无 act 的接口传 `null`）
- `data`：业务参数对象（`ajax:true` 与 `act` 自动带上）
- `opts` 可选：`{ timeout: 30000（默认，慢接口如导出/上传可放宽）, silent: false（true 时错误不弹提示） }`

```javascript
hqRequest('/ExpenseApplyUTravelV2', 'hotel_loadFilter')
    .then(res => {
        // resolve 即后端响应体：成功判断已由封装完成，res.objectMap 直接用
        this.personOptions = res.objectMap.teamdtls
    })
    .catch(hqCatch)   // 统一业务 catch：封装已弹过就只留痕；then 里的代码错误补人话轻提示
```

- **业务 catch 一律 `.catch(hqCatch)`**（`hqCatch` 由 hqRequest.js 提供，与 hqRequest 一起引入）；不要写空 `catch(() => {})`，也不要再写旧式 `Valert({ msg: error })` 弹技术原文
- 业务失败 / 请求超时 / 网络异常由封装层统一用 `Valert` 弹具体文案；会话超时由拦截器整页跳转（不弹窗）
- 业务一般提示（保存成功等）用 `this.$message({ type: 'success', message: '...' })`
- 不支持 `config.loading`；加载态继续用业务自己的 `tableLoading`

### 4.3 通用注意

- **后端参数名以 Java 源码为准**（`src/com/hq/saap/*.java` 里 `request.getParameter()`），不要凭猜
- 联表字段在 `item._prop` 子对象里（`item._prop.taxrate`，不是 `item.taxrate`）；表格模板渲染 `scope.row[item.display_field]` 对嵌套键会**显示空白**——赋值前先 `{ ...item, ...item._prop }` 拍平（Vue 2 响应式要求在赋值前完成）
- `runtime_alertinfo` 是 JSON 字符串：先 `JSON.parse` 再取 `errorMsg`；多条错误以 `##` 分隔（可能带尾部 `##`），`.filter(msg => msg.trim())`

## 五、数据检测（datacheck）联动

新框架组件若参与「下一步」数据检测，三件事缺一不可：

1. 接收 `:datacheck_msg="datacheckMsgMap[item.panel_id] || ''"` 并透传给内部的 `<datacheck-alert :msg="...">`
2. 页面引入 `/saap/component/datacheck-alert.js`（使用 3001~3004 的页面必须带）
3. 页面 `panelNameMap` 注册组件中文名

完整流程（触发时机、弹窗结构、跳转分支）见 [重要改动记录 · 数据检测流程](/changes/datacheck数据检测流程)。

## 六、组件 demo 与组件源码

每个组件文档的 `## 演示` 章节都能直接操作一份 1:1 还原的组件（假数据）。新开发者也按同一套方式维护，**新组件必须带 demo**。

### 6.1 demo 是怎么跑起来的

`<ComponentDemo />` 会嵌一个 iframe 加载 `docs/public/demo/shell.html?c=<组件名>`：

| 文件 | 作用 |
| --- | --- |
| `docs/public/demo/shell.html` | 演示壳：加载原版 Vue2 + Element UI + 组件源码，读取 `cases/<组件名>.js` 并挂载，回传高度；工具栏可切主题、查看模式（detail）、版本（unitCode） |
| `docs/public/demo/mock.js` | axios 拦截：按请求的 `act` 查 case 里的 `mock` 返回假响应；`loadCommon` 的 `unit_code` 动态取版本选择按钮当前值 |
| `docs/public/demo/cases/<组件名>.js` | 该组件的演示数据：`window.__CASE = { component, props, deps, mock, onFakeUpload… }` |
| `docs/public/demo/vendor/` | 从 HQWeb 源码**拷贝**过来的运行环境、组件源码、CSS、学校图标（脚本生成，**不要手改**） |
| `docs/.vitepress/theme/components/ComponentDemo.vue` | 文档里嵌入 iframe 的组件（工具栏：主题 / 查看模式 / 版本 / 新窗口打开） |

> 为什么要拷贝：文档站由 GitHub Actions 独立构建，拿不到同级目录的 HQWeb 源码；所以 `npm run demo:sync` 把组件源码拷进 `vendor` 一并提交。

### 6.2 组件源码更新后如何同步

```bash
cd D:\Myproject\vitePress
npm run demo:sync    # 从 ../HQWeb_deving/WebRoot 同步组件/CSS/运行时到 docs/public/demo/vendor
npm run demo:check   # 检查组件源码是否有更新尚未同步（有差异时退出码为 1 并列出文件）
```

- 同步清单与路径配置在 `scripts/demo-sync-config.mjs`：**新增的 CSS / 公共依赖脚本 / 图片要加进对应数组**才会被同步（`saap/component/*.js` 与学校图标是自动发现的）
- 同步会更新 `docs/public/demo/.sync-manifest.json`（记录源文件与产物 hash），随 vendor 一起提交

### 6.3 新增组件 demo 的三步

**第 1 步**：新建 `docs/public/demo/cases/<组件名>.js`（组件名与 `ins-def-XXXX` / `cpt-xxx` 一致）：

```javascript
window.__CASE = {
  component: 'InsDefXXXX',   // 组件源码里的顶层 const 名
  props: { /* 演示用的 props */ },
  deps: [],                  // 组件依赖的公共脚本（相对 vendor 的路径，如 'saap/js/components.js'）
  mock: {
    // key 是接口的 act 名：值可以是静态响应对象，也可以是 function (cfg, state) 返回响应（可维护内存态）
    xxx_load: { success: true, objectMap: { list: [] } },
    xxx_save: function (cfg) { return { success: true } }
  },
  // 有文件上传的组件：el-upload 的直传（XHR）会被壳拦截，调这里更新内存态后返回成功
  onFakeUpload: function (info) { return { success: true } }
}
```

**第 2 步**：组件文档 `docs/comp/block/<组件名>.md` 里加演示章节：

```markdown
## 演示

<ComponentDemo />
```

**第 3 步**：在 `docs/.vitepress/config.mts` 的 sidebar 加上文档入口（新分类还要加 nav）。

写 mock 的几个约定：

- **对照组件模板字段与枚举分支造"全面"的数据**：表格列、状态标签、类型分支都要有对应记录（多条、多样），分页 `pagging: [size, page, total]` 与列表自洽
- 组件支持查看模式（`detail` prop）或学校版本定制（源码里有 `unitCode === 'XXX'` 判断）：壳会自动显示「查看模式」「版本」按钮。**mock 要兼容**——detail 分支加载的 act 也要 mock；`loadCommon` 不要写在 case 的 `mock` 里（壳的动态 `loadCommon` 负责按版本返回 `unit_code`）
- 没 mock 的 act 会在控制台打 `[demo] 未 mock 的 act: xxx` 并记入 `window.__demoUnmocked`

### 6.4 本地验证 demo

- `npm run docs:dev` 打开对应组件文档页看「演示」区块，真实操作一遍
- 浏览器控制台检查：`window.__demoErrors` 为空、`window.__demoUnmocked` 为空、无坏图（`<img>` 加载失败会显示裂图）
- 动了 `shell.html` / `styles` / case 后想验证构建产物：`npm run docs:build` 后 `npm run docs:preview`
- `npm run demo:check` 确认 vendor 与组件源码一致后再提交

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
- [ ] 框架组件：`panelNameMap`、`datacheck_msg`、依赖脚本加载齐全，模板挂载段已加
- [ ] 后端参数名与 Java 源码核对过；新接口用的是 `hqRequest` + `.catch(hqCatch)`
- [ ] 新组件已建文档页，并在 `config.mts` sidebar 挂上（参照 [如何运行项目](/guide/) 第六节）
- [ ] 新组件已补 demo（case + `<ComponentDemo />`），`npm run demo:check` 通过
- [ ] 页面 UI 元素没有把用户已删掉的东西加回来

## 九、编码提醒

主仓库 `HQWeb_deving` 大部分 `.java` / JSP 是 **GBK**，`saap/js` 下多数组件是 UTF-8——动手前先确认目标文件编码，GBK 文件不能用常规编辑器直接存成 UTF-8（中文注释会损坏）。详见项目内编码约定，本文档站本身是 UTF-8。
