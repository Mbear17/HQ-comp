# 报销要件

::: tip 组件说明
此组件用于按类别分组上传多类附件，支持必传/选传标签、运行时单选控制上传条件、文件预览下载删除、范例文件下载等功能。常用于报销单需要上传多种类型业务附件的场景。
:::

## 图示

::: tip 待补充截图
本组件的界面截图待补充，补充后删除本提示。
:::

## 功能特性

- 支持多类别文件分组上传（按 `doc_items` 配置渲染上传区，三列网格布局）
- 支持必传/选传标签显示：`up_require` 为 `T` 显示"必传"、`F` 显示"选传"、`N` 隐藏上传按钮、`C` 由运行时选项决定（见下）
- 支持运行时选项（单选按钮控制是否需要上传，选项值持久化到后端 `runtime_data01`）
- 上传格式**仅限 PNG、JPG、JPEG、PDF**（`accept` 与 `beforeUpload` 双重校验）；`attachtypes` 只能从这 4 种中再收窄，传入其他扩展名会被忽略
- 支持文件预览/下载、删除（带确认提示）
- 支持范例文件下载（`demo_docid` 存在时显示"下载范例"）
- 支持文件类型图标显示（Word、Excel、PPT、PDF、TXT、图片等）
- 要件说明超两行自动截断，鼠标悬停显示完整说明（`v-html` 渲染，tooltip 只在文本溢出时启用）
- 支持数据校验提示消息（`datacheck_msg`）
- 上传/删除后自动刷新当前类别文件列表；`doc_items` 变化时自动重建并重新加载
- 支持底部显示/隐藏分割线（`divider` 属性）

## 使用示例

```html
<script type="text/javascript" charset="UTF-8">
    document.write('<script src="/saap/component/ins-def-1012.js?v=' + Date.now() +'" type="text/javascript" charset="UTF-8"><\/script>');
</script>

<!-- 一般配合框架使用（真实页面写法，见 expense_apply_Inspect.html / expense_apply_pay.html / expense_apply_travel.html） -->
<ins-def-1012
    v-if="item.panel_id === '1012' && item.doc_ord === '0'"
    :ref="'cpt' + item.panel_id"
    @re-load="reload"
    title="报销要件"
    :doc_items="docItems1012"
    :apply_id="item.apply_id"
    :matter_code="item.matter_code"
    :component_id="item.component_id"
    :datacheck_msg="datacheckMsgMap[item.panel_id] || ''"
    :attachtypes="item.runtime_params ? JSON.parse(item.runtime_params).attachtypes : ''"
>
</ins-def-1012>
```

## API

### 属性

| 属性名          | 说明                                           | 类型             | 默认值 |
| :-------------- | :--------------------------------------------- | :--------------- | :----- |
| title           | 区域标题                                       | `String`         | ''     |
| apply_id        | 业务单号                                       | `String`         | ''     |
| matter_code     | 事项编码                                       | `String`         | ''     |
| component_id    | 组件ID                                         | `String`         | ''     |
| doc_items       | 附件类别配置列表（含 doc_ord、doc_desc、up_require、opt1_content、up_viscond、demo_docid 等） | `Array` | []  |
| datacheck_msg   | 数据校验提示消息                               | `String`         | ''     |
| attachtypes     | 允许上传的文件扩展名（逗号分隔）。仅能从 `png,jpg,jpeg,pdf` 中收窄，传入其他扩展名会被过滤掉 | `String`     | ''     |
| divider         | 是否显示底部分割线                             | `Boolean`        | true   |

### 方法

| 方法名          | 说明                                 | 类型                        |
| :-------------- | :----------------------------------- | :-------------------------- |
| load            | 重新加载所有类别的文件列表           | `() => void`                |
| callParentFunc  | 触发 `re-load` 通知框架刷新          | `() => void`                |

组件未定义 `save()`。

### 事件

| 事件名  | 说明               | 类型         |
| :------ | :----------------- | :----------- |
| re-load | 需要刷新框架时触发 | `() => void` |

## 接口说明

