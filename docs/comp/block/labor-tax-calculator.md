# 劳酬税金计算器

::: tip 组件说明
纯前端悬浮计算器，用于劳酬发放场景下估算增值税、附加税与预扣个税。可独立使用，也可通过 `calculate` 属性接入业务侧计算口径。

接入点是 `expense_apply_car.html` / `expense_apply_ins_car.html`（劳酬发放，apptype 50）里的 `multi_expense_apply_car50.js` 模块，由 `loadCar50LaborTaxCalculator()` 按需异步加载（脚本带 `?v=` 防缓存，15s 超时，多实例共用同一 Promise）。
:::

::: warning 当前状态
car50 模块中的开关 `showLaborTaxCalculator` **恒为 `false`（组件已下线）**：`data()` 初值为 false 且 `carInit()` 里再次强制置为 false，因此页面上 `<labor-tax-calculator>` 不会渲染。组件本体与计算逻辑完好，重新上线只需把该开关置 `true`。
:::

## 图示

::: tip 待补充截图
本组件的界面截图待补充，补充后删除本提示。
:::

## 功能特性

- 悬浮按钮（文案「劳酬税金计算器 / 点击悬浮展示」）唤起可拖拽面板（原生 Pointer Events，无第三方拖拽依赖），隐藏时保留输入与计算结果，仅「重置」清空
- 正算：输入应发金额 → 输出增值税、城建税、教育费附加、地方教育附加、个人收入金额、预扣个税、预计实发
- 倒算：输入实发/不含税口径金额 → 反推所需应发总额（分政策区间二分 + 整数分扫描，保证分项取整后可复现）
- 「不含增值税及附加」「不含预扣个税」两个勾选项定义**输入金额口径**（不代表免税），两者存在联动约束，标签随口径切换
- 计算结果区可展开查看增值税及附加分项明细，页脚固定文案「以上税额均为本次发放预估数，最终金额以申报为准。」
- 计算失败/金额非法时在面板内红字提示，不发请求
- 配色在挂载时从页面现有组件与 CSS 类读取（`getComputedStyle`），不写死颜色，自动跟随四主题
- 异步结果用 `requestId` 防串：切换口径、重置或再次计算后，过期响应直接丢弃
- 面板位置随窗口 `resize` 重新收敛到视口内

## 计算规则（地方口径，2026-11-02 确认）

按金额区间（含税应发 gross，单位：元）三档：

| 区间 | 增值税 | 城建税 | 教育费附加 | 地方教育附加 |
| --- | --- | --- | --- | --- |
| < 1,010 | 0 | 0 | 0 | 0 |
| 1,010 ~ 101,000 | gross/101（约 1%） | 增值税 × 3.5% | 0 | 0 |
| > 101,000 | gross/101（约 1%） | 增值税 × 3.5% | 增值税 × 1.5% | 增值税 × 1% |

- 附加税以**增值税额**为基数，不以 gross 为基数
- 个人收入金额 = gross − 增值税 − 全部附加；个税在此基础上减 800 元（收入 ≤ 4,000）或按 80% 计入应纳税所得额，再按 20%/30%/40% 三档预扣
- 内置计算标记为 `policy: 'local-2026-education-relief'`
- 该口径**不适用于**工资薪金、非居民、学生实习等其他所得类型

## 使用示例

脚本加载时会自行完成注册：存在全局 `Vue` 时执行 `Vue.component('labor-tax-calculator', component)`，同时挂出 `window.LaborTaxCalculator`，因此页面**不需要**再写 `components: { ... }`。

