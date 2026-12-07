# 系统主题

HQWeb 全站颜色由 **四套主题** 统一驱动：结构样式只写一份，色值全部来自 CSS 变量；换学校 / 调颜色只改配置，不改页面。

> 详细改动背景与生产上线文件清单见：[全系统四主题颜色重构](/changes/四主题颜色系统重构)

## 一、四套主题一览

### CUP（石油）

| 色块 | CSS 变量 | 语义 | 色值 |
|---|---|---|---|
| <i class="swatch sw-cup-primary"></i> | `--hq-primary` | 主题色 | `#EF3531` |
| <i class="swatch sw-cup-bg"></i> | `--hq-primary-bg` | 浅背景 | `#FEF5F4` |
| <i class="swatch sw-cup-hover"></i> | `--hq-primary-hover` | hover | `#F25D5A` |
| <i class="swatch sw-cup-dark"></i> | `--hq-primary-dark` | 深按压 / 过渡 | `#BF2A27` |
| <i class="swatch sw-cup-selected"></i> | `--hq-primary-selected` | 选中行 | `#FABCBA` |
| <i class="swatch sw-cup-fade"></i> | `--hq-primary-fade` | 极浅底 | `#FEF5F4` |
| <i class="swatch sw-cup-border"></i> | `--hq-primary-border` | 强边框 | `#F5B5B4` |
| <i class="swatch sw-cup-border-l"></i> | `--hq-primary-border-light` | 浅边框 | `#FAD5D4` |
| <i class="swatch sw-cup-tint"></i> | `--hq-primary-tint` | 着色底 | `#FDF0EF` |

### USTB（北科大）

| 色块 | CSS 变量 | 语义 | 色值 |
|---|---|---|---|
| <i class="swatch sw-ustb-primary"></i> | `--hq-primary` | 主题色 | `#005B94` |
| <i class="swatch sw-ustb-bg"></i> | `--hq-primary-bg` | 浅背景 | `#EAEFF5` |
| <i class="swatch sw-ustb-hover"></i> | `--hq-primary-hover` | hover | `#336EAD` |
| <i class="swatch sw-ustb-dark"></i> | `--hq-primary-dark` | 深按压 / 过渡 | `#004976` |
| <i class="swatch sw-ustb-selected"></i> | `--hq-primary-selected` | 选中行 | `#A4C3D8` |
| <i class="swatch sw-ustb-fade"></i> | `--hq-primary-fade` | 极浅底 | `#EAEFF5` |
| <i class="swatch sw-ustb-border"></i> | `--hq-primary-border` | 强边框 | `#B7C9DB` |
| <i class="swatch sw-ustb-border-l"></i> | `--hq-primary-border-light` | 浅边框 | `#D0DEEA` |
| <i class="swatch sw-ustb-tint"></i> | `--hq-primary-tint` | 着色底 | `#F0F4F8` |

### HEUET（经贸，及老版报账、小客户）

| 色块 | CSS 变量 | 语义 | 色值 |
|---|---|---|---|
| <i class="swatch sw-heuet-primary"></i> | `--hq-primary` | 主题色 | `#30669F` |
| <i class="swatch sw-heuet-bg"></i> | `--hq-primary-bg` | 浅背景 | `#EBF0F6` |
| <i class="swatch sw-heuet-hover"></i> | `--hq-primary-hover` | hover | `#5985B2` |
| <i class="swatch sw-heuet-dark"></i> | `--hq-primary-dark` | 深按压 / 过渡 | `#26527F` |
| <i class="swatch sw-heuet-selected"></i> | `--hq-primary-selected` | 选中行 | `#B3C7DD` |
| <i class="swatch sw-heuet-fade"></i> | `--hq-primary-fade` | 极浅底 | `#EBF0F6` |
| <i class="swatch sw-heuet-border"></i> | `--hq-primary-border` | 强边框 | `#C3D0E0` |
| <i class="swatch sw-heuet-border-l"></i> | `--hq-primary-border-light` | 浅边框 | `#D6DEE9` |
| <i class="swatch sw-heuet-tint"></i> | `--hq-primary-tint` | 着色底 | `#F2F5F9` |

### CQJTU（重庆交通）

