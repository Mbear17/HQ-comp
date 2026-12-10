# hqRequest 统一 AJAX 入口 — 改动说明

> 记录时间：2026-12-09（2026-12-10 补充 `hqCatch`、错误清单与提示组件分工）
> 涉及模块：前端 AJAX 层，仅新增 `WebRoot/javascript/hqRequest.js`；**不涉及 Java、JSP、web.xml，不改动任何现有 js 文件**

## 一、需求背景

全项目约 124 个 js 文件使用 axios（其中 88 个为统一的 `axios({ method:'post', ... })` 写法），拦截器由三份几乎重复的文件提供：`WebRoot/js/axiosHeader.js`、`WebRoot/javascript/axiosHeader.js`、`WebRoot/javascript/mov_axiosHeader.js`（微信端，超时跳 `/WechatLogin`）。

现状存在三个实质问题（本次**不修旧文件**，在新入口里内嵌修正）：

| # | 问题 | 后果 |
|---|---|---|
| 1 | 响应拦截错误分支写的是 `return err`（非 `Promise.reject`） | 网络错误/500 被变成 **resolve**，88 个文件里写的 `.catch` 全部失效，错误只弹出空的"操作失败"或静默 |
| 2 | **请求超时从未配置**（axios 0.24.0 默认 `timeout: 0` = 永不超时） | 后端卡死时请求永远 pending、loading 遮罩关不掉、用户反复点击造成重复请求；断网时靠浏览器 TCP 兜底（几十秒~两分钟）才报错 |
| 3 | 会话超时依赖全局拦截器 | 该机制本身有效（见下），但与 bug 1、2 混在同三份重复文件里，无法单独演进 |

> **两种"超时"的区分**（排查问题时先分清是哪种）：
> - **会话超时**：页面停留期间登录会话过期，后端 ajax 请求返回 `{"success":false,"timeout":true}`（HTTP 200），拦截器收到后**整页跳转**到超时登录页——不弹任何报错，这是正常且必须保留的机制。后端由 `ServletBuilder/ServletBuilderI/UOPIServletBuilder` 的 `checkUser` 在请求带 `ajax` 参数时返回该字段。
> - **请求超时**：axios 等待后端响应的截止时间——**旧代码从未写过**，本次在新入口补上。

设计目标：老代码一行不改、旧拦截器一行不改，新代码从第一天起就拥有正确的错误处理；两者可在同一页面共存。

## 二、改动清单

### 新增（1 个文件）

| 文件 | 说明 |
|---|---|
| `WebRoot/javascript/hqRequest.js` | 统一 AJAX 入口。IIFE 封装，暴露 `window.hqRequest` 与 `window.hqCatch`；**UTF-8 编码**（新文件统一用 UTF-8）；`node --check` 语法校验通过 |

文件内实现要点：

- `axios.create()` **独立实例**——不继承旧拦截器（`create` 只快照合并 `defaults`，不复制 interceptors），这是与旧体系隔离的关键；
- 自带 `Content-Type` + `Qs.stringify` 序列化 + **30s 默认请求超时**（不依赖 `axiosHeader.js` 的加载顺序）；
- 响应拦截：`res.data.timeout` → 跳超时页；错误分支 `Promise.reject`（修正问题 1）；
- 请求失败/业务失败统一 `Valert` 弹提示，`silent` 选项可关闭；`hqCatch` 的代码错误轻提示直用 `$message`。

### 未改动（明确零改动）

- 三份 `axiosHeader.js`：原样保留，存量代码继续带病运行，行为不变；
- 88 个存量 `axios({...})` 调用文件：一行不动；
- Java / JSP / `web.xml`：不涉及。

> 当前状态：**hqRequest.js 尚未被任何页面引入**。哪个模块开始写新接口，就在哪个模块的 `refFiles.js` 加一行引入（见下文五.1）。

## 三、与旧体系的隔离机制

| | 旧写法 `axios({...})` | 新写法 `hqRequest(...)` |
|---|---|---|
| 走的实例 | 全局 axios | `axios.create()` 独立实例 |
| 拦截器 | 三份 `axiosHeader.js`（含 bug） | hqRequest.js 内自带（已修正） |
| 错误进 `.catch` | ❌ 永远不进（`return err`） | ✅ 正常 reject |
| 请求超时 | 永不超时 | 默认 30s，可覆盖 |
| 会话超时跳转 | `/overtime.jsp` 或 `/WechatLogin` | 同（地址可配置，见五.5） |
| 业务失败提示 | 各文件手写 `Valert` | 统一 `Valert` |
| `config.loading` | 支持（有并发覆盖 bug） | 不支持（沿用业务自己的 `tableLoading`） |

