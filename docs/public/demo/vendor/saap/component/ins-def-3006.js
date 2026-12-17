// 北科大高德选择订单
const InsDef3006 = {
    template:`
    <div>
        <app-area-title v-if="!detail">选择订单</app-area-title>
        <app-area-title v-if="detail">订单信息</app-area-title>
        <datacheck-alert :msg="datacheck_msg" v-if="!detail"></datacheck-alert>
        <el-form class="ml10" :inline="true" label-position="left" :model="searchForm" size="mini" v-if="!detail">
            <el-form-item label="预定人员:">
                <el-input placeholder="请输入预定人员" suffix-icon="el-icon-search" v-model="searchForm.vague" @input="searchFormChange"></el-input>
            </el-form-item>
        </el-form>
        <el-table
                v-loading="tableLoading"
                :data="tableData"
                class="common"
                stripe border
                style="width: 100%"
                :row-class-name="prjRowClass"
        >
            <template slot="empty">
                <i :class="table_empty_img"></i>
                <p class="table_empty_text">{{dataText}}</p>
            </template>
            <el-table-column :index="index" type="index" width="60" align="center" label="序号" :resizable="false"></el-table-column>
            <el-table-column prop="order_no" label="订单编号" :show-overflow-tooltip="true" :resizable="false"></el-table-column>
            <el-table-column prop="app_unino" label="预定人" :show-overflow-tooltip="true" :resizable="false">
                <template slot-scope="scope">
                        {{ scope.row.app_unino + '-'+ scope.row.app_uniname}}
                </template>            
            </el-table-column>
            <el-table-column prop="push_unino" label="报销人" :show-overflow-tooltip="true" :resizable="false">
                <template slot-scope="scope">
                        {{ scope.row.push_unino + '-'+ scope.row.push_uniname}}
                </template>               
            </el-table-column>
            <el-table-column prop="order_abst" label="订单概要" :show-overflow-tooltip="true" :resizable="false"></el-table-column>
            <el-table-column prop="order_date" label="订单日期" :show-overflow-tooltip="true" :resizable="false"></el-table-column>
            <el-table-column label="金额" align="right" :show-overflow-tooltip="true" :resizable="false">
                <template slot-scope="scope">
                    {{ formatCurrency(scope.row.order_amt) }}
                </template>
            </el-table-column>
            <el-table-column prop="ticket_status" label="申请开票状态" align="center" width="120" :show-overflow-tooltip="true" :resizable="false">
                <template slot-scope="scope">
                    <el-tag v-if="scope.row.ticket_status === '0'" type="info" size="medium">未申请</el-tag>
                    <el-tag v-if="scope.row.ticket_status === '7'" type="info" size="medium">已申请</el-tag>
                    <el-tag v-if="scope.row.ticket_status === '2'" type="success" size="medium">线下开票</el-tag>
                    <el-tag v-if="scope.row.ticket_status === '8'" type="success" size="medium">已完成</el-tag>
                    <el-tag v-if="scope.row.ticket_status === '6'" type="danger" size="medium">状态异常</el-tag>
                </template>
            </el-table-column>
            <el-table-column label="选择" align="center" width="70" :resizable="false" v-if="!detail">
                <template slot-scope="scope">
                    <i v-if="scope.row.ticket_status === '8' || scope.row.ticket_status === '2'" :class="scope.row.row_icon" @click="choose_prj(scope.row)"></i>
                </template>
            </el-table-column>
        </el-table>
        <!--分页-->
        <el-pagination
                @current-change="pageChange"
                @size-change="handleSizeChange"
                :current-page="page_now"
                :page-size="page_size"
                :page-sizes="[10]"
                layout="prev, pager, next"
                :total="total"
                style="text-align: right; margin-top: 5px;">
        </el-pagination>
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
            searchForm: {
                project: '',
                name: '',
                selected: 'F'
            },
            tableLoading: false,
            tableData: [],
            page_now: 1,
            page_size: 10,
            total: 0,
            targetPrj1: [],
            applysList: [],
            selectedApplys: [],
            selectedApplys_prev: [],

            dataText: "暂无数据",    // 空数据文字
            table_empty_img: "table_empty_img",  // 空数据样式
        };
    },
    created() {
        if (this.detail) {
            this.query_load_TravelV2Orders()
        } else {
            this.orders_loadFilter(() => {
                this.orders_init()
            })
        }
    },
    methods: {
        // 加载组件信息函数名固定为load
        load() {
            this.orders_loadFilter(() => {
                this.orders_init()
            })
        },
        // 保存组件信息函数名固定为save(如果有)
        save() {
            console.log('save');
        },
        // 告诉父组件需要刷新，写法固定
        callParentFunc() {
            this.$emit("re-load", "");
        },


        searchFormChange() {
            this.orders_init()
        },
        orders_loadFilter(callback) {
            axios({
                method: 'post', url: '/ExpenseApplyUTravelV2',
                data: {
                    ajax: true, act: 'orders_loadFilter',
                },
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    this.applysList = res.objectMap.applys || []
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
        handleApplysChange(newVal) {
            const removed = this.selectedApplys_prev.filter(id => !newVal.includes(id))
            const added = newVal.filter(id => !this.selectedApplys_prev.includes(id))
            this.selectedApplys_prev = [...newVal]
            if (removed.length > 0) {
                removed.forEach(apply_id => {
                    this.orders_cancel_apply(apply_id)
                })
            }
            if (added.length > 0) {
                added.forEach(apply_id => {
                    this.orders_add_apply(apply_id)
                })
            }
        },
        orders_add_apply(apply_id) {
            axios({
                method: 'post', url: '/ExpenseApplyUTravelV2',
                data: {
                    ajax: true, act: 'orders_add',
                    plat_id: 'ctrip',
                    pre_appid: apply_id
                },
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    this.orders_init()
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
        orders_cancel_apply(apply_id) {
            axios({
                method: 'post', url: '/ExpenseApplyUTravelV2',
                data: {
                    ajax: true, act: 'orders_cancel',
                    plat_id: 'ctrip',
                    pre_appid: apply_id
                },
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    this.orders_init()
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
        // 查看模式下的load
        query_load_TravelV2Orders(){
            axios({
                method: "post", url: "/ExpenseApplyUQuery",
                data: {
                    ajax: true, act: "query_load_TravelV2Orders", applyId: this.apply_id,
                },
            }).then(response => {
                let res = response.data;
                if(res.success){
                    this.tableData = res.objectMap.orders
                }else{
                    Valert({msg:res.message});
                }
            }).catch(error=> {
                Valert({msg:error});
            })
        },
        orders_init(callback) {
            this.tableLoading = true
            axios({
                method: 'post', url: '/ExpenseApplyUTravelV2',
                data: {
                    ajax: true, act: 'orders_init',
                },
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    // 记录选中的值
                    if(res.objectMap.orders.length > 0) {
                        this.targetPrj1 = res.objectMap.orders.map(item => ({
                            ...item,
                            row_icon: 'el-icon-minus pointer'
                        }))
                    } else {
                        this.targetPrj1 = []
                    }
                    this.orders_load(() => {
                        this.orders_pagging()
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
        orders_load(callback) {
            axios({
                method: 'post', url: '/ExpenseApplyUTravelV2',
                data: {
                    ajax: true, act: 'settle_load',
                    plat_id: 'AMAP',
                    trip_id: this.selectedApplys,
                    vague: this.searchForm.vague || ''
                },
            }).then(response => {
                let res = response.data;
                if (res.success) {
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
        orders_pagging(callback) {
            axios({
                method: 'post', url: '/ExpenseApplyUTravelV2',
                data: {
                    ajax: true, act: 'settle_pagging',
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
                    if(this.tableData.length !== 0){
                        this.tableData.forEach((item,index)=>{
                            if(item._prop){Object.assign(item,item._prop)}
                        })
                    }                      
                    this.page_now = res.pagging[1]
                    this.total = res.pagging[2]
                    this.tableLoading = false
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
        pageChange(page) {
            this.page_now = page
            this.orders_init()
        },
        handleSizeChange(val) {
            this.page_now = 1
            this.page_size = val
            this.orders_init()
        },
        choose_prj(row) {
            // 判断是选中还是取消
            if(row.row_icon === 'el-icon-minus pointer') {
                axios({
                    method: 'post', url: '/ExpenseApplyUTravelV2',
                    data: {
                        ajax: true, act: 'orders_cancel',
                        plat_id: row.plat_id,
                        order_no: row.order_no
                    },
                }).then(response => {
                    let res = response.data;
                    if (res.success) {
                        this.orders_init()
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
            } else if(row.row_icon === 'el-icon-plus pointer') {
                axios({
                    method: 'post', url: '/ExpenseApplyUTravelV2',
                    data: {
                        ajax: true, act: 'orders_add',
                        plat_id: row.plat_id,
                        order_no: row.order_no
                    },
                }).then(response => {
                    let res = response.data;
                    if (res.success) {
                        this.orders_init()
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
            }
        },
        prjRowClass({ row, rowIndex }) {
            // 改变选中的行的样式
            if (this.targetPrj1[rowIndex]) {
                if (row.request_id === this.targetPrj1[rowIndex].request_id) {
                    return 'choose_row_1';
                }
            }
        },
    },
};