| 色块 | CSS 变量 | 语义 | 色值 |
|---|---|---|---|
| <i class="swatch sw-cqjtu-primary"></i> | `--hq-primary` | 主题色 | `#94070A` |
| <i class="swatch sw-cqjtu-bg"></i> | `--hq-primary-bg` | 浅背景 | `#F5E7E7` |
| <i class="swatch sw-cqjtu-hover"></i> | `--hq-primary-hover` | hover | `#A9393B` |
| <i class="swatch sw-cqjtu-dark"></i> | `--hq-primary-dark` | 深按压 / 过渡 | `#760608` |
| <i class="swatch sw-cqjtu-selected"></i> | `--hq-primary-selected` | 选中行 | `#D8A4A5` |
| <i class="swatch sw-cqjtu-fade"></i> | `--hq-primary-fade` | 极浅底 | `#F5E7E7` |
| <i class="swatch sw-cqjtu-border"></i> | `--hq-primary-border` | 强边框 | `#D9AFB0` |
| <i class="swatch sw-cqjtu-border-l"></i> | `--hq-primary-border-light` | 浅边框 | `#E9CFD0` |
| <i class="swatch sw-cqjtu-tint"></i> | `--hq-primary-tint` | 着色底 | `#F8F0F0` |

### 四主题核心色并排速览

| 主题 | 主题色 | 浅背景 | hover | 深按压 | 选中行 |
|---|---|---|---|---|---|
| CUP | <i class="swatch sw-cup-primary"></i>`#EF3531` | <i class="swatch sw-cup-bg"></i>`#FEF5F4` | <i class="swatch sw-cup-hover"></i>`#F25D5A` | <i class="swatch sw-cup-dark"></i>`#BF2A27` | <i class="swatch sw-cup-selected"></i>`#FABCBA` |
| USTB | <i class="swatch sw-ustb-primary"></i>`#005B94` | <i class="swatch sw-ustb-bg"></i>`#EAEFF5` | <i class="swatch sw-ustb-hover"></i>`#336EAD` | <i class="swatch sw-ustb-dark"></i>`#004976` | <i class="swatch sw-ustb-selected"></i>`#A4C3D8` |
| HEUET | <i class="swatch sw-heuet-primary"></i>`#30669F` | <i class="swatch sw-heuet-bg"></i>`#EBF0F6` | <i class="swatch sw-heuet-hover"></i>`#5985B2` | <i class="swatch sw-heuet-dark"></i>`#26527F` | <i class="swatch sw-heuet-selected"></i>`#B3C7DD` |
| CQJTU | <i class="swatch sw-cqjtu-primary"></i>`#94070A` | <i class="swatch sw-cqjtu-bg"></i>`#F5E7E7` | <i class="swatch sw-cqjtu-hover"></i>`#A9393B` | <i class="swatch sw-cqjtu-dark"></i>`#760608` | <i class="swatch sw-cqjtu-selected"></i>`#D8A4A5` |

### 全局色（不随主题变化，四套共用）

对应 `tokens.css` 的 `:root` 块：

| 色块 | CSS 变量 | 语义 | 色值 |
|---|---|---|---|
| <i class="swatch sw-success"></i> | `--hq-success` | 成功 | `#7cba59` |
| <i class="swatch sw-warning"></i> | `--hq-warning` | 警告 | `#e6af58` |
| <i class="swatch sw-warning-tint"></i> | `--hq-warning-tint` | 警告浅底（如 warning 提示条底色） | `#FEF2D9` |
| <i class="swatch sw-danger"></i> | `--hq-danger` | 危险（恒红） | `#EF3531` |
| <i class="swatch sw-danger-tint"></i> | `--hq-danger-tint` | 危险浅底（恒红浅色，如 danger 提示条底色） | `#FEF0F0` |
| <i class="swatch sw-info"></i> | `--hq-info` | 信息 | `#757575` |
| <i class="swatch sw-secondary"></i> | `--hq-secondary` | 辅助蓝 | `#4a78ab` |
| <i class="swatch sw-highlight"></i> | `--hq-highlight` | 搜索高亮底色 | `#F8FD70` |
| <i class="swatch sw-text-primary"></i> | `--hq-text-primary` | 主文字 | `#333333` |
| <i class="swatch sw-text-regular"></i> | `--hq-text-regular` | 常规文字 | `#666666` |
| <i class="swatch sw-text-sec"></i> | `--hq-text-secondary` | 次要文字 | `#999999` |
| <i class="swatch sw-border-base"></i> | `--hq-border-base` | 基础边框 | `#dcdfe6` |
| <i class="swatch sw-border-light"></i> | `--hq-border-light` | 浅边框 | `#e4e7ed` |
| <i class="swatch sw-border-lighter"></i> | `--hq-border-lighter` | 更浅边框 | `#ebeef5` |
| <i class="swatch sw-bg-page"></i> | `--hq-bg-page` | 页面底色 | `#efeded` |
| <i class="swatch sw-bg-white"></i> | `--hq-bg-white` | 白底 | `#ffffff` |