两者共享的只有 `Valert`、`Qs` 等工具全局——本就该共享，不构成冲突。

## 四、新写法的优点（本次优化点）

| # | 优化点 | 旧写法痛点 | 新写法收益 |
|---|---|---|---|
| 1 | 错误真正进 `.catch` | 拦截器 `return err` 把 reject 变成 resolve，存量 `.catch` 全部失效 | 网络错误 / 500 正常 reject，调用方可按需兜底 |
| 2 | 错误提示统一且有信息量 | 88 个文件各自手写 `success` 判断与 `Valert`，风格不一、易漏写；网络错误只弹空提示或静默 | 收敛到封装一处：业务失败弹 `Valert(message)`、超时弹「请求超时，请重试」、网络异常弹专属文案并 `console.error` 原始错误 |
| 3 | 请求超时兜底 | 从未配置（axios 0.24.0 默认 `timeout: 0` = 永不超时），后端卡死则请求永久 pending、遮罩关不掉、用户反复点击堆积请求 | 默认 30s 自动失败并提示；文件上传等慢接口用 `opts.timeout` 放宽 |
| 4 | 会话超时能力不回退 | 依赖全局拦截器的 `timeout:true` → 超时页跳转 | 新实例保留同样逻辑，跳转地址可按端配置（`HQ_TIMEOUT_URL`） |
| 5 | 调用样板大幅减少 | 单次调用约 15 行（请求 + 成功判断 + 提示 + catch） | 约 4 行，调用方只写业务数据处理 |
| 6 | 零侵入、可渐进、可回滚 | — | 存量代码一行不改；按模块逐个接入；删除 refFiles 引入行即回滚 |
| 7 | 自包含，不依赖加载顺序 | 依赖 `axiosHeader.js` 先改好全局 `defaults` | 序列化、默认超时、拦截器全部自带，仅依赖 `axios` / `Qs` / `Valert` / `Vue+Element` |
| 8 | 支持静默请求 | 错误一律弹窗，轮询等场景无法抑制 | `opts.silent = true` 关闭提示，reject 照常 |
| 9 | 后续演进只改一处 | 加防重复提交、请求取消等要改 88 个文件或三份拦截器 | 只改 `hqRequest.js`；新代码立即受益，存量随迁移逐步受益 |

## 五、用法

### 1. 引入方式（各端 `refFiles.js`）

放在 `axiosHeader.js` **之后**（该模块旧代码仍需要它）：

```javascript
// 引入axios拦截器（旧，已有，不动）
document.write(`<script src="/javascript/axiosHeader.js" type="text/javascript" charset="GBK"></script>`);
// 引入hqRequest（新增行）
document.write(`<script src="/javascript/hqRequest.js" type="text/javascript" charset="UTF-8"></script>`);
```

依赖顺序（均已在现有 refFiles 中）：`axios.min.js → qs.min.js → hq_components.js（Valert）→ axiosHeader.js → hqRequest.js`。

- `charset="UTF-8"` **不能省**：`web.xml` 未给 `.js` 配 charset 的 mime-mapping，多数 JSP 页面是 GBK，浏览器解码外部脚本依赖 script 标签的 charset 属性（现代浏览器仍实现该"废弃"属性）。若页面上提示文字乱码，第一个排查点就是这行。
- 重复引入是幂等的（IIFE 重新执行、覆盖 `window.hqRequest`），无需防护。
- 混用模块两个都引；纯新模块也建议保留 axiosHeader（页面上任何残留的全局 `axios(...)` 调用都需要它）。

### 2. API 签名

```javascript
hqRequest(url, act, data, opts) → Promise
```

| 参数 | 类型 | 说明 |
|---|---|---|
| `url` | string | 接口地址，如 `'/ExpenseApplyUTravelV2'` |
| `act` | string \| null | 后端 act 参数；无 act 的接口传 `null`（`ajax:true` 标志仍会自动带上，会话超时判定依赖它） |
| `data` | object | 业务参数（会被合并进请求体） |
| `opts` | object，可选 | 见五.4 |

**resolve**：后端响应体（含 `success`/`objectMap`/`message` 等），即旧写法里 `response.data` 的内容——成功判断已由封装完成，调用方直接用数据。
**reject**：三种情况——业务失败（`success=false`，响应体）、请求超时/网络错误（Error）、会话超时（`{timeout:true}`，页面同时已跳转）。封装层 reject 的值带不可枚举 `__hqAlerted` 标记，供 `hqCatch` 识别"提示已弹过"（见六.2）。

