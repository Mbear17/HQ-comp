# apply_blocked.html 接入 pdf.js 全屏预览 — 改动说明

> 记录时间：2026-11-06
> 涉及模块：`WebRoot/saap/apply_blocked.html`（批量收单审核 - 业务单审批资料预览）

## 一、需求背景

给 `apply_blocked.html` 里的 PDF 预览 iframe 加**全屏按钮**，用 pdf.js 实现，替代浏览器原生 PDF 预览（原生预览的全屏能力不可控）。本期只改这一个页面的 iframe，其他页面不动。

## 二、改动清单

### 1. 新增 pdf.js 官方发行包

| 项 | 说明 |
|---|---|
| 版本 | **pdf.js v6.5.438**（legacy dist，Mozilla 官方 GitHub Release） |
| 位置 | `WebRoot/js/pdfjs/` |
| 结构 | `build/`（pdf.js、pdf.worker.js、pdf.renderer.js、pdf.sandbox.js）、`web/`（viewer.html、viewer.js、viewer.css、images/、locale/、cmaps/、standard_fonts/、wasm/） |
| 引入方式 | 本地静态文件，内网可用，不依赖 CDN |

### 2. `WebRoot/saap/apply_blocked.html`（核心业务改动）

**iframe 改为 pdf.js viewer**（原 528 行附近）：

```html
<iframe v-if="pdfPreviewUrl" :src="pdfViewerUrl"
        width="100%" height="100%"
        allow="fullscreen" allowfullscreen webkitallowfullscreen>
  该文件暂不支持预览
</iframe>
```

- `src` 由 `pdfViewerUrl` 计算属性驱动，指向 pdf.js viewer
- `file` 参数 = `pdfPreviewUrl`（真实业务单 PDF 地址）
- `allow="fullscreen"` 等属性保证 iframe 内可进浏览器全屏
- `v-if="pdfPreviewUrl"`：后端未返回时不渲染，避免误触发 viewer 自带示例 PDF

**computed 新增 `pdfViewerUrl`**（原 3357 行附近）：

```js
pdfViewerUrl: function(){
  return '/js/pdfjs/web/viewer.html?file=' + encodeURIComponent(this.pdfPreviewUrl);
},
```

数据来源为页面原有逻辑：`loadPreviewPdf(applyId)` 在 `currentRow` 切换时赋值
`pdfPreviewUrl = '/ExpenseApplyUFlowSign?resp=true&act=previewApplyPdf&applyId=' + applyId`。

### 3. `WebRoot/js/pdfjs/web/viewer.html` + `viewer.css`（全屏按钮固定到主工具栏）

原「演示模式」（全屏）按钮收在「⋮」次级菜单里，窄栏下不显眼。改为固定到主工具栏：

- **viewer.html**：把 `#presentationMode` 按钮从 `#secondaryToolbar`（⋮ 菜单）移入 `#toolbarViewerRight`（打印/下载按钮右侧），样式改为图标按钮
- **viewer.css**：补顶层 `#presentationMode::before` 图标规则（原规则嵌在 `#secondaryToolbarButtonContainer` 作用域下，按钮移出后需重新指定 `mask-image`）

JS 无需改动（按 `getElementById("presentationMode")` 绑定事件，与 DOM 位置无关）。

### 4. `WebRoot/js/pdfjs/` — `.mjs` 改名 `.js`（关键修复）

pdf.js v6 的模块文件是 `.mjs` 扩展名，ES 模块有严格 MIME 校验。部署环境对 `.mjs` 返回空 MIME 导致模块脚本被浏览器拒绝：**工具栏能显示但 PDF 不渲染、按钮全失效**。

解决：全部改名为 `.js`（Tomcat 默认映射 `application/javascript`，不依赖任何服务器配置），并同步更新引用：

| 原文件 | 新文件 |
|---|---|
| `build/pdf.mjs` | `build/pdf.js` |
| `build/pdf.worker.mjs` | `build/pdf.worker.js` |
| `build/pdf.renderer.mjs` | `build/pdf.renderer.js` |
| `build/pdf.sandbox.mjs` | `build/pdf.sandbox.js` |
| `web/viewer.mjs` | `web/viewer.js` |
| `web/debugger.mjs` | `web/debugger.js` |

引用同步更新：viewer.html 的 script 标签、viewer.js 的 `workerSrc`/`rendererSrc`/`sandboxBundleSrc`/`debuggerSrc` 配置、pdf.js 的 worker 路径、各文件 sourceMappingURL。

### 5. `WebRoot/WEB-INF/web.xml` — 加 `.mjs` MIME 映射（辅助）

```xml
<mime-mapping>
    <extension>mjs</extension>
    <mime-type>text/javascript</mime-type>
</mime-mapping>
```

放在原有 `svg` 映射之后。改名 `.js` 后此映射不再是必需项，但保留以备后续升级 pdf.js 时使用。

### 6. `viewer.html` — 资源加版本号（解决图标黑方块）

全屏按钮移到主工具栏后图标显示为纯黑方块：浏览器缓存了旧 `viewer.css`（旧图标规则嵌在次级菜单作用域下，按钮移出后无 mask 露出底色）。

```html
<script src="../build/pdf.js?v=2" type="module"></script>
<link rel="stylesheet" href="viewer.css?v=2" />
<script src="viewer.js?v=2" type="module"></script>
```

强制刷新 CSS/JS。**后续再改 viewer.css / viewer.js 时请递增此版本号**。

## 三、验证结论

| 验证项 | 结果 |
|---|---|
| PDF 渲染 | 正常（canvas 绘制，标题正确） |
| 全屏按钮可见性 | 固定在主工具栏（打印/下载旁），无需展开「⋮」 |
| 全屏功能 | 点击后 `#viewerContainer` 进入浏览器全屏，Esc 退出 |
| 窄栏 iframe（49% 栏宽） | 按钮直显、图标正常、全屏生效 |
| MIME 类型 | `.js` 返回 `application/javascript`，无模块脚本报错 |
| 图标显示 | 像素分析：34 色、亮度 73–249，浅底+深色笔画，非黑方块 |
| 后端数据接入 | `pdfPreviewUrl` 驱动，随选中行切换自动刷新 |

## 四、涉及文件总表

| 文件 | 动作 |
|---|---|
| `WebRoot/js/pdfjs/**`（415 文件） | **新增**（官方发行包 + 改名 + 引用更新） |
| `WebRoot/saap/apply_blocked.html` | 改 iframe + computed（切回真实数据） |
| `WebRoot/js/pdfjs/web/viewer.html` | 全屏按钮移入主工具栏 + 资源加版本号 |
| `WebRoot/js/pdfjs/web/viewer.css` | 补顶层全屏按钮图标规则 |
| `WebRoot/WEB-INF/web.xml` | 加 `.mjs` MIME 映射（辅助） |
| `WebRoot/saap/000_20260706111749.pdf` | **已删除**（测试用） |

未改动：其他页面的 iframe、Java 代码、`loadPreviewPdf` 既有逻辑。

## 五、后续注意事项

1. **升级 pdf.js** 时注意 `.mjs`/`.js` 扩展名问题，或保持 web.xml 的 MIME 映射。
2. **再改 viewer.css / viewer.js** 时递增 `?v=2` 版本号，避免浏览器缓存导致样式/脚本不生效。
3. 全屏按钮位置如需调整，在 `viewer.html` 的 `#toolbarViewerRight` 内移动 `#presentationMode` 即可；图标规则在 `viewer.css` 顶层 `#presentationMode::before`。