```html
<script type="text/javascript" charset="UTF-8">
    document.write('<script src="/saap/component/labor-tax-calculator.js?v=' + Date.now() +'" type="text/javascript" charset="UTF-8"><\/script>');
</script>

<!-- 嵌入标题容器：容器需 position:relative，left/top/right/bottom 单位为 px -->
<app-area-title style="position:relative">
    发放明细
    <labor-tax-calculator :left="380" :top="-8"></labor-tax-calculator>
</app-area-title>

<!-- 接入业务侧计算（返回对象或 Promise 均可） -->
<labor-tax-calculator :calculate="calculateLaborTax" @calculated="onCalculated"></labor-tax-calculator>

<!-- 实际页面写法（multi_expense_apply_car50.js，当前开关恒为 false，组件已下线） -->
<labor-tax-calculator v-if="showLaborTaxCalculator" :left="'calc(100% + 24px)'" :top="0"></labor-tax-calculator>
```

car50 模块采用**异步组件**注册（不依赖 HTML 里 `document.write`），加载失败时该位置渲染「税金计算器加载失败，请刷新重试」：

```js
components: {
    'labor-tax-calculator': function () {
        return {
            component: loadCar50LaborTaxCalculator(),   // 返回 Promise<Component>
            error: { render: h => h('span', { class: 'txt_danger f12' }, '税金计算器加载失败，请刷新重试') }
        };
    }
}
```

## API

### 属性

| 属性名 | 说明 | 类型 | 默认值 |
| :----- | :--- | :--- | :----- |
| calculate | 自定义计算函数，入参 `{ amount, excludeVat, excludeIncomeTax }`，返回结果对象或 Promise；不传时优先走 `calculate` 事件，仍无监听则用内置计算 | `Function` | - |
| buttonBackground | 触发按钮背景色覆盖，为空时取页面 `theme.light` | `String` | '' |
| left / top / right / bottom | 触发按钮相对容器的锚点坐标（数字按 px 处理） | `Number \| String` | null（left/top 缺省为 0） |

### 事件

| 事件名 | 说明 | 回调参数 |
| :----- | :--- | :------- |
| calculate | 无 `calculate` 属性时的计算请求，需调用方 resolve/reject | `(input, resolve, reject)` |
| calculated | 计算成功后触发 | `(result)` |

### 计算结果结构

`calculate` / `calculated` 共用的 result 字段（单位：元）：

| 字段 | 说明 |
| :--- | :--- |
| gross | 应发总额（含税） |
| vat / urbanTax / educationTax / localEducationTax | 增值税、城建税、教育费附加、地方教育附加 |
| income | 个人收入金额（扣除增值税及附加后） |
| incomeTax | 预扣个税税额 |
| net | 预计实发金额 |
| quoteAmount | （倒算时）输入口径对应的实际应发金额 |
| roundingDifference | （倒算时）分项取整造成的差额 |
| policy | 计算口径标记，内置计算为 `local-2026-education-relief` |

### 全局导出

| 全局名 | 说明 |
| :----- | :--- |
| `LaborTaxCalculator` | 组件对象 |
| `LaborTaxMath.calculate(input)` | 与内置计算同源的纯函数，可在控制台或业务代码直接调用 |
| `Vue.component('labor-tax-calculator', ...)` | 脚本加载时若存在全局 `Vue`，自动完成全局注册（无需页面再声明） |

## 注意事项

- 金额校验（提交前）：正则 `^\d+(\.\d{1,2})?$` 且 `> 0`、`≤ 999999999.99`，否则面板内报错「请输入大于0的金额，最多两位小数，最大999999999.99元」，不发请求
- 内置纯函数另有入参校验，失败抛「请输入有效金额，最多两位小数」
- 结果对象必须含 `gross/vat/urbanTax/educationTax/localEducationTax/income/incomeTax/net` 且均为有限数字，否则报「计算结果缺少有效金额字段」
- 分项税额按整数分取整，倒算时若存在取整差（> 0），会以 `$message` 提示输入口径对应金额
- 倒算依赖各政策区间连续定位 + 邻域整数扫描，超出支持范围时报错「所需应发金额超出支持范围」
- 页面若未引入 Element UI 或主题类缺失，按钮/面板样式会退化——该组件依赖 `refFiles.js` 已加载的运行环境
- 面板用 `position: fixed` 覆盖（`z-index: 3000`），会浮在弹窗之上；拖动只在面板标题栏上进行