以下接口均请求 `POST /ExpenseApplyUInsV2`。

### 加载附件文件列表

**请求参数**

| 字段     | 类型      | 是否必传 | 示例         | 说明         |
| -------- | --------- | -------- | ------------ | ------------ |
| ajax     | `Boolean` | 是       | true         | 默认         |
| act      | `String`  | 是       | ins_edocinit | 接口方法     |
| doc_ord  | `Number`  | 是       | 1            | 附件类别序号 |

**响应示例**

```json
{
    "success": true,
    "files": [],
    "list": [],
    "objectMap": {
        "docList": [],
        "files": []
    }
}
```

> 文件列表可能直接返回数组，也可能嵌套在 `docFiles` 子级中，组件会自动展平处理。

### 上传附件

- 请求地址：`POST /ExpenseApplyUInsV2?resp=true&act=ins_edocupload&docTitle={docTitle}&doc_ord={doc_ord}&filename={filename}`

由 `el-upload` 直接上传文件（multipart/form-data，`accept=".png,.jpg,.jpeg,.pdf"`，`auto-upload`），上传成功后自动刷新当前类别文件列表，成功提示用 `Vwarning`、失败用 `Valert`。

**请求参数**

| 字段      | 类型     | 是否必传 | 示例          | 说明             |
| --------- | -------- | -------- | ------------- | ---------------- |
| resp      | `Boolean`| 是       | true          | 默认             |
| act       | `String` | 是       | ins_edocupload| 接口方法         |
| docTitle  | `String` | 是       | 合同扫描件    | 附件类别名称（`doc_desc`，URL 编码） |
| doc_ord   | `Number` | 是       | 1             | 附件类别序号     |
| filename  | `String` | 是       | a.pdf         | 上传文件名       |

> 前端 `beforeUpload` 两道校验：先用 `/\.(png|jpe?g|pdf)$/i` 拦截非图片/PDF 文件（提示"报销要件只能上传 PNG、JPG、JPEG 图片或 PDF 文件"），再用 `getAllowList()` 校验是否在允许列表内；两者任一不通过即返回 `false` 阻止上传。

### 删除附件

**请求参数**

| 字段        | 类型      | 是否必传 | 示例 | 说明               |
| ----------- | --------- | -------- | ---- | ------------------ |
| ajax        | `Boolean` | 是       | true | 默认               |
| act         | `String`  | 是       | ins_edocdelete | 接口方法   |
| docId       | `String`  | 是       |      | 附件文档ID         |
| docOrd      | `String`  | 是       |      | 附件序号           |
| ins_doc_ord | `Number`  | 是       | 1    | 附件类别序号       |

**响应示例**

```json
{
    "success": true
}
```

### 预览/下载附件

- 请求地址：`POST /ExpenseApplyUInsV2?resp=true&act=ins_edocDown&doc_id={doc_id}&doc_ord={doc_ord}`

点击文件名预览、下载范例文件时，通过 `window.open` 打开。

**请求参数**

| 字段     | 类型     | 是否必传 | 示例         | 说明         |
| -------- | -------- | -------- | ------------ | ------------ |
| resp     | `Boolean`| 是       | true         | 默认         |
| act      | `String` | 是       | ins_edocDown | 接口方法     |
| doc_id   | `String` | 是       |              | 附件文档ID   |
| doc_ord  | `String` | 是       |              | 附件序号     |

### 保存运行时选项

单选按钮切换时，将当前选项值保存到后端。

**请求参数**

| 字段           | 类型      | 是否必传 | 示例              | 说明               |
| -------------- | --------- | -------- | ----------------- | ------------------ |
| ajax           | `Boolean` | 是       | true              | 默认               |
| act            | `String`  | 是       | ins_datasave      | 接口方法           |
| component_id   | `String`  | 是       |                   | 组件ID             |
| doc_ord        | `Number`  | 是       | 1                 | 附件类别序号       |
| runtime_data01 | `String`  | 是       | 1                 | 当前选中的选项值   |

**响应示例**

```json
{
    "success": true
}
```
