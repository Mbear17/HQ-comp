const InsDef3004 = {
    template:/* html */ `
    <div>
        <app-area-title>其他差旅杂费</app-area-title>
        <div class="fr" v-if="!detail">
<!--            <el-button v-show="!edit" type="primary" size="mini" round plain title="编辑" icon="el-icon-edit" @click="edit = true">编辑</el-button>-->
<!--            <el-button v-show="edit" type="primary" size="mini" round plain title="保存" icon="el-icon-check" @click="edit_save()">保存</el-button>-->
<!--            <el-button type="primary" size="mini" round plain title="添加" icon="el-icon-plus" @click="add()">添加</el-button>-->
<!--            <el-button type="primary" size="mini" round plain title="添加" icon="el-icon-plus" @click="addOthers()">添加</el-button>-->
        </div>
        <datacheck-alert :msg="datacheck_msg"></datacheck-alert>
        <p v-show="otherItems.length === 0" class="ml10">无其他费用</p>
        <el-row :gutter="10">
<!-- 动态循环 -->
            <el-col 
                class="pt5 pb5"
                v-for="(item, index) in otherItems" 
                :key="index" 
                :span="6" 
            >
                <el-descriptions label-class-name="my-label" content-class-name="my-content" direction="vertical" :column="2" border>
                    <el-descriptions-item label="费用项目名称">
                        {{ expdefs.find(e => e.expend_code === item.expend_code)?.expend_name || item._prop.expend_name }}
                    </el-descriptions-item>
                    <el-descriptions-item label="金额（元）">
                        <template slot="label">
                            金额（元）
<!--                            <el-button size="mini" class="disib setting_btn btn_noboder fr" title="删除" @click="del_others(item)">-->
<!--                                <i class="i_del_light"></i>-->
<!--                            </el-button>-->
                        </template>
                        <el-input
                            v-if="!detail"
                            @blur="numFormat(item,'cost_other')"
                            @input="inputCheck(item,'cost_other')"
                            @focus="befNumFormat(item,'cost_other')"
                            placeholder="请输入金额"
                            v-model="item.cost_other"
                            size="medium">
                        </el-input>
                        <span v-else>{{ formatCurrency(item.cost_other) }}</span>
                    </el-descriptions-item>
                </el-descriptions>
            </el-col>            

        </el-row>
        <el-dialog
            title="添加其他差旅杂费"
            :visible.sync="dialog_add"
            :close-on-click-modal="false"
            class="w_center"
            width="420px">
            <el-form ref="add_form" :model="add_form" label-width="100px">
                <el-form-item label="费用项目名称">
                    <el-select v-model="add_form.expend_code" placeholder="请选择费用项目" size="small" style="width: 100%;">
                        <el-option
                            v-for="item in expdefs"
                            :key="item.expend_code"
                            :label="item.expend_name"
                            :value="item.expend_code">
                        </el-option>
                    </el-select>
                </el-form-item>
                <el-form-item label="金额（元）">
                    <el-input v-model="add_form.cost_other" placeholder="请输入金额" size="small"></el-input>
                </el-form-item>
            </el-form>
            <span slot="footer" class="dialog-footer">
                <el-button type="primary" size="medium" @click="addOthersSubmit()" plain round>确 定</el-button>
            </span>
        </el-dialog>
        <el-divider v-if="divider"></el-divider>
    </div>
    `,
    props: {
        detail: {
            type: Boolean,
            default: false
        },
        apply_id: {
            type: String,
            default: ''
        },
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
            edit: false,
            expdefs: [],
            otherItems: [],
            dialog_add: false,
            add_form: {
                expend_code: '',
                cost_other: ''
            }
        };
    },
    created() {
        this.othercost_loadFilter()
        this.othercost_load()
        // this.expend_load()
    },
    methods: {
        // 加载组件信息函数名固定为load
        load() {
            console.log('load');
            this.othercost_loadFilter()
            this.othercost_load()
            // this.expend_load()
        },
        // 保存组件信息函数名固定为save(如果有)
        save() {
            console.log('save');
        },
        // 告诉父组件需要刷新，写法固定
        callParentFunc() {
            this.$emit("re-load", "");
        },

        // 业务保存逻辑
        expend_load() {
            axios({
                method: "post", url: "/ExpenseApplyUTravelV2",
                data: {
                    ajax: true, act: "expend_load", amt_dealtypes: '0',
                },
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    this.expendDefs = res.objectMap.expendDefs
                } else {
                    Valert({
                        showClose: true,
                        type: 'error',
                        msg: res.message
                    });
                }
            }).catch(function (error) {
                Valert({msg: error});
            });
        },
        othercost_loadFilter(callback) {
            axios({
                method: 'post', url: '/ExpenseApplyUTravelV2',
                data: {
                    ajax: true, act: 'othercost_loadFilter',
                },
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    this.expdefs = (res.objectMap.expdefs || []).map(item => {
                        return { ...item, ...item._prop }
                    })
                    callback && callback()
                } else {
                    Valert({
                        showClose: true,
                        type: 'error',
                        msg: res.message
                    });
                }
            }).catch(function (error) {
                Valert({msg: error});
            });
        },
        othercost_load(callback) {
            axios({
                method: 'post', url: '/ExpenseApplyUTravelV2',
                data: {
                    ajax: true, act: 'othercost_load',
                },
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    this.otherItems = res.objectMap.othercosts.map(item => {
                        // 格式化 cost_other 金额，保留2位小数
                        if (item.cost_other) {
                            item.cost_other = formatCurrency(Number(item.cost_other).toFixed(2), 2);
                        }
                        return item;
                    });
                    callback && callback()
                } else {
                    Valert({
                        showClose: true,
                        type: 'error',
                        msg: res.message
                    });
                }
            }).catch(function (error) {
                Valert({msg: error});
            });
        },
        addOthers() {
            this.add_form = {
                expend_code: '',
                cost_other: ''
            }
            this.dialog_add = true
        },
        addOthersSubmit() {
            if (!this.add_form.expend_code) {
                Valert({ showClose: true, type: 'error', msg: '请选择费用项目' });
                return
            }
            axios({
                method: 'post', url: '/ExpenseApplyUTravelV2',
                data: {
                    ajax: true, act: 'othercost_add',
                    expend_code: this.add_form.expend_code,
                    cost_other: this.add_form.cost_other
                },
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    this.dialog_add = false
                    this.othercost_load()
                    this.$message({
                        type: 'success',
                        message: '添加成功！'
                    });
                } else {
                    Valert({
                        showClose: true,
                        type: 'error',
                        msg: res.message
                    });
                }
            }).catch(function (error) {
                Valert({msg: error});
            });
        },
        edit_save(item) {
            axios({
                method: 'post', url: '/ExpenseApplyUTravelV2',
                data: {
                    ajax: true, act: 'othercost_save',
                    ord: item.ord,
                    expend_code: item.expend_code,
                    cost_other: item.cost_other,
                },
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    this.othercost_load()
                    // this.busi_save()
                } else {
                    Valert({
                        showClose: true,
                        type: 'error',
                        msg: res.message
                    });
                }
            }).catch(function (error) {
                Valert({msg: error});
            });
        },
        del_others(item) {
            this.$confirm(`确定要删除 <b>${item.expend_code}</b> 这条记录吗？`, '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning',
                dangerouslyUseHTMLString: true
            }).then(() => {
                axios({
                    method: 'post', url: '/ExpenseApplyUTravelV2',
                    data: {
                        ajax: true, act: 'othercost_del',
                        ord: item.ord,
                    },
                }).then(response => {
                    let res = response.data;
                    if (res.success) {
                        this.othercost_load()
                        this.busi_save()
                        this.$message({
                            showClose: true,
                            type: 'success',
                            message: '删除成功！'
                        });
                    } else {
                        Valert({
                            showClose: true,
                            type: 'error',
                            msg: res.message
                        });
                    }
                }).catch(function (error) {
                    Valert({msg: error});
                });
            }).catch(() => {});
        },

        busi_save() {
            const result = {};
            const codes = [];

            this.expendDefs.forEach(item => {
                const code = item.expend_code;
                let amt = '0';

                amt = this.otherItems.reduce((sum, item) => {
                    return sum + (Number(formatDouble(item.cost_other)) || 0);
                }, 0);

                result[`amt${code}`] = String(amt);
                result[`open${code}`] = 'T';
                codes.push(code);
            });

            result.busiCodes = codes.join(',');
            axios({
                method: "post", url: "/ExpenseApplyUInsV2",
                data: {
                    ajax: true, act: "busi_save", formDatas: JSON.stringify(result)
                },
            }).then(response => {
                let res = response.data;
                if(res.success){
                    axios({
                        method: 'post', url: '/ExpenseApply',
                        data: {
                            ajax: true, act: 'car_save', formDatas: JSON.stringify(result),
                        },
                        loading:{ target:".form_car"}
                    }).then(response => {
                        let resp = response.data;
                        if(resp.success){

                        }else{
                            Valert({msg: resp.message});
                        }
                    }).catch((error)=>{
                        Valert({msg: error});
                    });
                } else {
                    Valert({
                        showClose: true,
                        type: 'error',
                        msg: res.message
                    });
                }
            }).catch(function (error) {
                Valert({msg: error});
            });
        },

        //失焦将金额格式化
        numFormat(item, key){
            this.edit_save(item)
            if(typeof item[key]!=="undefined") {
                if(item[key]!=='') {
                    item[key] = formatCurrency(Number(item[key]).toFixed(2),2)
                }
            }
        },
        //输入数字检查
        inputCheck(item, key){
            item[key]=toNum(item[key]);
            let percent=0;
            let percent1=0;
            let values=item[key].toString().split("");
            for (let i = 0; i < values.length; i++) {
                if(values[i]==='-'){
                    percent1++
                }
                if(values[i]==='.'){
                    percent++
                }
            }
        },
        //聚焦将格式还原
        befNumFormat(item, key){
            if(typeof item[key]!=="undefined") {
                item[key] = formatDouble(item[key]);
                if(item[key]===0){
                    item[key]="";
                }
            }
        },


    },
};