> 以上色值与 `WebRoot/css/theme/tokens.css` 一一对应；改主题色只改 tokens.css（及本页 `<style>` 中对应 swatch，供文档预览同步）。

### 主题图标（四套 SVG，2026-11-25）

每个主题有**各自独立**的图标目录，SVG 填充色按该主题色板生成（不是红/蓝两套共用）：

| 主题 | 图标目录后缀 | 主色（示例 `icon_check`） |
|---|---|---|
| CUP | `theme_cup/` | `#EF3531` |
| CQJTU | `theme_cqjtu/` | `#94070A` |
| HEUET | `theme_heuet/` | `#30669F` 族 |
| USTB | `theme_ustb/` | `#005B94` 族 |

**目录位置**（四套同构）：

```
WebRoot/images/icon/theme_{cup,cqjtu,heuet,ustb}/
WebRoot/images1/icon/theme_{cup,cqjtu,heuet,ustb}/
WebRoot/images/mov_icon/theme_{cup,cqjtu,heuet,ustb}/
WebRoot/img/saap/theme_{cup,cqjtu,heuet,ustb}/
```

**CSS 写法**（禁止拼 `url()` 路径，禁止写死 `theme_red`/`theme_blue`）：

```css
/* 文件头：四组变量 */
:root,
[data-theme="CUP"] {
  --hq-icon-matter: url("/images/icon/theme_cup/matter.svg");
}
[data-theme="CQJTU"] {
  --hq-icon-matter: url("/images/icon/theme_cqjtu/matter.svg");
}
[data-theme="HEUET"] {
  --hq-icon-matter: url("/images/icon/theme_heuet/matter.svg");
}
[data-theme="USTB"] {
  --hq-icon-matter: url("/images/icon/theme_ustb/matter.svg");
}

/* 使用处 */
.item_card .icon1 { background-image: var(--hq-icon-matter); }
```

- 旧目录 `theme_red/`、`theme_blue/` 仅作历史源保留，**新代码不要引用**。
- 旧 `theme_red`/`theme_blue` CSS 引用已全部改为上述四组变量。

## 二、体系是怎么工作的

```
theme-config.js  ──设置──►  window.HQ_THEME（四色之一）
                            window.HQ_UNIT（单位代码 → favicon）
                              │
theme.js  ──读取并写入──►  <html data-theme="...">  +  按 HQ_UNIT 探测 favicon
                              │
tokens.css  ──按 data-theme 提供色值──►  --hq-primary: #005B94 …
                              │
各结构 css（只有一份）  ──引用──►  color: var(--hq-primary)
```

| 文件 | 路径（HQWeb） | 职责 |
|---|---|---|
| 色板 | `WebRoot/css/theme/tokens.css` | **唯一写色值的地方**：`:root` 默认 CUP，`[data-theme=…]` 覆盖 USTB / HEUET / CQJTU |
| 部署开关 | `WebRoot/javascript/theme-config.js` | 一所学校一份：`HQ_THEME`（颜色四选一）+ `HQ_UNIT`（单位代码，决定 favicon） |
| 加载器 | `WebRoot/javascript/theme.js` | 颜色 → `<html data-theme>`；favicon → 按 `HQ_UNIT` 找 `/images/{UNIT}/logo*.png`（与主题解耦） |
| 结构样式 | `inv_apply_new.css`、`element/hq_elui_lib.css`、`common_themed.css` 等 | 只含布局/组件规则，颜色一律 `var(--hq-*)` |

> **颜色与图标两轴独立**：主题只有四套；单位（favicon）可以很多个。`HQ_THEME` 留空时按 `HQ_UNIT` 自动推导（CUP/USTB/CQJTU/HEUET 家族，其余小客户 → HEUET）。

