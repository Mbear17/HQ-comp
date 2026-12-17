const InsDef4003 = {
    template:`
    <div>
        <app-area-title>城市间交通</app-area-title>
        <datacheck-alert :msg="datacheck_msg"></datacheck-alert>


        <el-divider v-if="divider"></el-divider>
    </div>
    `,
    props: {
        datacheck_msg: {
            type: String,
            default: ''
        },
        divider: {
            type: Boolean,
            default: true
        }
    },
    components: {
        'app-area-title': AppAreaTitle,
        'datacheck-alert': DatacheckAlert,
    },
    data() {
        return {

        };
    },
    created() {

    },
    methods: {
        // 加载组件信息函数名固定为load
        load() {
            console.log('load');
            this.confirm_init()
        },
        // 保存组件信息函数名固定为save(如果有)
        save() {
            console.log('save');
        },
        // 告诉父组件需要刷新，写法固定
        callParentFunc() {
            this.$emit("re-load", "");
        },


    },
};