### 3. 基本示例

旧写法（15 行样板，存量不动）：

```javascript
axios({
    method: 'post', url: '/ExpenseApplyUTravelV2',
    data: { ajax: true, act: 'hotel_loadFilter' },
}).then(response => {
    let res = response.data;
    if (res.success) {
        this.personOptions = res.objectMap.teamdtls.map(...);
    } else {
        Valert({ showClose: true, type: 'error', msg: res.message });
    }
}).catch(function (error) {
    Valert({ msg: error});
});
```

新写法（同一接口）：

```javascript
hqRequest('/ExpenseApplyUTravelV2', 'hotel_loadFilter')
    .then(res => {
        this.personOptions = res.objectMap.teamdtls.map(...);
    })
    .catch(hqCatch);   // 封装层已弹→只留痕；then 里代码错→人话轻提示+留痕
```

`ajax:true` 与 `act` 自动带上；`success` 判断、`Valert` 提示、`.catch` 样板全部收敛进封装。

**业务 catch 统一写法（新代码规约）**：一律 `.catch(hqCatch)`（`hqCatch` 由 hqRequest.js 提供，与 `hqRequest` 同引入）。它做两件事：`console.error` 留痕；对封装层**没弹过**的错误（业务 `then` 里抛的 `TypeError` 等）补一条人话轻提示——**测试和用户不开 DevTools 也能感知出错**，且不把技术原文怼给用户。

**提示组件规约**：

- **封装层错误**（业务失败/超时/网络）：hqRequest 内部用 `Valert`（模态框，强阻断）——保持不变
- **代码错误轻提示**（hqCatch）：不用 `Vwarning` 封装，直用 Element `$message`——全局函数里写 `Vue.prototype.$message`，组件内等价写法 `this.$message`
- **业务一般提示**（成功提示等）：组件内直接 `this.$message({ type: 'success', message: '...' })`

不要写空 `catch(() => {})`（TypeError 彻底静默），也不要写旧式 `Valert({msg: error})`（弹技术原文）。行为明细见六.3。

### 4. opts 参数

| 字段 | 默认 | 说明 |
|---|---|---|
| `timeout` | `30000` | 覆盖默认 30s。文件上传、大报表导出等慢接口显式传更大值，如 `hqRequest(url, act, data, { timeout: 120000 })` |
| `silent` | `false` | `true` 时不弹任何错误提示（静默轮询等场景），reject 照常 |
| 其余字段 | — | 透传 axios 配置（`headers` 等）；`silent` 会在发请求前剔除 |

### 5. 会话超时跳转地址

默认 `/overtime.jsp`（PC）。移动端在**引入 hqRequest.js 之前**设置：

```html
<script>window.HQ_TIMEOUT_URL = '/WechatLogin';</script>
<script src="/javascript/hqRequest.js" charset="UTF-8"></script>
```

### 6. 新旧混用规则

- 存量 `axios({...})` **一行不用改**，继续走旧拦截器；
- 新接口一律 `hqRequest(...)`；
- 同一模块两个都引（五.1）；
- 迁移期同一接口新旧并存时，出错表现会不同（旧：空提示/静默；新：具体原因）——这是预期差异，排查时先确认现场走的哪条路径（DevTools 看响应/报错即可区分）。

## 六、错误清单（新写法全链路）

从拦截器层到业务层的全部错误出口。**两类提示**：封装层 3 种固定文案用 `Valert`（`$alert` 模态框，需点确定，强阻断）；业务层 1 种轻提示用 Element `$message`（5s 自动消失，仅代码错误时由 `hqCatch` 补发）——`Vwarning` 封装不再用于新代码。

### 1. 拦截器层（0 个弹窗）

| 触发条件 | 动作 | 弹窗 |
|---|---|---|
| HTTP 200 且 `res.data.timeout`（会话过期） | 整页跳转超时页（`HQ_TIMEOUT_URL`）+ reject `{timeout:true}` | **无**（靠跳转，不打扰用户） |
| 其他任何请求错误 | 原样 `Promise.reject(err)` 透传封装层 | **无**（弹窗责任下放） |

### 2. 封装层（3 种弹窗）