所有 `refFiles*.js` / `commonBeta.js` 入口都会依次加载：`theme-config.js` → `theme.js` → `tokens.css`。

## 三、怎么改（调色 / 换校）

### 3.1 整校部署（颜色 + favicon）

打开 **`WebRoot/javascript/theme-config.js`**，改两行：

```js
window.HQ_THEME = 'HEUET';   // 颜色四选一：CUP | USTB | HEUET | CQJTU（可留空按单位推导）
window.HQ_UNIT  = 'JLUFE';   // 单位代码 → favicon，与 SystemConfig 的 UnitCode 一致
```

- **颜色**只认四套；**favicon 按 `HQ_UNIT`** 找 `/images/{UNIT}/logo*.png`（可多于四个单位）。
- 个别文件名不规范的单位（如 CUP 用 `logo1.png`、JLASTU 用 `sys1.png`）在 `theme.js` 的 `FAVICON_OVERRIDE` 表登记。
- 保存后强刷（Ctrl+F5）。favicon 允许比首屏略晚（异步探测），颜色主题同步生效。

### 3.2 微调某个主题的色值

编辑 **`WebRoot/css/theme/tokens.css`**，找到对应块只改值，例如 USTB：

```css
[data-theme="USTB"] {
  --hq-primary: #005B94;           /* 主题色 */
  --hq-primary-bg: #EAEFF5;        /* 浅背景 */
  --hq-primary-hover: #336EAD;     /* hover */
  --hq-primary-dark: #004976;      /* 深按压 */
  --hq-primary-selected: #A4C3D8;  /* 选中行 */
  --hq-primary-fade: #EAEFF5;
  --hq-primary-border: #B7C9DB;
  --hq-primary-border-light: #D0DEEA;
  --hq-primary-tint: #F0F4F8;
}
```

**只改 tokens.css，不要去改各页面/组件里的 css。** 若希望本页色块同步显示新色，改本文件顶部 `<style>` 里对应的 `.sw-*` 类。

### 3.3 页面里写新样式

```css
/* ✅ 正确 */
.my-title { color: var(--hq-primary); }
.my-row-active { background: var(--hq-primary-selected); }

/* ❌ 错误：写死色值，换主题不会变 */
.my-title { color: #EF3531; }
```

内联 `style=""` 写主题色同样禁止（组件 `.js` 模板字符串里无外部 CSS 可挂时例外）。

## 四、怎么加一套新主题

以新增 `NEWUNI` 为例：

**第 1 步：** 在 `WebRoot/css/theme/tokens.css` 末尾追加一块（字段与现有一致）：

```css
[data-theme="NEWUNI"] {
  --hq-primary: #123456;
  --hq-primary-bg: #EBF0F6;
  --hq-primary-hover: #345678;
  --hq-primary-dark: #012345;
  --hq-primary-selected: #A0B0C0;
  --hq-primary-fade: #EBF0F6;
  --hq-primary-border: #AABBCC;
  --hq-primary-border-light: #CCDDEE;
  --hq-primary-tint: #F2F5F9;
}
```

**第 2 步：** 在 `WebRoot/javascript/theme.js` 的两处映射里登记（否则会回落到 CUP）：

```js
var map = { CUP: 1, USTB: 1, HEUET: 1, CQJTU: 1, NEWUNI: 1 };  // 主题名白名单
var icons = {
  CUP: '/images/CUP/logo1.png',
  /* …已有… */
  NEWUNI: '/images/NEWUNI/logo.png'   // favicon，可选
};
```

**第 3 步：** 该校部署的 `theme-config.js` 写 `window.HQ_THEME = 'NEWUNI';`

**第 4 步：** 图标目录：在 `images/icon/`、`images1/icon/`、`images/mov_icon/`、`img/saap/` 下各建 `theme_newuni/`（从 `theme_cup` 或 `theme_ustb` 拷贝后按新主色改 SVG 填充）；并在用到图标的 CSS 里补 `[data-theme="NEWUNI"] { --hq-icon-xxx: url(".../theme_newuni/..."); }`。

**第 5 步：** 刷新验证：主按钮、选中行、tab、链接、滚动条等是否都变成新色。

## 五、注意事项

