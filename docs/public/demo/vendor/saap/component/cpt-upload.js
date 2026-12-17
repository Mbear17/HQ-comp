const CptUpload = {
    template:`
    <div>
        <app-area-title>{{ title || ( readonly ? '附件列表' : '上传附件')}}</app-area-title>
        <div class="title_line" v-if="tip !== ''">
            <span class="tips">
                <i class="el-icon-warning-outline"></i>
                {{ tip }}
            </span>
        </div>
        <el-upload
                class="ml10"
                ref="upload"
                action="/ExpenseApplyUInsV2?ajax=true&act=edoc_upload"
                list-type="picture-card"
                :file-list="fileList"
                :before-upload="beforeUpload"
                :on-success="onSuccess"
                :auto-upload="true">
            <i slot="default" class="el-icon-plus"></i>
            <template slot="file" scope="scope">
                <img v-if="scope.file.ori_fileext === '.pdf'" class="el-upload-list__item-thumbnail" src="/images1/icon/i_pdf.svg" alt="">
                <img v-else-if="scope.file.ori_fileext === '.png'" class="el-upload-list__item-thumbnail" src="/images1/icon/i_png.svg" alt="">
                <img v-else-if="(scope.file.ori_fileext === '.jpg')||(scope.file.ori_fileext === '.jpeg')" class="el-upload-list__item-thumbnail" src="/images1/icon/i_jpg.svg" alt="">
                <img v-else-if="(scope.file.ori_fileext === '.doc')||(scope.file.ori_fileext === '.docx')" class="el-upload-list__item-thumbnail" src="/images1/icon/i_doc.svg" alt="">
                <img v-else-if="(scope.file.ori_fileext === '.xls')||(scope.file.ori_fileext === '.xlsx')" class="el-upload-list__item-thumbnail" src="/images1/icon/i_xls.svg" alt="">
                <img v-else-if="scope.file.ori_fileext === '.jar'" class="el-upload-list__item-thumbnail" src="/images1/icon/i_jar.svg" alt="">
                <img v-else-if="scope.file.ori_fileext === '.zip'" class="el-upload-list__item-thumbnail" src="/images1/icon/i_zip.svg" alt="">
                <img v-else class="el-upload-list__item-thumbnail" src="/images1/icon/i_file.svg" alt="">
                <div style="width: 126px; padding: 0 10px; position: absolute; bottom: 6px; text-align: center; overflow: hidden;text-overflow: ellipsis;white-space: nowrap;">{{ scope.file.ori_filename }}</div>
                <span class="el-upload-list__item-actions">
                    <span class="el-upload-list__item-delete"
                          @click="handleDownload(scope.file)"
                    >
                        <i class="el-icon-download"></i>
                    </span>
                    <span v-show="!readonly" class="el-upload-list__item-delete"
                          @click="handleRemove(scope.file)"
                    >
                        <i class="el-icon-delete"></i>
                    </span>
                </span>
            </template>
        </el-upload>
        <p class="ml10" v-if="fileList.length === 0 && readonly">无附件</p>
        <el-divider v-if="divider"></el-divider>
    </div>
    `,
    props: {
        apply_id: {
            type: String,
            default: ''
        },
        title: {
            type: String,
            default: ''
        },
        readonly: {
            type: Boolean,
            default: false
        },
        divider: {
            type: Boolean,
            default: true
        },
        tip: {
            type: String,
            default: ''
        },
    },
    components: {
        'app-area-title': AppAreaTitle,
    },
    data() {
        return {
            fileList: [],
        };
    },
    created() {
        this.edocLoad()
        this.check_props()
    },
    methods: {
        // 加载组件信息函数名固定为load
        load() {
            console.log('load');
            this.edocLoad()
        },
        // 保存组件信息函数名固定为save(如果有)
        save() {
            console.log('save');
        },
        // 告诉父组件需要刷新，写法固定
        callParentFunc() {
            this.$emit("re-load", "");
        },

        check_props() {
            if (this.readonly) {
                let style = document.createElement('style');
                style.type = 'text/css';
                style.innerHTML = '.el-upload--picture-card { display: none !important; }';
                document.head.appendChild(style);
            }
        },

        //附件列表加载
        edocLoad() {
            axios({
                method: 'post',
                url: '/ExpenseApplyUInsV2',
                data: {
                    ajax: true,
                    act: 'edoc_load',
                }
            }).then(response => {
                let resp = response.data;
                if (resp.success) {
                    this.fileList = resp.objectMap.files
                } else {
                    Valert({
                        msg: resp.message || resp.errmsg,
                    });
                }
            }).catch(error => {
                Valert({ msg: error });
            });
        },
        handleDownload(file) {
            window.location.href = `/ExpenseApplyUInsV2?ajax=true&act=edoc_download&docId=${file.doc_id}&docOrd=${file.ord}`
        },
        handleRemove(file) {
            axios({
                method: 'post',
                url: '/ExpenseApplyUInsV2',
                data: {
                    ajax: true,
                    act: 'edoc_delete',
                    docId: file.doc_id,
                    docOrd: file.ord
                }
            }).then(response => {
                let resp = response.data;
                if (resp.success) {
                    this.edocLoad()
                    this.$message({
                        type: 'success',
                        message: `删除成功！`
                    });
                } else {
                    Valert({
                        msg: resp.message || resp.errmsg,
                    });
                }
            }).catch(error => {
                Valert({ msg: error });
            });
        },

        onSuccess(response, file, fileList) {
            // this.$refs.upload.clearFiles() //上传成功之后清除历史记录
            this.edocLoad();
        },
        beforeUpload(file) {
            // Element UI 官方推荐：在 before-upload 校验 file.type，返回 false 则阻止本次上传
            const isPdf = file.type === 'application/pdf';
            const isImage = file.type.indexOf('image/') === 0;
            if (!isPdf && !isImage) {
                this.$message.error('只能上传 PDF 或图片格式的文件！');
                return false;
            }
            return true;
        },

    },
};