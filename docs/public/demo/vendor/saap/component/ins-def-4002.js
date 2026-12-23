const InsDef4002 = {
    template:`
    <div>
        <app-area-title v-if="!detail">合同与待核销发票</app-area-title>
        <app-area-title v-else>发票信息</app-area-title>
        <div v-if="!detail" class="amt_box">
            <span class="title">此次核销金额:</span>
            <span class="amt">￥{{ formatCurrency(total_amt) }}</span>
        </div>
        <el-checkbox v-if="!detail && unitCode !== 'USTB'" class="ml20" v-model="form.due_flag" true-label="T" false-label="F" @change="formChange">对方单位无需开票</el-checkbox>
        <div class="title_line" v-if="!detail && unitCode !== 'USTB'">
            <span class="tips">
                <i class="el-icon-warning-outline"></i>
                请务必与对方单位沟通确认，来款是否需要开具发票或收据；如需开具，应先进行票据申请。
            </span>
        </div>
        <datacheck-alert :msg="datacheck_msg"></datacheck-alert>
        <el-form v-if="!detail && form.due_flag === 'F'" class="ml10" :inline="true" label-position="left" :model="searchForm" size="mini">
            <el-form-item label="发票抬头:">
                <el-input placeholder="请输入发票抬头" clearable v-model="searchForm.from_name"></el-input>
            </el-form-item>
            <el-form-item>
                <el-button type="primary" plain round icon="el-icon-search" @click="searchFormChange">搜索</el-button>
            </el-form-item>
        </el-form>
        <el-descriptions v-if="detail" :column="2" border size="medium" class="business_single_basic mb15">
            <el-descriptions-item label="合同编号" label-class-name="basic_label wp15" content-class-name="wp35">{{ form.contract_no }}</el-descriptions-item>
            <el-descriptions-item label="合同名称" label-class-name="basic_label wp15" content-class-name="wp35">{{ form.contract_name }}</el-descriptions-item>
         </el-descriptions>
        <el-table
                v-if="(!detail || tableData.length > 0) && form.due_flag === 'F'"
                v-loading="tableLoading"
                :data="tableData"
                class="common"
                stripe border
                style="width: 100%"
                :row-class-name="prjRowClass"
        >
            <template slot="empty">
                <i class="table_empty_img"></i>
                <p class="table_empty_text">暂无数据</p>
            </template>
            <el-table-column :index="index" type="index" width="60" align="center" label="序号" :resizable="false"></el-table-column>
            <el-table-column label="项目代码及名称" min-width="200" :show-overflow-tooltip="true" :resizable="false">
                <template slot-scope="scope">
                    {{ scope.row._prop.inacc_prjcode }} - {{ scope.row._prop.rp_name }}
                </template>
            </el-table-column>
            <el-table-column prop="_prop.inv_date" label="开票日期" width="110" align="center" :show-overflow-tooltip="true" :resizable="false"></el-table-column>
            <el-table-column prop="_prop.due_payname" label="应收单位名称" min-width="200" :show-overflow-tooltip="true" :resizable="false"></el-table-column>
            <el-table-column prop="_prop.abst" min-width="200" label="发票备注" :show-overflow-tooltip="true" :resizable="false"></el-table-column>
            <el-table-column prop="_prop.digital_invno" label="发票号码" width="200" :show-overflow-tooltip="true" :resizable="false"></el-table-column>
            <el-table-column label="开票金额" width="110" align="right" :show-overflow-tooltip="true" :resizable="false">
                <template slot-scope="scope">
                    {{ formatCurrency(scope.row._prop.due_amt) }}
                </template>
            </el-table-column>
            <el-table-column label="此前已回款" width="110" align="right" :show-overflow-tooltip="true" :resizable="false">
                <template slot-scope="scope">
                    {{ formatCurrency(scope.row._prop.due_amt - scope.row.dtldue_amt) }}
                </template>
            </el-table-column>
            <el-table-column label="此前未回款" width="110" align="right" :show-overflow-tooltip="true" :resizable="false">
                <template slot-scope="scope">
                    {{ formatCurrency(scope.row.dtldue_amt) }}
                </template>
            </el-table-column>
            <el-table-column v-if="detail" label="本次回款" width="110" align="right" :show-overflow-tooltip="true" :resizable="false">
                <template slot-scope="scope">
                    {{ formatCurrency(total_amt) }}
                </template>
            </el-table-column>
            <el-table-column label="选择" align="center" width="70" :resizable="false" v-if="!detail">
                <template slot-scope="scope">
                    <i :class="scope.row.row_icon" @click="choose_prj(scope.row)"></i>
                </template>
            </el-table-column>
        </el-table>
        <!--分页-->
        <el-pagination
                v-if="!detail && form.due_flag === 'F'"
                @current-change="pageChange"
                @size-change="handleSizeChange"
                :current-page="page_now"
                :page-size="page_size"
                :page-sizes="[10]"
                layout="prev, pager, next"
                :total="total"
                style="text-align: right; margin-top: 5px;">
        </el-pagination>
        <el-alert
                v-if="!detail"
                class="alert_primary"
                title="如已签订合同，必须填写合同信息。"
                type="warning"
                show-icon
                :closable="false">
        </el-alert>
        <el-form v-if="!detail" class="ml10 mt10" :inline="true" label-position="top" :model="form" size="medium">
            <el-form-item label="合同编号:">
                <el-input placeholder="请输入合同编号" v-model="form.contract_no" style="width: 300px;" @blur="formChange"></el-input>
            </el-form-item>
            <el-form-item label="合同名称:">
                <el-input placeholder="请输入合同名称" v-model="form.contract_name" style="width: 300px;" @blur="formChange"></el-input>
            </el-form-item>
        </el-form>
        <p class="ml10" v-if="tableData.length === 0 && detail">无发票</p>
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
            unitCode: '',
            form: {
                contract_no: '',
                contract_name: '',
                due_flag: 'F',
            },
            searchForm: {
                from_name: ''
            },
            total_amt: 0,
            tableData: [],
            tableLoading: false,
            page_now: 1,
            page_size: 10,
            total: 0,
            targetPrj1: [],
        };
    },
    created() {
        loadSysInfo((comJo) => {
            this.unitCode = comJo.unit_code;
        });
        if (this.detail) {
            this.query_load_BankArrV2Due()
        } else {
            this.confirm_init()
        }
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


        confirm_init(callback) {
            this.tableLoading = true
            axios({
                method: 'post', url: '/ExpenseApplyUBankArrV2',
                data: {
                    ajax: true, act: 'due_init',
                },
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    this.total_amt = res.objectMap.total_amt
                    this.form.contract_no = res.objectMap.contract_no
                    this.form.contract_name = res.objectMap.contract_name
                    this.form.due_flag = res.objectMap.due_flag
                    this.searchForm.from_name = res.objectMap.from_name
                    // 记录选中的值
                    if(res.objectMap.duearrivals.length > 0) {
                        this.targetPrj1 = res.objectMap.duearrivals.map(item => ({
                            ...item,
                            row_icon: 'el-icon-minus pointer'
                        }))
                    } else {
                        this.targetPrj1 = []
                    }
                    this.page_now = 1
                    this.confirm_load(() => {
                        this.confirm_pagging()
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
        confirm_load(callback) {
            axios({
                method: 'post', url: '/ExpenseApplyUBankArrV2',
                data: {
                    ajax: true, act: 'due_load',
                    from_name: this.searchForm.from_name
                },
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    callback && callback()
                } else {
                    this.tableLoading = false
                    Valert({
                        showClose: true,
                        type: 'error',
                        msg: res.message
                    });
                }
            }).catch(error => {
                this.tableLoading = false
                Valert({msg: error});
            });
        },
        confirm_pagging(callback) {
            this.tableLoading = true
            axios({
                method: 'post', url: '/ExpenseApplyUBankArrV2',
                data: {
                    ajax: true, act: 'due_pagging',
                    page: this.page_now,
                },
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    const processedData = res.list.map(item => ({
                        ...item,
                        row_icon: 'el-icon-plus pointer'
                    }))
                    // 如果有选中的，放在第一行
                    if (this.targetPrj1.length > 0) {
                        processedData.unshift(...this.targetPrj1);
                    }
                    this.tableData = processedData
                    this.page_now = res.pagging[1]
                    this.page_size = res.pagging[0]
                    this.total = res.pagging[2]
                    this.tableLoading = false
                    callback && callback()
                } else {
                    this.tableLoading = false
                    Valert({
                        showClose: true,
                        type: 'error',
                        msg: res.message
                    });
                }
            }).catch(error => {
                this.tableLoading = false
                Valert({msg: error});
            });
        },
        index(index) {
            // 将选中的prj始终放在表格第一行时，这一行没有index
            if(this.targetPrj1.length > 0) {
                if ((index + (this.page_now - 1) * this.page_size) < this.targetPrj1.length + (this.page_now - 1) * this.page_size) {
                    return ''
                } else {
                    return (index - (this.targetPrj1.length - 1) + (this.page_now - 1) * this.page_size)
                }
            } else {
                return (index + 1 + (this.page_now - 1) * this.page_size)
            }
        },
        searchFormChange() {
            this.page_now = 1
            this.confirm_load(() => {
                this.confirm_pagging()
            })
        },
        pageChange(page) {
            this.page_now = page
            this.confirm_pagging()
        },
        handleSizeChange(val) {
            this.page_now = 1
            this.page_size = val
            this.confirm_pagging()
        },
        choose_prj(row) {
            // 判断是选中还是取消
            if(row.row_icon === 'el-icon-minus pointer') {
                axios({
                    method: 'post', url: '/ExpenseApplyUBankArrV2',
                    data: {
                        ajax: true, act: 'due_del',
                        duerec_id: row.duerec_id
                    },
                }).then(response => {
                    let res = response.data;
                    if (res.success) {
                        this.confirm_init()
                        this.due_datacheck()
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
            } else if(row.row_icon === 'el-icon-plus pointer') {
                axios({
                    method: 'post', url: '/ExpenseApplyUBankArrV2',
                    data: {
                        ajax: true, act: 'due_save',
                        duerec_id: row.duerec_id
                    },
                }).then(response => {
                    let res = response.data;
                    if (res.success) {
                        this.confirm_init()
                        this.due_datacheck()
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
            }
        },
        due_datacheck() {
            axios({
                method: 'post', url: '/ExpenseApplyUBankArrV2',
                data: {
                    ajax: true, act: 'due_datacheck'
                },
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    this.callParentFunc()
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
        prjRowClass({ row, rowIndex }) {
            // 改变选中的行的样式
            if (this.targetPrj1[rowIndex]) {
                if (row.request_id === this.targetPrj1[rowIndex].request_id) {
                    return 'choose_row_1';
                }
            }
        },

        formChange() {
            axios({
                method: 'post', url: '/ExpenseApplyUBankArrV2',
                data: {
                    ajax: true, act: 'contract_save',
                    contract_no: this.form.contract_no,
                    contract_name: this.form.contract_name,
                    due_flag: this.form.due_flag,
                },
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    this.confirm_init()
                    this.due_datacheck()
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


        // 查看模式下的load
        query_load_BankArrV2Due(){
            axios({
                method: "post", url: "/ExpenseApplyUQuery",
                data: {
                    ajax: true, act: "query_load_BankArrV2Due", applyId: this.apply_id,
                },
            }).then(response => {
                let resp = response.data;
                if(resp.success){
                    this.total_amt = resp.objectMap.total_amt
                    this.tableData = resp.objectMap.duearrivals
                    this.form.contract_no = resp.objectMap.contract_no
                    this.form.contract_name = resp.objectMap.contract_name
                }else{
                    Valert({msg:resp.message});
                }
            }).catch(error=> {
                Valert({msg:error});
            })
        },
    },
};