1. **禁止 LESS / 构建链**：`hq_elui_*_var.less` 已冻结，不再编译；调色只动 `tokens.css`。
2. **颜色只进 tokens**：结构 css（含 Element 单源 lib）里不允许再出现裸主题色 hex。
3. **danger 恒红**：错误/删除用 `var(--hq-danger)`，不要写成 `var(--hq-primary)`，否则蓝主题下危险按钮会变蓝。
4. **JSP 不要改**：老 JSP 硬编码的 `*_red.css` / `*_blue.css` 路径已改成 `@import` 门面，继续可用；缺路径补门面，不改 JSP。
5. **蓝版旧色已归一**：原 `common_blue` 的 `#0061ae` 已并入 HEUET `#30669F`，原蓝色客户上线后主色略有变化，属预期。
6. **缓存**：只改了 `tokens.css` / `theme-config.js` 而页面没变时，强刷（Ctrl+F5）；必要时给引用补 `?v=` 版本号。
7. **编码**：`commonBeta.js` 是 **GBK**；`tokens.css`、`theme.js`、`theme-config.js` 及结构 css 是 **UTF-8**，勿互相转码。
8. **浏览器**：基于 CSS 变量，需现代浏览器（Chrome/Edge）；**不支持 IE11**。
9. **上线前**：确认 `theme-config.js` 已改成目标学校主题；上线后抽查报账页、`flow_audit`、首页、移动端页面。
10. **绿色禁用**：主题相关图标/强调色不要用 `#67C23A`，一律跟主题色。



<style>
.swatch {
  display: inline-block;
  width: 1.15em;
  height: 1.15em;
  border-radius: 3px;
  vertical-align: -0.15em;
  margin-right: 6px;
  border: 1px solid rgba(0, 0, 0, 0.12);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.15);
}
.sw-success { background: #7cba59; }
.sw-warning { background: #e6af58; }
.sw-warning-tint { background: #FEF2D9; }
.sw-danger { background: #EF3531; }
.sw-danger-tint { background: #FEF0F0; }
.sw-info { background: #757575; }
.sw-secondary { background: #4a78ab; }
.sw-highlight { background: #F8FD70; }
.sw-text-primary { background: #333333; }
.sw-text-regular { background: #666666; }
.sw-text-sec { background: #999999; }
.sw-border-base { background: #dcdfe6; }
.sw-border-light { background: #e4e7ed; }
.sw-border-lighter { background: #ebeef5; }
.sw-bg-page { background: #efeded; }
.sw-bg-white { background: #ffffff; }
.sw-cup-primary { background: #EF3531; }
.sw-cup-bg { background: #FEF5F4; }
.sw-cup-hover { background: #F25D5A; }
.sw-cup-dark { background: #BF2A27; }
.sw-cup-selected { background: #FABCBA; }
.sw-cup-fade { background: #FEF5F4; }
.sw-cup-border { background: #F5B5B4; }
.sw-cup-border-l { background: #FAD5D4; }
.sw-cup-tint { background: #FDF0EF; }
.sw-ustb-primary { background: #005B94; }
.sw-ustb-bg { background: #EAEFF5; }
.sw-ustb-hover { background: #336EAD; }
.sw-ustb-dark { background: #004976; }
.sw-ustb-selected { background: #A4C3D8; }
.sw-ustb-fade { background: #EAEFF5; }
.sw-ustb-border { background: #B7C9DB; }
.sw-ustb-border-l { background: #D0DEEA; }
.sw-ustb-tint { background: #F0F4F8; }
.sw-heuet-primary { background: #30669F; }
.sw-heuet-bg { background: #EBF0F6; }
.sw-heuet-hover { background: #5985B2; }
.sw-heuet-dark { background: #26527F; }
.sw-heuet-selected { background: #B3C7DD; }
.sw-heuet-fade { background: #EBF0F6; }
.sw-heuet-border { background: #C3D0E0; }
.sw-heuet-border-l { background: #D6DEE9; }
.sw-heuet-tint { background: #F2F5F9; }
.sw-cqjtu-primary { background: #94070A; }
.sw-cqjtu-bg { background: #F5E7E7; }
.sw-cqjtu-hover { background: #A9393B; }
.sw-cqjtu-dark { background: #760608; }
.sw-cqjtu-selected { background: #D8A4A5; }
.sw-cqjtu-fade { background: #F5E7E7; }
.sw-cqjtu-border { background: #D9AFB0; }
.sw-cqjtu-border-l { background: #E9CFD0; }
.sw-cqjtu-tint { background: #F8F0F0; }
</style>