const InsDef3005 = {
    template:`
    <div>
        <app-area-title v-if="!detail">选择订单</app-area-title>
        <app-area-title v-if="detail">订单信息</app-area-title>
        <datacheck-alert :msg="datacheck_msg" v-if="!detail"></datacheck-alert>
        <el-alert
            style="margin-bottom: 10px"
            class="alert_primary"
            v-if="!detail"
            title="温馨提示：发票开具存在1~3个工作日延迟，请您将单个行程内所有发票全部开具完成后再提交报销。火车票可修改开票状态，请仔细核对后再操作。将系统未能自动提取的发票，在票据信息板块手动上传。"
            type="warning"
            show-icon
            :closable="false">
        </el-alert>
        <el-form class="ml10" :inline="true" label-position="left" :model="searchForm" size="mini" v-if="!detail">
            <el-form-item v-if="unitCode !== 'CUP'" label="预定人员:">
                <el-input placeholder="请输入预定人员" suffix-icon="el-icon-search" v-model="searchForm.name" @change="searchFormChange"></el-input>
            </el-form-item>
        </el-form>
        <div v-if="unitCode === 'CUP' && selectedApplys !== 'S' && !detail" class="trip-tab-grid" :class="{ 'trip-tab-has-selected': selectedApplys }" ref="tabRefs">
            <div
                v-for="item in applysList"
                :key="item.apply_id"
                class="trip-tab-item"
                :data-tab-id="item.apply_id"
                :class="{ 'trip-tab-active': selectedApplys === item.apply_id, 'trip-tab-pending': selectedApplys === item.apply_id && cardNoOrders }"
                @click="handleTabClick(item.apply_id)"
            >
                <div class="trip-tab-id">{{ item.apply_abst }}</div>
                <div class="trip-tab-abst">{{ item.apply_id }}</div>
                <span v-if="selectedApplys === item.apply_id" class="trip-tab-close" @click.stop="handleTabClose">&times;</span>
            </div>
            <div
                class="trip-tab-item trip-tab-emergency"
                :class="{ 'trip-tab-active': emergencySelected }"
                @click="handleEmergencyToggle"
            >
                <div class="trip-tab-id">紧急行程</div>
                <div class="trip-tab-abst">{{ selectedApplys ? '添加紧急行程合并报销' : '仅选择紧急行程报销' }}</div>
                <span v-if="emergencySelected" class="trip-tab-close" @click.stop="handleEmergencyClose">&times;</span>
            </div>
        </div>
        <div v-if="unitCode === 'CUP' && selectedApplys === 'S' && !detail" class="trip-tab-grid" ref="tabRefs">
            <div class="trip-tab-item trip-tab-active trip-tab-emergency">
                <div class="trip-tab-id">紧急行程</div>
                <div class="trip-tab-abst">仅选择紧急行程报销</div>
                <span class="trip-tab-close" @click.stop="handleEmergencyClose">&times;</span>
            </div>
        </div>
        <template v-if="selectedApplys || emergencySelected || detail || showStdTable">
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
            <el-table-column prop="order_no" label="订单编号" :show-overflow-tooltip="true" :resizable="false">
                <template slot-scope="scope">
                    <el-tag v-if="scope.row.trip_id === ''" type="info" size="mini">紧急行程</el-tag>
                    {{ scope.row.order_no }}
                </template>
            </el-table-column>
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
            <el-table-column label="出行/入住时间" width="200" align="center" :show-overflow-tooltip="true" :resizable="false">
                    <template slot-scope="scope">
                        <template v-if="scope.row.arrival_date">
                            <div>{{ scope.row.arrival_date }}{{ scope.row.departure_date ? ' ~ ' + scope.row.departure_date : '' }}</div>
                            <div v-if="scope.row.departure_date && dateDiffDays(scope.row.arrival_date, scope.row.departure_date) !== null">共{{ dateDiffDays(scope.row.arrival_date, scope.row.departure_date) }}晚</div>
                        </template>
                        <template v-else>{{ scope.row.takeoff_date }}</template>
                    </template>
                </el-table-column>
            <el-table-column prop="order_date" label="订单日期" width="120" align="center" :show-overflow-tooltip="true" :resizable="false"></el-table-column>
            <el-table-column label="金额" align="right" :show-overflow-tooltip="true" :resizable="false">
                <template slot-scope="scope">
                    {{ formatCurrency(Number(scope.row.settle_amtc) + Number(scope.row.settle_amtp)) }}
                </template>
            </el-table-column>
            <el-table-column prop="prj_actstatus" label="经费入账状态" align="center" width="120" :show-overflow-tooltip="true" :resizable="false">
                <template slot-scope="scope">
                    <el-tag v-if="scope.row.prj_actstatus === '0'" type="info" size="medium">待报账</el-tag>
                    <el-tag v-if="scope.row.prj_actstatus === '4'" type="danger" size="medium">无效订单</el-tag>
                    <el-tag v-if="scope.row.prj_actstatus === '6'" type="danger" size="medium">状态异常</el-tag>
                    <el-tag v-if="scope.row.prj_actstatus === '8'" type="success" size="medium">已报销</el-tag>
                    <el-tag v-if="scope.row.prj_actstatus === '9'" type="info" size="medium">无需报销</el-tag>
                </template>
            </el-table-column>
            <el-table-column prop="ticket_status" label="申请开票状态" align="center" width="120" :show-overflow-tooltip="true" :resizable="false">
                <template slot-scope="scope">
                    <el-select v-if="showTicketStatusSelect(scope.row)" :value="String(scope.row.ticket_status)" size="mini" @change="handleTicketStatusChange(scope.row, $event)">
                        <el-option label="未申请" value="0"></el-option>
                        <el-option label="线下开票" value="2"></el-option>
                    </el-select>
                    <template v-else>
                        <el-tag v-if="scope.row.ticket_status === '0'" type="info" size="medium">未申请</el-tag>
                        <el-tag v-if="scope.row.ticket_status === '7'" type="info" size="medium">已申请</el-tag>
                        <el-tag v-if="scope.row.ticket_status === '2'" type="success" size="medium">线下开票</el-tag>
                        <el-tag v-if="scope.row.ticket_status === '8'" type="success" size="medium">已完成</el-tag>
                        <el-tag v-if="scope.row.ticket_status === '6'" type="danger" size="medium">状态异常</el-tag>
                    </template>
                </template>
            </el-table-column>
            <el-table-column label="选择" align="center" width="70" :resizable="false" v-if="!detail">
                <template slot-scope="scope">
                    <i v-if="canToggleRow(scope.row)" :class="scope.row.row_icon" @click="choose_prj(scope.row)"></i>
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
        </template>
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
            selectedApplys: '',
            selectedApplys_prev: '',
            emergencySelected: false,
            _pendingEmergencyCheck: false,
            cardNoOrders: false,
            animating: false,

            dataText: "暂无数据",    // 空数据文字
            table_empty_img: "table_empty_img",  // 空数据样式
        };
    },
    created() {
        loadSysInfo((comJo) => {
            this.unitCode = comJo.unit_code;
        });
        if (this.detail) {
            this.query_load_TravelV2Orders()
        } else {
            this.orders_loadFilter(() => {
                this.orders_init(null, true)
            })
        }
    },
    watch: {
        selectedApplys(newVal, oldVal) {
            if (this.animating) return
            const grid = this.$refs.tabRefs
            if (!grid) return
            const tabs = Array.from(grid.querySelectorAll('.trip-tab-item'))
            if (tabs.length === 0) return

            // 第1帧（同步）：DOM尚未更新，记录当前位置
            const initialRects = {}
            tabs.forEach(tab => {
                const id = tab.getAttribute('data-tab-id')
                const r = tab.getBoundingClientRect()
                initialRects[id] = { left: r.left, top: r.top }
            })

            // 等Vue更新DOM + 浏览器完成布局后，测量终态位置
            this.$nextTick(() => {
                requestAnimationFrame(() => {
                    // 计算每个选项卡的位移差
                    const deltas = []
                    tabs.forEach(tab => {
                        const id = tab.getAttribute('data-tab-id')
                        const r = tab.getBoundingClientRect()
                        const dx = r.left - initialRects[id].left
                        const dy = r.top - initialRects[id].top
                        deltas.push({ tab, dx, dy })
                    })

                    // 如果没有位移，不需要动画
                    if (!deltas.some(d => Math.abs(d.dx) > 1 || Math.abs(d.dy) > 1)) return

                    this.animating = true

                    // Invert：用transform让所有选项卡视觉上回到原位
                    deltas.forEach(({ tab, dx, dy }) => {
                        if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return
                        tab.style.transform = `translate(${ -dx }px, ${ -dy }px)`
                        tab.style.transition = 'none'
                    })

                    // Play：下一帧移除transform，触发transition平滑滑到目标
                    requestAnimationFrame(() => {
                        deltas.forEach(({ tab, dx, dy }) => {
                            if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return
                            tab.style.transition = 'transform 0.3s ease'
                            tab.style.transform = ''
                        })

                        setTimeout(() => {
                            this.animating = false
                            tabs.forEach(tab => {
                                tab.style.transition = ''
                                tab.style.transform = ''
                            })
                        }, 350)
                    })
                })
            })
        }
    },
    computed: {
        selectedApplyAbst() {
            const item = this.applysList.find(a => a.apply_id === this.selectedApplys)
            return item ? item.apply_abst : ''
        },
        // 标准版（非 CUP）：没有行程卡片，表格直接展示全部可添加订单
        showStdTable() {
            return this.unitCode !== '' && this.unitCode !== 'CUP'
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
        handleTabClick(newVal) {
            if (this.selectedApplys === newVal) return
            // 如果之前选的是紧急行程独立模式(S)，先取消紧急行程
            if (this.selectedApplys_prev === 'S') {
                this.emergencySelected = false
            }
            if (this.selectedApplys_prev && this.selectedApplys_prev !== newVal) {
                this.orders_cancel_apply(this.selectedApplys_prev, () => {
                    this.orders_add_apply(newVal)
                })
            }
            if (newVal && newVal !== this.selectedApplys_prev && !this.selectedApplys_prev) {
                this.orders_add_apply(newVal)
            }
            this.selectedApplys = newVal
            this.selectedApplys_prev = newVal
        },
        handleTabClose() {
            this.orders_cancel_apply(this.selectedApplys, () => {
                this.cardNoOrders = false
                this.selectedApplys = ''
                this.selectedApplys_prev = ''
                if (this.emergencySelected) {
                    this.orders_cancel_apply('S', () => {
                        this.emergencySelected = false
                        this.tableData = []
                        this.total = 0
                    })
                } else {
                    this.tableData = []
                    this.total = 0
                }
            })
        },
        handleEmergencyToggle() {
            if (this.emergencySelected) return
            this.emergencySelected = true
            this._pendingEmergencyCheck = true
            if (!this.selectedApplys) {
                this.selectedApplys = 'S'
            }
            // 调用init加载数据，_pendingEmergencyCheck保护emergencySelected不被覆盖
            this.orders_init()
        },
        handleEmergencyClose() {
            // 取消所有已选中的紧急订单（通过choose_prj的方式）
            const emergencyRows = this.tableData.filter(r => !r.trip_id && r.row_icon === 'el-icon-minus pointer')
            if (emergencyRows.length > 0) {
                let remaining = emergencyRows.length
                emergencyRows.forEach(row => {
                    axios({
                        method: 'post', url: '/ExpenseApplyUTravelV2',
                        data: {
                            ajax: true, act: 'orders_cancel',
                            plat_id: row.plat_id,
                            order_no: row.order_no
                        },
                    }).then(response => {
                        remaining--
                        if (remaining === 0) {
                            this.afterEmergencyCancel()
                        }
                    }).catch(() => {
                        remaining--
                        if (remaining === 0) {
                            this.afterEmergencyCancel()
                        }
                    })
                })
            } else {
                this.afterEmergencyCancel()
            }
        },
        afterEmergencyCancel() {
            this.emergencySelected = false
            if (this.selectedApplys === 'S') {
                this.cardNoOrders = false
                this.selectedApplys = ''
                this.selectedApplys_prev = ''
                this.tableData = []
                this.total = 0
                this.callParentFunc()
            } else if (this.selectedApplys) {
                this.orders_init()
                this.callParentFunc()
            } else {
                this.tableData = []
                this.total = 0
                this.callParentFunc()
            }
        },
        handleApplysChange(newVal) {
            // 单选模式：如果之前有值且新值不同，则取消之前的值并添加新值
            if (this.selectedApplys_prev && this.selectedApplys_prev !== newVal) {
                this.orders_cancel_apply(this.selectedApplys_prev, () => {
                    if (newVal) {
                        this.orders_add_apply(newVal)
                    }
                })
            }
            if (newVal && newVal !== this.selectedApplys_prev && !this.selectedApplys_prev) {
                this.orders_add_apply(newVal)
            }
            this.selectedApplys_prev = newVal
        },
        orders_add_apply(apply_id) {
            axios({
                method: 'post', url: '/ExpenseApplyUTravelV2',
                data: {
                    ajax: true, act: 'orders_add',
                    plat_id: 'ctrip',
                    trip_id: apply_id
                },
            }).then(response => {
                let res = response.data;
                this.orders_init()
                this.orders_datacheck()
                if (res.success) {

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
        orders_cancel_apply(apply_id, callback) {
            axios({
                method: 'post', url: '/ExpenseApplyUTravelV2',
                data: {
                    ajax: true, act: 'orders_cancel',
                    plat_id: 'ctrip',
                    trip_id: apply_id
                },
            }).then(response => {
                let res = response.data;
                this.orders_datacheck()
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
                    this.tableData = res.objectMap.orders.map(item => ({
                        ...item,
                        ...item._prop
                    }))
                }else{
                    Valert({msg:res.message});
                }
            }).catch(error=> {
                Valert({msg:error});
            })
        },
        orders_init(callback, initPage) {
            this.tableLoading = true
            axios({
                method: 'post', url: '/ExpenseApplyUTravelV2',
                data: {
                    ajax: true, act: 'orders_init',
                },
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    const orders = res.objectMap.orders || []
                    // 通过trip_id是否为空判断紧急行程是否已选中
                    // 用户刚点击紧急行程时不要覆盖
                    if (!this._pendingEmergencyCheck) {
                        this.emergencySelected = orders.some(o => !o.trip_id)
                    }
                    // 记录非紧急行程的选中值
                    const normalOrders = orders.filter(o => o.trip_id)
                    if(normalOrders.length > 0) {
                        this.cardNoOrders = false
                        this.targetPrj1 = normalOrders.map(item => ({
                            ...item,
                            prj_actstatus: '0',
                            row_icon: 'el-icon-minus pointer'
                        }))
                        this.selectedApplys = this.targetPrj1[0].trip_id
                        this.selectedApplys_prev = this.targetPrj1[0].trip_id
                    } else if (this.emergencySelected) {
                        this.cardNoOrders = false
                        // 只有紧急行程，没有普通行程
                        this.targetPrj1 = []
                        this.selectedApplys = 'S'
                        this.selectedApplys_prev = 'S'
                    } else {
                        this.targetPrj1 = []
                        if (this.selectedApplys) {
                            // 用户已选中卡片但无已选订单 → 保留选中状态，表格继续显示
                            this.cardNoOrders = true
                        } else {
                            this.cardNoOrders = false
                            this.selectedApplys = ''
                            this.selectedApplys_prev = ''
                        }
                    }
                    if (this.selectedApplys || this.emergencySelected) {
                        this.orders_load(() => {
                            this.orders_pagging()
                        })
                    } else if (!initPage || this.unitCode !== 'CUP') {
                        // 标准版（非 CUP）无行程卡片：首次进入也直接加载表格，用户自行选择添加订单
                        this.orders_load(() => {
                            this.orders_pagging()
                        })
                    } else {
                        this.tableLoading = false
                    }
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
                    plat_id: 'ctrip',
                    // 标准版（非 CUP）无行程过滤，加载全部可添加订单；CUP 按选中行程加载
                    trip_id: this.unitCode === 'CUP' ? this.selectedApplys : '',
                    includeSFlag: this.emergencySelected ? 'T' : 'F'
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
                    // 紧急行程选中但数据中无紧急行程时提示
                    if (this._pendingEmergencyCheck) {
                        this._pendingEmergencyCheck = false
                        if (!this.tableData.some(item => !item.trip_id)) {
                            this.emergencySelected = false
                            Valert({ showClose: true, type: 'warning', msg: '当前无紧急行程信息' })
                        }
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
        // 火车票订单(order_type=32)且未被添加时，申请开票状态列显示选择框
        showTicketStatusSelect(row) {
            if (String(row.order_type) !== '32') return false
            if (row.row_icon !== 'el-icon-plus pointer') return false
            const status = String(row.ticket_status)
            return status === '0' || status === '2'
        },
        // 选择列图标：火车票订单改线下开票后可添加，已添加的始终可取消；其余维持原逻辑
        canToggleRow(row) {
            // 标准版（非 CUP）直接展示全部订单，每行都可选择添加/取消
            if (this.unitCode !== 'CUP') return true
            if (String(row.order_type) === '32') {
                if (row.row_icon === 'el-icon-minus pointer' && (String(row.ticket_status) === '2')) return true
                if (String(row.ticket_status) === '2') return true
                return row.trip_id === '' && row.ticket_status === '8'
            }
            return row.trip_id === '' && (row.ticket_status === '8' || row.ticket_status === '2')
        },
        // 修改火车票订单开票状态(未申请/线下开票)
        handleTicketStatusChange(row, val) {
            axios({
                method: 'post', url: '/ExpenseApplyUTravelV2',
                data: {
                    ajax: true, act: 'orders_ticket_offline',
                    plat_id: row.plat_id,
                    order_no: row.order_no,
                    ticket_status: val
                },
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    this.orders_init()
                    this.orders_datacheck()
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
        orders_datacheck() {
            axios({
                method: 'post', url: '/ExpenseApplyUTravelV2',
                data: {
                    ajax: true, act: 'orders_datacheck'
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
    },
};