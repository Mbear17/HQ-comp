const InsDef2001 = {
    template:`
    <div>
        <app-area-title>选择结算单</app-area-title>
        <el-form class="ml10" :inline="true" label-position="left" :model="searchForm" size="mini">
            <el-form-item label="负责人:">
                <el-input placeholder="请输入负责人" v-model="searchForm.name" @change="searchFormChange" clearable></el-input>
            </el-form-item>
            <el-form-item label="模糊搜索:">
                <el-input placeholder="请输入结算单号/合同名称" v-model="searchForm.contract" @change="searchFormChange" clearable style="width:360px;"></el-input>
            </el-form-item>
            <el-form-item>
                <el-checkbox v-model="searchForm.selected" true-label="T" false-label="F" @change="searchFormChange">包含已申请</el-checkbox>
            </el-form-item>
          <el-form-item>
              <el-button type="primary" size="mini" plain icon="el-icon-search" @click="searchFormChange" round>搜索</el-button>
          </el-form-item>
        </el-form>
        <el-table
                v-loading="tableLoading"
                :data="tableData"
                class="common table_prjs"
                stripe
                border
                style="width: 100%"
                :row-class-name="prjRowClass"
        >
            <template slot="empty">
                <i :class="table_empty_img"></i>
                <p class="table_empty_text">{{dataText}}</p>
            </template>
            <el-table-column :index="index" type="index" width="60" align="center" label="序号" :resizable="false"></el-table-column>
            <el-table-column prop="request_id" label="结算单号" width="200" :show-overflow-tooltip="true" :resizable="false"></el-table-column>
            <el-table-column prop="contract_name" label="合同名称" :show-overflow-tooltip="true" :resizable="false"></el-table-column>
            <el-table-column prop="pay_period" label="结算类型" width="200" :show-overflow-tooltip="true" :resizable="false"></el-table-column>
            <el-table-column prop="" label="经费项目" :show-overflow-tooltip="true" :resizable="false"></el-table-column>
            <el-table-column label="本次结算金额" width="200" align="right" :show-overflow-tooltip="true" :resizable="false">
                <template slot-scope="scope">
                    {{ formatCurrency(scope.row.pay_amt) }}
                </template>
            </el-table-column>
            <el-table-column label="操作" width="110" :resizable="false" align="center">
                <template v-slot="scope">
                    <el-button size="mini" class="disib setting_btn btn_noboder"
                               title="刷新"
                               @click="confirm_refresh()">
                        <i class="el-icon-refresh theme-color"></i>
                    </el-button>
                    <span @click="!isOwnSettlement(scope.row) && confirm_cancel(scope.row)" :title="!isOwnSettlement(scope.row) ? '无权退回他人经办的业务' : ''">
                    <el-button size="mini" class="disib setting_btn btn_noboder"
                               :title="!isOwnSettlement(scope.row) ? '仅当前负责人的结算单可作废退回' : (isRowApplied(scope.row) ? '已申请，不可作废退回' : '作废退回')"
                               :disabled="!isOwnSettlement(scope.row) || isRowApplied(scope.row)"
                               :style="!isOwnSettlement(scope.row) ? {'pointer-events': 'none'} : {}"
                               @click="confirm_cancel(scope.row)">
                        <i class="el-icon-document-delete" :class="{'theme-color': isOwnSettlement(scope.row) && !isRowApplied(scope.row)}" :style="!isOwnSettlement(scope.row) || isRowApplied(scope.row) ? {color: '#c0c4cc'} : {}"></i>
                    </el-button>
                    </span>
                </template>
            </el-table-column>
            <el-table-column label="选择" align="center" width="70" :resizable="false">
                <template slot-scope="scope">
                    <i v-if="scope.row.row_icon === 'el-icon-minus pointer' || !scope.row.apply_id" :class="scope.row.row_icon" @click="choose_prj(scope.row)"></i>
                    <template v-else>
                         <el-tooltip class="item" effect="dark" :content="scope.row.user_id+'-'+scope.row.user_name+'('+scope.row.mobile_number+')'
                         +','+scope.row.apply_id+'('+scope.row.apply_abst+')'" placement="top">
                            <span style="text-decoration: underline;">已申请</span>
                         </el-tooltip>
                    </template>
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
        divider: {
            type: Boolean,
            default: true
        }
    },
    components: {
        'app-area-title': AppAreaTitle,
    },
    data() {
        return {
            first: true,
            currentChargeUid: '',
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

            dataText: "暂无数据",    // 空数据文字
            table_empty_img: "table_empty_img",  // 空数据样式
        };
    },
    created() {
        this.confirm_init()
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


        searchFormChange() {
            this.page_now = 1
            this.confirm_load( () => {
                this.confirm_pagging()
            })
        },
        confirm_init(callback) {
            this.page_now = 1
            this.tableLoading = true
            axios({
                method: 'post', url: '/ExpenseApplyUInsV2',
                data: {
                    ajax: true, act: 'confirm_init',
                },
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    if (this.first) {
                        this.currentChargeUid = String(res.objectMap.charge_uid || '')
                        this.searchForm.name = res.objectMap.charge_uid
                        this.first = false
                    }
                    // 记录选中的值
                    if(res.objectMap.insappList.length > 0) {
                        this.targetPrj1 = res.objectMap.insappList.map(item => ({
                            ...item,
                            row_icon: 'el-icon-minus pointer'
                        }))
                    } else {
                        this.targetPrj1 = []
                    }
                    this.confirm_load( () => {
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
        isOwnSettlement(row) {
            return !!this.currentChargeUid && String(row.charge_uid || '') === this.currentChargeUid
        },
        // 已申请的结算单不允许作废退回（当前选中行属于本单草稿，仍可退回）
        isRowApplied(row) {
            return !!row.apply_id && row.row_icon !== 'el-icon-minus pointer'
        },
        confirm_cancel(row) {
            if (!this.isOwnSettlement(row)) {
                Valert({showClose: true, type: 'warning', msg: '无权退回他人经办的业务'})
                return
            }
            if (this.isRowApplied(row)) {
                Valert({
                    showClose: true,
                    type: 'error',
                    msg: '结算单[' + row.request_id + ']已申请，不可作废退回'
                });
                return
            }
            Vconfirm({
                msg: '确定作废退回该结算单['+row.request_id+']吗？作废退回后需重新在招采系统提结算单。',
                callback: () => {
                    this.tableLoading = true
                    axios({
                        method: 'post', url: '/ExpenseApplyUInsV2',
                        data: {
                            ajax: true, act: 'confirm_cancel',
                            request_id: row.request_id,
                        },
                    }).then(response => {
                        let res = response.data;
                        if (res.success) {
                            this.$message({type: 'success', message: '作废退回成功'})
                            this.searchForm.contract = ''
                            this.page_now = 1
                            this.confirm_load(() => {
                                this.confirm_pagging()
                            })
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
                    }).finally(()=>{
                        this.tableLoading = false
                    });
                }
            })
        },
        // 刷新：同步采购结算数据，成功后按当前搜索条件重新加载表格
        confirm_refresh() {
            this.tableLoading = true
            axios({
                method: 'post', url: '/ExpenseApplyUInsV2',
                data: {
                    ajax: true, act: 'confirm_refresh',
                },
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    this.confirm_load( () => {
                        this.confirm_pagging()
                    })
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
        confirm_load(callback) {
            axios({
                method: 'post', url: '/ExpenseApplyUInsV2',
                data: {
                    ajax: true, act: 'confirm_load',
                    contract: this.searchForm.contract,
                    charge_uid: this.searchForm.name,
                    isApply: this.searchForm.selected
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
        confirm_pagging(callback) {
            axios({
                method: 'post', url: '/ExpenseApplyUInsV2',
                data: {
                    ajax: true, act: 'confirm_pagging',
                    page: this.page_now,
                },
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    const processedData = res.list.map(item => ({
                        ...item,
                        row_icon: 'el-icon-plus pointer'
                    }))
                    // 如果有选中的，放在第一行（过滤掉当前页已有的，避免重复）
                    if (this.targetPrj1.length > 0) {
                        const pageIds = new Set(processedData.map(item => item.request_id))
                        const newSelected = this.targetPrj1.filter(item => !pageIds.has(item.request_id))
                        processedData.unshift(...newSelected);
                    }
                    this.tableData = processedData.map(item=>{return {...item,...item._prop, row_icon: item.row_icon}})
                    this.total = res.pagging[2]
                    this.tableLoading = false
                    // 空页检测：如果当前页无数据且不是第一页，回退到最后有数据的页
                    if(res.list.length === 0 && this.page_now > 1) {
                        this.page_now = Math.ceil(this.total / this.page_size) || 1
                        this.confirm_pagging()
                        return
                    }
                    this.page_now = res.pagging[1]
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
            const row = this.tableData[index]
            // 选中的行（prepend到顶部的）不显示序号
            if (row && row.row_icon === 'el-icon-minus pointer') {
                return ''
            }
            // 计算当前行是第几条数据行（排除选中行）
            let dataRowNum = 0
            for (let i = 0; i <= index; i++) {
                if (this.tableData[i] && this.tableData[i].row_icon !== 'el-icon-minus pointer') {
                    dataRowNum++
                }
            }
            return (this.page_now - 1) * this.page_size + dataRowNum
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
                const prjRequestIds = this.targetPrj1
                    .map(item => item?.request_id)
                    .filter(item => item !== row.request_id)
                let request_ids = prjRequestIds.join(',')
                axios({
                    method: 'post', url: '/ExpenseApplyUInsV2',
                    data: {
                        ajax: true, act: 'confirm_save',
                        request_id: request_ids,
                    },
                }).then(response => {
                    let res = response.data;
                    if (res.success) {
                        this.confirm_init()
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
                const prjRequestIds = this.targetPrj1
                    .map(item => item?.request_id)
                    .filter(id => id)
                prjRequestIds.push(row.request_id)
                let request_ids = prjRequestIds.join(',')
                axios({
                    method: 'post', url: '/ExpenseApplyUInsV2',
                    data: {
                        ajax: true, act: 'confirm_save',
                        request_id: request_ids,
                    },
                }).then(response => {
                    let res = response.data;
                    if (res.success) {
                        this.confirm_init()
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
            if (row.row_icon === 'el-icon-minus pointer' &&
                this.targetPrj1.some(item => item.request_id === row.request_id)) {
                return 'choose_row_1';
            }
        },
    },
};
