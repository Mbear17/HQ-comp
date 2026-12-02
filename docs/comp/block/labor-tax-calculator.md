# 劳酬税金计算器

::: tip 组件说明
纯前端悬浮计算器，用于劳酬发放场景下估算增值税、附加税与预扣个税。可独立使用，也可通过 `calculate` 属性接入业务侧计算口径。当前应用于 `expense_apply_car.html` / `expense_apply_ins_car.html`（劳酬发放，apptype 50）。
:::

## 功能特性

- 悬浮按钮唤起可拖拽面板（原生 Pointer Events，无第三方拖拽依赖），隐藏时保留输入与计算结果，仅「重置」清空
- 正算：输入应发金额 → 输出增值税、城建税、教育费附加、地方教育附加、个人收入金额、预扣个税、预计实发
- 倒算：输入实发/不含税口径金额 → 反推所需应发总额（分政策区间二分 + 整数分扫描，保证分项取整后可复现）
- 「不含增值税及附加」「不含预扣个税」两个勾选项定义**输入金额口径**（不代表免税），两者存在联动约束
- 计算结果区可展开查看增值税及附加分项明细
- 配色在挂载时从页面现有组件与 CSS 类读取（`getComputedStyle`），不写死颜色，自动跟随四主题
- 异步结果用 `requestId` 防串：切换口径或重置后，过期响应直接丢弃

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

<!-- 实际页面写法（expense_apply_car.html / car50 模块） -->
<labor-tax-calculator v-if="showLaborTaxCalculator" :left="'calc(100% + 24px)'" :top="0"></labor-tax-calculator>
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

## 注意事项

- 金额校验：大于 0、最多两位小数、最大 `999999999.99`，否则面板内报错不发请求
- 分项税额按整数分取整，倒算时若存在取整差（> 0），会以 `$message` 提示输入口径对应金额
- 倒算依赖各政策区间连续定位 + 邻域整数扫描，超出支持范围时报错「所需应发金额超出支持范围」
- 页面若未引入 Element UI 或主题类缺失，按钮/面板样式会退化——该组件依赖 `refFiles.js` 已加载的运行环境