| # | 弹出文案 | 触发条件 | `silent` 可抑制 | console 留痕 |
|---|---|---|---|---|
| 1 | 后端 `res.message`；无 message 时弹**「操作失败」** | HTTP 200 但 `success=false`；或响应体为空/非对象（`!res`） | ✅ | ❌ |
| 2 | **「请求超时，请重试」** | `err.code==='ECONNABORTED'` 且 message 含 `timeout`（默认 30s / `opts.timeout`） | ✅ | ✅ `console.error('[hqRequest]', url, err)` |
| 3 | **「网络异常或服务器错误，请稍后重试」** | 断网、404、5xx、CORS 被拒、请求取消等其余一切 | ✅ | ✅ 同上（**`silent` 时也留痕**） |

> `timeout:true` 的响应在拦截器层已被接走跳转，**不会**落到第 1 类弹「操作失败」——这是保留拦截器逻辑的意义。
> 封装层 reject 的值统一带**不可枚举**的 `__hqAlerted` 标记（`JSON.stringify` 不会带出，业务数据零污染），供 `hqCatch` 识别"已弹过"，见六.3。

### 3. 业务层（`hqCatch` 统一处理）

| 场景 | 封装层已弹？ | `hqCatch` 行为 |
|---|---|---|
| 调用方 `then` 里数据结构不符（如 `TypeError: (resp.objectMap.payDtls \|\| []).map is not a function`） | ❌ | `console.error` 留痕 + `$message` 轻提示**「页面处理出错，请刷新页面重试」**（5s 自动消失，**非**技术原文） |
| 业务失败 / 请求错误的 reject（值带 `__hqAlerted`） | ✅ 已弹 | 只 `console.error`，**不重复弹** |
| 会话超时 reject `{timeout:true}` | 不需要（页面跳转中） | 只 `console.error`，不弹 |

**业务 catch 统一写法**（新代码规约，与五.3 示例一致）：

```javascript
hqRequest(url, act, data)
    .then(res => { /* 只写业务数据处理 */ })
    .catch(hqCatch);   // hqCatch 由 hqRequest.js 提供：留痕 + 按需补人话轻提示
```

> **为什么不能只靠 console**：测试人员和最终用户通常不开 DevTools，纯 `console.error` 意味着「点了没反应、无任何提示」——功能失败却毫无感知，这本身就是 UI bug。旧代码的错不在"弹了"，而在"弹的是 TypeError 原文"；空 `catch(() => {})` 是另一个极端（彻底静默）。`hqCatch` 取中：**用户/测试看到人话轻提示，开发者在 DevTools 看技术细节**。
> **防重复弹**：封装层已弹过的错误带 `__hqAlerted` 标记、会话超时带 `timeout` 字段，`hqCatch` 见任一即只留痕——避免 `Valert` 模态框之后又跟一条 `$message` 的双提示。

### 4. 与旧写法对照

| 场景 | 旧写法实际表现 | 新写法表现 |
|---|---|---|
| 业务失败（`success=false`） | 各文件手写 `Valert(message)` | 统一 `Valert` 弹 `message`（无 message 时弹"操作失败"） |
| 请求超时（>30s） | 永不触发（未配置） | 弹"请求超时，请重试" |
| 网络错误 / 500 | 弹空提示或静默（bug 1） | 弹"网络异常或服务器错误，请稍后重试"，原始错误 `console.error('[hqRequest]', url, err)` |
| 业务层 TypeError | `Valert({msg: error})` 弹技术原文（全项目 3162 处这种写法） | `hqCatch`：console 留痕 + `$message` 人话轻提示「页面处理出错，请刷新页面重试」（不弹技术原文） |
| 会话过期（ajax） | 整页跳超时页 | 同左（机制保留） |

## 七、注意事项

1. **不支持 `config.loading`**：新实例未注册 loading 遮罩，传了不生效；新代码继续用业务自己的 `tableLoading`（现状多数业务本来就是手动设的）。若将来确需遮罩，在 hqRequest 内实现引用计数版，不要复活旧逻辑。
2. **慢接口记得覆盖 timeout**：默认 30s 对文件类/大查询接口可能不够，用 `opts.timeout` 放宽。
3. **提示组件分工**：封装层错误 hqRequest 内部用 `Valert`（来自 `hq_components.js`，移动端 `mov_hq_components.js`，模态框——保持不变）；`hqCatch` 轻提示与业务一般提示用 Element `$message`（`Vwarning` 封装不再用于新代码）。`Valert` 实际渲染为 `$alert`，不支持 `type`/`showClose` 属性（存量代码传了也会被忽略，属历史遗留）。
4. **编码**：hqRequest.js 为 UTF-8；同目录旧的 `axiosHeader.js` 等仍是 GBK——按"逐文件验证编码"的规则处理，不要互相转换。
