const InsDef1012 = {
    template: /* html */ `
    <div class="expense_apply_doc">
        <el-row>
            <el-col>
                <app-area-title>{{ title }}</app-area-title>
            </el-col>
        </el-row>
        <datacheck-alert :msg="datacheck_msg"></datacheck-alert>
        <div
            class="mt10"
            style="display:grid;grid-template-columns:repeat(3, 1fr);gap:14px 20px;align-items:stretch;"
        >
            <div
                v-for="(doc, index) in innerDocItems"
                :key="doc.doc_ord"
            >
                <div class="flex uploadContainer" v-loading="doc.radioChanging" style="height:122px;border-radius:5px;box-sizing:border-box;">
                    <div
                        class="flex_shrink0 tc indexContainer"
                        style="width:20px;display:flex;align-items:center;justify-content:center;border-radius:4px 0 0 4px;margin:1px 0 1px 1px;"
                    >
                        {{ index + 1 }}
                    </div>

                    <div
                        class="flex_all pr"
                        style="height:120px;padding:8px 10px 10px 10px;box-sizing:border-box;position:relative;"
                    >
                        <el-link
                            v-if="doc.demo_docid"
                            class="download_sample"
                            :underline="false"
                            style="position:absolute;right:10px;top:8px;font-size:12px;text-decoration:underline;"
                            @click="downloadDemo(doc)"
                        >
                            下载范例
                        </el-link>

                        <div style="height:42px;line-height:22px;padding-right:76px;overflow:hidden;display: flex;align-items:flex-start;">
                            <div style="flex-shrink:0;">
                                <span
                                    v-if="showRequireTag(doc)"
                                    style="display:inline-block;padding:0 6px;line-height:20px;color:#fff;font-size:12px;vertical-align:top;"
                                    :style="{ background: isRequiredDoc(doc) ? 'linear-gradient(118deg,#f6a58e 0%, #fe655f 100%)' : 'linear-gradient(118deg,#59bef9 0%, #4571f6 100%)' }"
                                >
                                    {{ isRequiredDoc(doc) ? '必传' : '选传' }}
                                </span>
                            </div>
                            <el-tooltip
                                :disabled="!descOverflowMap[doc.doc_ord]"
                                :content="getDocDescText(doc)"
                                placement="top"
                                effect="dark"
                            >
                                <span
                                    v-html="doc.doc_desc"
                                    class="ml10 f14 txt_black"
                                    :data-doc-desc="doc.doc_ord"
                                    style="flex:1;min-width:0;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;text-overflow:ellipsis;word-break:break-all;line-height:22px;"
                                    @mouseenter="checkDocDescOverflow($event, doc)"
                                ></span>
                            </el-tooltip>
                        </div>

                        <div
                            v-if="showRuntimeOptions(doc)"
                            style="position:absolute;left:90px;z-index:1;"
                        >
                            <el-radio-group v-model="doc.runtime_opt1val" size="small"  @change="chgRuntimeOpt1(doc)">
                                <el-radio
                                    v-for="opt in getRuntimeOptions(doc)"
                                    :key="opt.value"
                                    :label="opt.value"
                                >
                                    {{ opt.label }}
                                </el-radio>
                            </el-radio-group>
                        </div>

                        <div
                            class="flex"
                            style="position:absolute;left:10px;right:10px;top:82px;align-items:center;"
                        >
                            <el-upload
                                v-if="showUploadButton(doc)"
                                :show-file-list="false"
                                :file-list="doc._fileList"
                                :action="uploadAction(doc)"
                                :data="uploadData(doc)"
                                :before-upload="function(file){ return beforeUpload(file, doc); }"
                                :on-success="function(response, file, fileList){
                                    successFile(response, file, fileList, doc)
                                }"
                                :on-error="function(err, file, fileList){
                                    errorFile(err, file, fileList, doc)
                                }"
                                :auto-upload="true"
                                accept=".png,.jpg,.jpeg,.pdf"
                            >
                                <el-button
                                    type="primary"
                                    plain
                                    round
                                    size="mini"
                                    icon="el-icon-upload2"
                                    :loading="doc._uploading"
                                >
                                    上传
                                </el-button>
                            </el-upload>

                            <div
                                class="flex_all ml15"
                                style="
                                        display:flex;
                                        flex-wrap:wrap;
                                        align-items:flex-start;
                                        gap:4px 15px;
                                        overflow:visible;
                                    "
                            >
                                <div
                                    v-for="file in doc._files"
                                    :key="getFileKey(file)"
                                    :style="{
                                        position:'relative',
                                        display:'inline-flex',
                                        'align-items':'center',
                                        maxWidth:'142px',
                                        height:'22px',
                                        overflow:'visible',
                                        flex:'0 1 auto',
                                                borderBottom:file._hover
            ? '2px solid #9fd5a3'
            : '2px solid transparent'
}"
                                    @mouseenter="$set(file,'_hover',true)"
                                    @mouseleave="$set(file,'_hover',false)"
                                >
                                    <el-link
                                        :underline="false"
                                        @click="previewFile(file, doc)"
                                        style="display:inline-flex;align-items:center;max-width:142px;color:#606266;font-size:13px;"
                                    >
                                        <img
                                            :src="getFileIcon(file)"
                                            style="width:14px;height:14px;margin-right:4px;flex-shrink:0;position:relative;top:-2px;"
                                        >
                                        <span
    style="
        display:inline-flex;
        align-items:center;
        max-width:120px;
        color:#606266;
        line-height:18px;
        height:20px;
        box-sizing:border-box;
        padding-top:1px;
        overflow:hidden;
    "
>
    <span
        style="
            display:inline-block;
            overflow:hidden;
            white-space:nowrap;
            text-overflow:ellipsis;
            min-width:0;
        "
    >
        {{ getFileBaseName(file) }}
    </span>
    <span
        style="
            display:inline-block;
            flex-shrink:0;
            white-space:nowrap;
        "
    >
        {{ getFileExtName(file) }}
    </span>
</span>
                                    </el-link>
                                    <el-link
                                        v-show="file._hover"
                                        :underline="false"
                                        @click.stop="deleteConfirm(file, doc)"
                                        style="
                                            position:absolute;
                                            right:-10px;
                                            top:-4px;
                                            min-width:auto;
                                            padding:0;
                                            z-index:30;
                                        "
                                    >
                                        <img
                                            src="/images1/icon/delete_round_red.svg"
                                            style="
                                                width:12px;
                                                height:12px;
                                                display:block;
                                            "
                                        >
                                    </el-link>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <el-divider v-if="divider"></el-divider>
    </div>
    `,

    props: {
        title: { default: '' },
        apply_id: { default: '' },
        matter_code: { default: '' },
        component_id: { default: '' },
        doc_items: { default: () => [] },
        datacheck_msg: { default: '' },
        attachtypes: { default: '' },
        divider: {
            type: Boolean,
            default: true
        },
    },

    components: {
        "app-area-title": AppAreaTitle,
        'datacheck-alert': DatacheckAlert,
    },

    data() {
        return {
            innerDocItems: [],
            descOverflowMap: {},
        };
    },

    mounted() {
        this.initDocs();
        this.load();
        this.refreshDocDescOverflow();
    },

    watch: {
        doc_items: {
            deep: true,
            handler() {
                this.initDocs();
                this.load();
                this.refreshDocDescOverflow();
            },
        },
    },

    methods: {
        initDocs() {
            this.innerDocItems = (this.doc_items || []).map((item) => {
                const runtimeOptions = this.getRuntimeOptions(item);

                return Object.assign({}, item, {
                    _files: item.files || item._files || [],
                    _fileList: [],
                    _uploading: false,
                    radioChanging: false,
                    runtime_opt1val:
                        item.runtime_opt1val ||
                        item.runtime_data01 ||
                        (runtimeOptions[0] && runtimeOptions[0].value) ||
                        "",
                });
            });
        },

        getDocDescText(doc) {
            return String(doc.doc_desc || "").replace(/<[^>]*>/g, "");
        },

        checkDocDescOverflow(e, doc) {
            const el = e.currentTarget;
            if (!el) return;
            this.$set(this.descOverflowMap, doc.doc_ord, el.scrollHeight > el.clientHeight);
        },

        refreshDocDescOverflow() {
            this.$nextTick(() => {
                const nodes = this.$el.querySelectorAll("[data-doc-desc]");
                for (let i = 0; i < nodes.length; i++) {
                    const el = nodes[i];
                    const key = el.getAttribute("data-doc-desc");
                    this.$set(this.descOverflowMap, key, el.scrollHeight > el.clientHeight);
                }
            });
        },

        load() {
            this.loadFiles();
        },

        callParentFunc() {
            this.$emit("re-load", "");
        },

        loadFiles(doc) {
            const loadOne = (_doc) => {
                axios({
                    method: "post",
                    url: "/ExpenseApplyUInsV2",
                    data: {
                        ajax: true,
                        act: "ins_edocinit",
                        doc_ord: _doc.doc_ord,
                    },
                })
                    .then((response) => {
                        const resp = response.data;

                        if (resp.success) {
                            this.$set(_doc, "_files", this.normalizeLoadedFiles(resp));
                        } else {
                            Valert({ msg: resp.message });
                        }
                    })
                    .catch((error) => {
                        Valert({ msg: error });
                    });
            };

            if (doc) {
                loadOne(doc);
                return;
            }

            this.innerDocItems.forEach((item) => {
                loadOne(item);
            });
        },

        normalizeLoadedFiles(resp) {
            const directFiles =
                resp.files ||
                resp.list ||
                (resp.objectMap && resp.objectMap.docList) ||
                [];

            if (directFiles && directFiles.length) {
                return this.flattenDocFiles(directFiles);
            }

            const objectFiles =
                (resp.objectMap && resp.objectMap.files) ||
                [];

            return this.flattenDocFiles(objectFiles);
        },

        flattenDocFiles(files) {
            const result = [];

            (files || []).forEach((item) => {
                if (item && Array.isArray(item.docFiles)) {
                    item.docFiles.forEach((child) => {
                        result.push(Object.assign({}, child, {
                            _parent_doc_id: item.doc_id,
                            _parent_doc_title: item.doc_title,
                            _parent_doc_key01: item.doc_key01,
                        }));
                    });
                } else if (item) {
                    result.push(item);
                }
            });

            return result;
        },

        uploadAction(doc) {
            return (
                "/ExpenseApplyUInsV2?resp=true" +
                "&act=ins_edocupload" +
                "&docTitle=" +
                encodeURIComponent(doc.doc_desc || "") +
                "&doc_ord=" +
                encodeURIComponent(doc.doc_ord || "") +
                "&filename=" +
                encodeURIComponent(doc._uploading_filename || "")
            );
        },

        uploadData(doc) {
            return {};
        },

        getAllowList() {
            const defaultAllowList = [
                "png",
                "jpg",
                "jpeg",
                "pdf",
            ];

            const attachtypes = (this.attachtypes || "").toString().trim();
            if (!attachtypes) {
                return defaultAllowList;
            }

            return attachtypes
                .split(",")
                .map((item) => item.trim().toLowerCase())
                .filter((item) => defaultAllowList.includes(item));
        },

        beforeUpload(file, doc) {
            if (!/\.(png|jpe?g|pdf)$/i.test(file.name)) {
                Valert({
                    msg: "报销要件只能上传 PNG、JPG、JPEG 图片或 PDF 文件",
                });
                return false;
            }

            const suffix = file.name
                .substring(file.name.lastIndexOf(".") + 1)
                .toLowerCase();

            const allowList = this.getAllowList();

            if (allowList.indexOf(suffix) === -1) {
                Valert({
                    msg: allowList.length
                        ? "只能上传 " + allowList.join("、") + " 格式文件"
                        : "当前报销要件未配置可上传的图片或 PDF 格式",
                });
                return false;
            }

            if (doc) {
                this.$set(doc, "_uploading_filename", file.name);
            }

            return this.$nextTick().then(() => true);
        },

        successFile(response, file, fileList, doc) {
            doc._uploading = false;

            if (response && response.success === false) {
                Valert({
                    msg: response.message || "上传失败",
                });
                return;
            }

            Vwarning({
                msg: "上传成功！",
                type: "success",
            });

            this.loadFiles(doc);
        },

        errorFile(err, file, fileList, doc) {
            doc._uploading = false;

            let msg = "上传失败，请检查网络或联系管理员";
            if (typeof err === "string" && err) {
                msg = err;
            } else if (err && typeof err.message === "string" && err.message) {
                msg = err.message;
            }

            Valert({ msg });
        },

        deleteConfirm(file, doc) {
            Vconfirm({
                msg: "是否确认删除该文件",
                type: "warning",
                confirmButtonText: "确定",
                cancelButtonText: "取消",
                callback: () => this.deleteFile(file, doc),
            });
        },

        deleteFile(file, doc) {
            const docId = this.getFileDocId(file);
            const docOrd = this.getFileDocOrd(file);

            if (!docId || !docOrd) {
                Valert({ msg: "缺少附件删除参数" });
                return;
            }

            axios({
                method: "post",
                url: "/ExpenseApplyUInsV2",
                data: {
                    ajax: true,
                    act: "ins_edocdelete",
                    docId: docId,
                    docOrd: docOrd,
                    ins_doc_ord: doc.doc_ord,
                },
            })
                .then((response) => {
                    const resp = response.data;

                    if (resp.success) {
                        Vwarning({
                            msg: "删除成功！",
                            type: "success",
                        });

                        this.loadFiles(doc);
                    } else {
                        Valert({ msg: resp.message });
                    }
                })
                .catch((error) => {
                    Valert({ msg: error });
                });
        },

        previewFile(file, doc) {
            const docId = this.getFileDocId(file);
            const docOrd = this.getFileDocOrd(file);

            if (!docId || !docOrd) return;

            window.open(
                "/ExpenseApplyUInsV2?resp=true&act=ins_edocDown&doc_id=" +
                encodeURIComponent(docId) +
                "&doc_ord=" +
                encodeURIComponent(docOrd)
            );
        },

        downloadDemo(doc) {
            if (!doc.demo_docid) return;

            window.open(
                "/ExpenseApplyUInsV2?resp=true&act=ins_edocDown&doc_id=" +
                encodeURIComponent(doc.demo_docid) +
                "&doc_ord=" +
                encodeURIComponent(doc.demo_docord || doc.demo_doc_ord || doc.doc_ord || "")
            );
        },

        getFileDocId(file) {
            return file.doc_id || file.docId || file.id || file._parent_doc_id || "";
        },

        getFileDocOrd(file) {
            return file.ord || file.doc_ord || file.docOrd || "";
        },

        getFileName(file) {
            return (
                file.ori_filename ||
                file.doc_name ||
                file.docName ||
                file.file_name ||
                file.fileName ||
                file.name ||
                "已上传文件"
            );
        },
getFileBaseName(file) {
    const name = this.getFileName(file) || "";
    const index = name.lastIndexOf(".");
    if (index <= 0) {
        return name;
    }
    return name.substring(0, index);
},
getFileExtName(file) {
    const name = this.getFileName(file) || "";
    const index = name.lastIndexOf(".");
    if (index <= 0) {
        return "";
    }
    return name.substring(index);
},
        getFileKey(file) {
            return (
                (this.getFileDocId(file) || "") +
                "_" +
                (this.getFileDocOrd(file) || "") +
                "_" +
                (file.doc_create_date || "") +
                "_" +
                this.getFileName(file)
            );
        },
        isRequiredDoc(doc) {
            if (doc.up_require === "T") {
                return true;
            }
            if (doc.up_require === "C") {
                return this.getRuntimeUploadFlag(doc) === "T";
            }
            return false;
        },
        showRequireTag(doc) {
            if (doc.up_require === "T" || doc.up_require === "F") {
                return true;
            }
            if (doc.up_require === "C") {
                return this.getRuntimeUploadFlag(doc) === "T";
            }
            return false;
        },

        showRuntimeOptions(doc) {
            return doc.opt1_visible !== "0" && this.getRuntimeOptions(doc).length > 0;
        },

        showUploadButton(doc) {
            if (doc.up_require === "T" || doc.up_require === "F") return true;
            if (doc.up_require === "N") return false;

            if (doc.up_require === "C") {
                const flag = this.getRuntimeUploadFlag(doc);
                return flag === "T";
            }

            return true;
        },
        getFileIcon(file) {
            const name = (this.getFileName(file) || '').toLowerCase();
            if (/\.(doc|docx)$/.test(name)) {
                return '/images1/icon/Word.svg';
            }
            if (/\.(xls|xlsx)$/.test(name)) {
                return '/images1/icon/Excel.svg';
            }
            if (/\.(ppt|pptx)$/.test(name)) {
                return '/images1/icon/PPT.svg';
            }
            if (/\.pdf$/.test(name)) {
                return '/images1/icon/Pdf.svg';
            }
            if (/\.txt$/.test(name)) {
                return '/images1/icon/Txt.svg';
            }
            if (/\.(jpg|jpeg|png|gif)$/.test(name)) {
                return '/images1/icon/i_jpg.svg';
            }
            return '/images1/icon/unknown.svg';
        },
        parseJsonArray(text) {
            if (!text) return [];
            if (Array.isArray(text)) return text;

            try {
                const result = JSON.parse(text);
                return Array.isArray(result) ? result : [];
            } catch (e) {
                return [];
            }
        },

        objectToSinglePair(item) {
            if (!item || typeof item !== "object") return null;

            const keys = Object.keys(item);
            if (!keys.length) return null;

            const key = keys[0];

            return {
                key: key,
                value: item[key],
            };
        },

        getRuntimeOptions(doc) {
            if (!doc.opt1_content) return [];

            const params = this.parseJsonArray(doc.opt1_content);

            return params
                .map((item) => {
                    const pair = this.objectToSinglePair(item);

                    if (!pair) return null;

                    return {
                        value: pair.key,
                        label: pair.value,
                    };
                })
                .filter(Boolean);
        },

        getRuntimeUploadRuleList(doc) {
            return this.parseJsonArray(doc.up_viscond);
        },

        getRuntimeUploadFlag(doc) {
            const rules = this.getRuntimeUploadRuleList(doc);
            const options = this.getRuntimeOptions(doc);
            const currentValue = doc.runtime_opt1val;

            const currentOption = options.find((item) => {
                return String(item.value) === String(currentValue);
            });

            const currentLabel = currentOption ? currentOption.label : currentValue;

            for (let i = 0; i < rules.length; i++) {
                const pair = this.objectToSinglePair(rules[i]);
                if (!pair) continue;

                if (
                    String(pair.key) === String(currentValue) ||
                    String(pair.key) === String(currentLabel)
                ) {
                    return pair.value;
                }
            }

            return "N";
        },
        chgRuntimeOpt1(doc){
            doc.radioChanging = true;

            const component_id = doc.component_id;
            const doc_ord = doc.doc_ord;

            axios({
                method: "post",
                url: "/ExpenseApplyUInsV2",
                data: {
                    ajax: true,
                    act: "ins_datasave",
                    component_id,
                    doc_ord,
                    runtime_data01: doc.runtime_opt1val,
                },
            })
            .then((response) => {
                const resp = response.data;

                if (resp.success) {
                    // 保存成功，仅关闭当前项loading
                    doc.radioChanging = false;
                } else {
                    doc.radioChanging = false;
                    Valert({ msg: resp.message });
                }
            })
            .catch((error) => {
                doc.radioChanging = false;
                Valert({ msg: error });
            });
        }
    },
};
