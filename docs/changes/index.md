# 重要改动记录

这里记录项目中影响较大的改动，便于追溯与查询。

## 记录列表

| 日期 | 改动 | 说明 |
|---|---|---|
| 2026-12-09 | [hqRequest 统一 AJAX 入口](/changes/hqRequest统一AJAX入口) | 新增 `hqRequest()` 封装（独立 axios 实例）：修复旧拦截器吞错误、补 30s 请求超时、保留会话超时跳转；旧代码零改动，新旧可同页混用 |
| 2026-11-24 | [全系统四主题颜色重构](/changes/四主题颜色系统重构) | CSS 变量统一 CUP/USTB/HEUET/CQJTU 四主题；Element、老版红蓝、inv_apply_new 合并为单源；JSP 零改动（门面兼容）；含生产上线文件清单 |
| 2026-11-06 | [apply_blocked 接入 pdf.js 全屏预览](/changes/pdfjs改动说明) | 用 pdf.js 官方 viewer 替换浏览器原生 PDF 预览，全屏按钮固定到主工具栏 |
| 2026-06-23 | [数据检测流程（datacheck v2）](/changes/datacheck数据检测流程) | 「下一步」前服务端校验：有错弹窗、没错直跳；runtime_alertinfo 双链路（弹窗 + 组件内黄条）；Inspect 页先 ins_next 再 ins_datacheck |
