const InsDef4101 = {
    template:/*html*/
    `
    <div>
        <app-area-title v-if="!detail">选择开票内容</app-area-title>
        <app-area-title v-else>开票内容信息</app-area-title>
        <datacheck-alert :msg="datacheck_msg" v-if="!detail"></datacheck-alert>

        <!-- 上部：开票部门 + 开票内容 -->
        <div class="ins-inv-top">
            <!-- 左侧：开票部门 -->
            <div class="ins-inv-dept">
                <div class="ins-inv-dept-hd">
                    <i class="el-icon-office-building"></i>
                    <span>开票部门</span>
                </div>
                <div
                    class="ins-inv-dept-item"
                    :class="{ 'ins-inv-dept-on': selectedDept === '' }"
                    @click="selectDept('')"
                >
                    <span>所有部门</span>
                    <span class="ins-inv-dept-num">共{{ totalDeptCount }}项</span>
                </div>
                <div
                    v-for="dept in deptList"
                    :key="dept.dpt_code"
                    class="ins-inv-dept-item"
                    :class="{ 'ins-inv-dept-on': selectedDept === dept.dpt_code }"
                    @click="selectDept(dept.dpt_code)"
                >
                    <span>{{ dept.dpt_name }}</span>
                    <span class="ins-inv-dept-num">{{ dept.count }}项</span>
                </div>
            </div>

            <!-- 右侧：开票内容 -->
            <div class="ins-inv-right">
                <!-- 搜索 + 已选提示 -->
                <div class="ins-inv-search" v-if="!detail">
                    <el-input
                        v-model="searchKeyword"
                        placeholder="请输入开票内容搜索"
                        suffix-icon="el-icon-search"
                        size="mini"
                        style="width: 240px;"
                    ></el-input>
                    <span class="ins-inv-selected-tip" v-if="selectedName">
                        已选：{{ selectedName }}
                    </span>
                </div>
                <div class="ins-inv-search" v-else>
                    <span class="ins-inv-selected-tip" v-if="selectedName">
                        已选：{{ selectedName }}
                    </span>
                </div>

                <!-- 开票内容卡片网格 -->
                <div class="ins-inv-cards" v-loading="initLoading || invBusy">
                    <div
                        v-for="item in filteredCardList"
                        :key="cardKey(item)"
                        class="ins-inv-card"
                        :class="{ 'ins-inv-card-on': isCardSelected(item) }"
                        @click="toggleCard(item)"
                        @mouseenter="checkOverflow($event, item)"
                        @mouseleave="clearOverflow(item)"
                    >
                        <el-tooltip :disabled="!overflowMap[cardKey(item)]" :content="cardName(item) + '——' + item._prop.taxrate + '%'" placement="top" effect="light">
                            <span class="ins-inv-card-text">{{ cardName(item) }}——{{ item._prop.taxrate }}%</span>
                        </el-tooltip>
                        <i v-if="isCardSelected(item)" class="el-icon-success ins-inv-card-ck"></i>
                    </div>
                    <div v-if="!initLoading && filteredCardList.length === 0" class="ins-inv-nodata">
                        暂无匹配的开票内容
                    </div>
                </div>
            </div>
        </div>
        <expense-apply-fund v-if="!detail" ref="fundList" :prj_codedef="curPrjCodedef" :manual-load="true">
        </expense-apply-fund>

        <!-- 下部：经费项目 -->
<!--        <div class="ins-inv-bottom">-->
<!--            <el-form :inline="true" :model="fundForm" size="mini" class="ml10">-->
<!--                <el-form-item label="经费项目:">-->
<!--                    <el-input v-model="fundForm.vague" placeholder="请输入经费代码或名称查询" clearable-->
<!--                        @keydown.enter.native="fundLoad('T')">-->
<!--                        <i slot="suffix" class="el-input__icon el-icon-search pointer theme-color" @click="fundLoad('T')"></i>-->
<!--                    </el-input>-->
<!--                </el-form-item>-->
<!--                <el-form-item>-->
<!--                    <el-checkbox v-model="fundForm.bal" true-label="T" false-label="F" @change="fundLoad('T')">包含余额为零</el-checkbox>-->
<!--                    <el-checkbox v-model="fundForm.susp" true-label="T" false-label="F" @change="fundLoad('T')">包含已封存项目</el-checkbox>-->
<!--                </el-form-item>-->
<!--            </el-form>-->
<!--            <el-table-->
<!--                    v-loading="fundLoading"-->
<!--                    :data="fundTableData"-->
<!--                    class="common"-->
<!--                    stripe border-->
<!--                    style="width: 100%"-->
<!--                    :row-class-name="fundRowClass"-->
<!--            >-->
<!--                <template slot="empty">-->
<!--                    <i :class="table_empty_img"></i>-->
<!--                    <p class="table_empty_text">{{dataText}}</p>-->
<!--                </template>-->
<!--                <el-table-column prop="ind" width="60" align="center" label="序号" :resizable="false"></el-table-column>-->
<!--                <el-table-column prop="prj_code" label="经费项目代码" width="130" :show-overflow-tooltip="true" :resizable="false"></el-table-column>-->
<!--                <el-table-column prop="prj_name" label="经费项目名称" :show-overflow-tooltip="true" :resizable="false"></el-table-column>-->
<!--                <el-table-column prop="_prop.fzr" label="负责人" width="170" :show-overflow-tooltip="true" :resizable="false"></el-table-column>-->
<!--                <el-table-column label="结题日期" width="120" align="center" :show-overflow-tooltip="true" :resizable="false">-->
<!--                    <template slot-scope="scope">-->
<!--                        {{ (scope.row._prop && scope.row._prop.close_date) || '-' }}-->
<!--                    </template>-->
<!--                </el-table-column>-->
<!--                <el-table-column prop="balance_val" label="经费余额(元)" width="120" align="right" :show-overflow-tooltip="true" :resizable="false">-->
<!--                    <template slot-scope="scope">-->
<!--                        {{ formatCurrency(scope.row.balance_val) }}-->
<!--                    </template>-->
<!--                </el-table-column>-->
<!--                <el-table-column prop="statusCN" label="状态" width="70" align="center" :resizable="false">-->
<!--                    <template slot-scope="scope">-->
<!--                        {{ scope.row.statusCN || '-' }}-->
<!--                    </template>-->
<!--                </el-table-column>-->
<!--                <el-table-column label="预算" align="center" width="70" :resizable="false">-->
<!--                    <template slot-scope="scope">-->
<!--                        <i v-if="scope.row.isBudget" class="el-icon-s-management theme-color pointer" title="查看项目预算" @click="handleShowBudget(scope.row)"></i>-->
<!--                        <i v-else class="el-icon-s-management" style="color: #ccc; cursor: default;" title="该笔经费暂无项目预算"></i>-->
<!--                    </template>-->
<!--                </el-table-column>-->
<!--                <el-table-column label="选择" align="center" width="60" :resizable="false">-->
<!--                    <template slot-scope="scope">-->
<!--                        <i :class="scope.row.isChoosed ? 'el-icon-minus pointer' : 'el-icon-plus pointer'" class="theme-color" @click="handleChoose(scope.row)"></i>-->
<!--                    </template>-->
<!--                </el-table-column>-->
<!--            </el-table>-->
<!--            &lt;!&ndash;分页&ndash;&gt;-->
<!--            <el-pagination-->
<!--                    @current-change="handleCurrentChange"-->
<!--                    :current-page="currentPage"-->
<!--                    :page-size="fundPage[0]"-->
<!--                    layout="prev, pager, next"-->
<!--                    :total="fundPage[2]"-->
<!--                    style="text-align: right; margin-top: 5px;">-->
<!--            </el-pagination>-->
<!--        </div>-->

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
        "expense-apply-fund": CptExpenseApplyFund,          // 经费项目（expense-apply-fund.js，支持prj_codedef过滤）
    },
    data() {
        return {
            // 开票内容
            selectedDept: '',
            searchKeyword: '',
            overflowMap: {},

            initLoading: false,
            invBusy: false,        // 卡片选择/取消请求进行中，忽略重复点击
            initSeq: 0,
            allCardList: [],       // 全部开票内容卡片（UBP_inv_departs）
            deptGroupMap: {},      // { dpt_code: { dpt_name, count } }
            curInvTypeNo: '',      // 当前已选 inv_type_no（来自 invDpt）
            curGoodsTaxno: '',     // 当前已选 goods_taxno（来自 invDpt）
            curDptCode: '',        // 当前已选部门编码
            curCatalogNo: '',      // 当前已选业务大类
            curPrjCodedef: '',     // 当前已选 prj_codedef（传给 fund_load）
            curProject: [],        // 已选经费项目（invDpt_init 返回的 project）

            // 经费项目
            fundForm: { vague: '', bal: 'F', susp: 'F' },
            fundLoading: false,
            fundTableData: [],
            notChecked: [],
            prjsChecked: [],
            fundPage: [10, 1, 0],
            currentPage: 1,
            vApplyId: '',

            dataText: "暂无数据",
            table_empty_img: "table_empty_img",
        };
    },
    computed: {
        deptList() {
            var map = this.deptGroupMap
            var arr = []
            for (var code in map) {
                arr.push({ dpt_code: code, dpt_name: map[code].dpt_name, count: map[code].count })
            }
            return arr
        },
        totalDeptCount() {
            return this.allCardList.length
        },
        filteredCardList() {
            var list = this.allCardList
            if (this.selectedDept) {
                list = list.filter(function(item){ return item.dpt_code === this.selectedDept }.bind(this))
            }
            if (this.searchKeyword) {
                var kw = this.searchKeyword.toLowerCase()
                list = list.filter(function(item){ return this.cardName(item).toLowerCase().indexOf(kw) > -1 }.bind(this))
            }
            return list
        },
        selectedName() {
            if (!this.curGoodsTaxno && !this.curDptCode) return ''
            var item = this.findSelectedCard()
            return item ? (this.cardName(item) + '——' + item._prop.taxrate + '%') : ''
        },
    },
    created() {
        if (this.detail) {
            this.query_load_UBankArrV2InvDpt()
        } else {
            this.initWithFundLink()
        }
    },
    methods: {
        // 查看模式下的load（ExpenseApplyUQuery）
        query_load_UBankArrV2InvDpt() {
            this.initLoading = true
            axios({
                method: 'post', url: '/ExpenseApplyUQuery',
                data: {
                    ajax: true, act: 'query_load_UBankArrV2InvDpt',
                    applyId: this.apply_id
                }
            }).then(response => {
                let resp = response.data;
                if (resp.success) {
                    this.parseInvDptResp(resp)
                } else {
                    Valert({ msg: resp.message });
                }
                this.initLoading = false
            }).catch(error => {
                this.initLoading = false
                Valert({ msg: error });
            })
        },
        // 初始化开票内容；经费项目由本组件通过 fundReload 统一驱动（manualLoad）
        initWithFundLink() {
            var self = this
            this.invDptInit(function() {
                self.$nextTick(function() {
                    // $nextTick 确保 prj_codedef prop 已更新；无论有无已选卡片都重查一次
                    if (self.$refs.fundList) {
                        self.$refs.fundList.fundReload()
                    }
                })
            })
        },
        // 加载组件信息函数名固定为load
        load() {
            if (this.detail) {
                this.query_load_UBankArrV2InvDpt()
            } else {
                this.initWithFundLink()
            }
        },
        // 保存组件信息函数名固定为save(如果有)
        save() {
            console.log('save');
        },
        // 告诉父组件需要刷新，写法固定
        callParentFunc() {
            this.$emit("re-load", "");
        },

        // ========== 开票内容 ==========

        // 初始化：加载部门+卡片+已选状态
        invDptInit(callback) {
            var self = this
            var seq = ++this.initSeq
            this.initLoading = true
            axios({
                method: 'post', url: '/ExpenseApplyUBankArrV2',
                data: { ajax: true, act: 'invDpt_init' }
            }).then(function(response) {
                if (seq !== self.initSeq) return // 过期响应丢弃
                var resp = response.data;
                if (resp.success) {
                    self.parseInvDptResp(resp)
                } else {
                    Valert({ showClose: true, type: 'error', msg: resp.message });
                }
                self.initLoading = false
                self.invBusy = false
                callback && callback()
            }).catch(function(error) {
                if (seq !== self.initSeq) return
                self.initLoading = false
                self.invBusy = false
                Valert({ msg: error });
            });
        },
        // 解析 invDpt_init / query_load_UBankArrV2InvDpt 响应
        parseInvDptResp(resp) {
            // invDptsMap: { dpt_code: [UBP_inv_departs, ...] }
            var map = resp.objectMap.invDptsMap || {}
            var arr = []
            var deptMap = {}
            for (var key in map) {
                var list = map[key] || []
                for (var i = 0; i < list.length; i++) {
                    var item = list[i]
                    arr.push(item)
                    var dptCode = item.dpt_code
                    var dptName = (item._prop && item._prop.dpt_name) || dptCode
                    if (!deptMap[dptCode]) {
                        deptMap[dptCode] = { dpt_name: dptName, count: 0 }
                    }
                    deptMap[dptCode].count++
                }
            }
            this.allCardList = arr
            this.deptGroupMap = deptMap
            // 已选开票内容：后端返回 invDpt 对象（UBP_inv_departs）
            var invDpt = resp.objectMap.invDpt || {}
            this.curInvTypeNo = invDpt.inv_type_no || ''
            this.curGoodsTaxno = invDpt.goods_taxno || ''
            this.curDptCode = invDpt.dpt_code || ''
            this.curCatalogNo = invDpt.catalog_no || ''
            // 未选中时 invDpt 为空对象，prj_codedef 一并清空
            this.curPrjCodedef = invDpt.prj_codedef || ''
            if (!this.curGoodsTaxno && !this.curDptCode) {
                this.curInvTypeNo = ''
                this.curGoodsTaxno = ''
                this.curDptCode = ''
                this.curCatalogNo = ''
                this.curPrjCodedef = ''
            }
            // 已选经费项目
            this.curProject = resp.objectMap.project || []
        },
        cardName(item) {
            return item.catalog_name || (item._prop && item._prop.goods_name) || item.goods_taxno
        },
        // 卡片唯一标识：部门编码 + 业务类型序号（多个部门/业务可共用 goods_taxno）
        cardKey(item) {
            return (item.dpt_code || '') + '_' + (item.catalog_no || '')
        },
        findSelectedCard() {
            var useComposite = !!(this.curDptCode || this.curCatalogNo)
            for (var i = 0; i < this.allCardList.length; i++) {
                var item = this.allCardList[i]
                if (useComposite) {
                    if (this.curDptCode === item.dpt_code && this.curCatalogNo === item.catalog_no) {
                        return item
                    }
                } else if (this.curGoodsTaxno && this.curGoodsTaxno === item.goods_taxno) {
                    return item
                }
            }
            return null
        },
        selectDept(dptCode) {
            this.selectedDept = dptCode
        },
        isCardSelected(item) {
            // 优先按 部门+业务大类 匹配；无值时退回 goods_taxno
            if (this.curDptCode || this.curCatalogNo) {
                return this.curDptCode === item.dpt_code && this.curCatalogNo === item.catalog_no
            }
            return !!this.curGoodsTaxno && this.curGoodsTaxno === item.goods_taxno
        },
        toggleCard(item) {
            // 查看模式不可切换；请求进行中忽略连续点击，避免并发请求
            if (this.detail || this.invBusy) return
            if (this.isCardSelected(item)) {
                // 取消选择
                this.invDptDel(item)
            } else {
                // 选择
                this.invDptSave(item)
            }
        },
        // 选择开票内容
        invDptSave(item) {
            if (this.invBusy) return
            this.invBusy = true
            axios({
                method: 'post', url: '/ExpenseApplyUBankArrV2',
                data: {
                    ajax: true, act: 'invDpt_save',
                    dpt_code: item.dpt_code || '',
                    catalog_no: item.catalog_no || '',
                    inv_type_no: item.inv_type_no || '',
                    goods_taxno: item.goods_taxno || ''
                }
            }).then(function(response) {
                var resp = response.data;
                if (resp.success) {
                    var self = this
                    // 重新加载开票内容及已选状态；$nextTick 确保新的 prj_codedef 已传到经费组件 prop
                    this.invDptInit(function() {
                        self.$nextTick(function() {
                            if (self.$refs.fundList) self.$refs.fundList.fundReload()
                        })
                    })
                } else {
                    this.invBusy = false
                    Valert({ showClose: true, type: 'error', msg: resp.message });
                }
            }.bind(this)).catch(function(error) {
                this.invBusy = false
                Valert({ msg: error });
            }.bind(this));
        },
        // 取消开票内容
        invDptDel(item) {
            if (this.invBusy) return
            this.invBusy = true
            axios({
                method: 'post', url: '/ExpenseApplyUBankArrV2',
                data: {
                    ajax: true, act: 'invDpt_del',
                    inv_type_no: item.inv_type_no,
                    goods_taxno: item.goods_taxno
                }
            }).then(function(response) {
                var resp = response.data;
                if (resp.success) {
                    var self = this
                    // 先清空已选经费项目（fund_save 传 prjCodes=''）
                    this.$refs.fundList.fundClearChecked(function() {
                        // 再重新加载开票内容；$nextTick 确保新的 prj_codedef 已传到经费组件 prop
                        self.invDptInit(function() {
                            self.$nextTick(function() {
                                if (self.$refs.fundList) self.$refs.fundList.fundReload()
                            })
                        })
                    }, function() {
                        // 清空经费项目失败时也要释放点击锁
                        self.invBusy = false
                    })
                } else {
                    this.invBusy = false
                    Valert({ showClose: true, type: 'error', msg: resp.message });
                }
            }.bind(this)).catch(function(error) {
                this.invBusy = false
                Valert({ msg: error });
            }.bind(this));
        },
        checkOverflow(e, item) {
            var self = this
            var el = e.currentTarget
            self._hoverTimer = setTimeout(function() {
                var textEl = el.querySelector('.ins-inv-card-text')
                if (textEl) {
                    self.$set(self.overflowMap, self.cardKey(item), textEl.scrollHeight > textEl.clientHeight)
                }
            }, 100)
        },
        clearOverflow(item) {
            if (this._hoverTimer) { clearTimeout(this._hoverTimer); this._hoverTimer = null }
            this.$set(this.overflowMap, this.cardKey(item), false)
        },

        // ========== 经费项目 ==========

        // 已选项目初始化
        // fundInit(callback) {
        //     axios({
        //         method: 'post', url: '/ExpenseApply',
        //         data: { ajax: true, act: 'fund_init' },
        //     }).then(function(response) {
        //         var resp = response.data;
        //         if (resp.success) {
        //             this.prjsChecked = [];
        //             for (var i = 0; i < resp.objectMap.prjDtls.length; i++) {
        //                 var prjDtl = resp.objectMap.prjDtls[i];
        //                 if (!prjDtl._prop) prjDtl._prop = {};
        //                 if (!prjDtl.prjGrant0) prjDtl.prjGrant0 = {};
        //                 prjDtl.statusCN = prjDtl.prjGrant0.statusCN || '';
        //                 prjDtl._prop.close_date = (prjDtl.prjGrant0._prop && prjDtl.prjGrant0._prop.close_date) || '';
        //                 prjDtl._prop.grantAuth = (prjDtl.prjGrant0._prop && prjDtl.prjGrant0._prop.grantAuth) || false;
        //                 this.prjsChecked.push(prjDtl);
        //             }
        //             this.vApplyId = resp.objectMap.vApplyId || '';
        //             callback && callback(resp.objectMap);
        //         } else {
        //             Valert({ showClose: true, type: 'error', msg: resp.message });
        //         }
        //     }.bind(this)).catch(function(error) {
        //         Valert({ msg: error });
        //     });
        // },
        // // 加载经费项目列表（带 prj_codedef 参数）
        // fundLoad(flag) {
        //     this.fundLoading = true
        //     var params = {
        //         ajax: true, act: 'fund_load', repeat: 'T',
        //         vague: this.fundForm.vague,
        //         bal: this.fundForm.bal,
        //         susp: this.fundForm.susp
        //     }
        //     if (this.curPrjCodedef) {
        //         params.prj_codedef = this.curPrjCodedef
        //     }
        //     axios({
        //         method: 'post', url: '/ExpenseApply',
        //         data: params,
        //     }).then(function(response) {
        //         var resp = response.data;
        //         if (resp.success) {
        //             if (flag === 'T') {
        //                 this.currentPage = 1;
        //             }
        //             this.fundDataDiff(resp);
        //         } else {
        //             Valert({ showClose: true, type: 'error', msg: resp.message });
        //         }
        //         this.fundLoading = false
        //     }.bind(this)).catch(function(error) {
        //         this.fundLoading = false
        //         Valert({ msg: error });
        //     });
        // },
        // // 分页
        // handleCurrentChange(page) {
        //     this.currentPage = page || this.currentPage
        //     axios({
        //         method: 'post', url: '/ExpenseApply',
        //         data: { ajax: true, act: 'fund_pagging', page: this.currentPage },
        //     }).then(function(response) {
        //         var resp = response.data;
        //         if (resp.success) {
        //             this.fundDataDiff(resp);
        //         } else {
        //             Valert({ showClose: true, type: 'error', msg: resp.message });
        //         }
        //     }.bind(this)).catch(function(error) {
        //         Valert({ msg: error });
        //     });
        // },
        // // 处理已选/备选数据
        // fundDataDiff(resp) {
        //     this.notChecked = [];
        //     var checkedMap = {};
        //     for (var k = 0; k < this.prjsChecked.length; k++) {
        //         checkedMap[this.prjsChecked[k].prj_code] = true;
        //     }
        //     var page = this.fundPage[0];
        //     var curpage = this.currentPage;
        //     var i = (curpage - 1) * page + 1;
        //     for (var j = 0; j < resp.list.length; j++) {
        //         var item = resp.list[j];
        //         if (!checkedMap[item.prj_code]) {
        //             item.ind = i++;
        //             this.notChecked.push(item);
        //         }
        //         item.isBudget = !(!item.subitem_mode || item.subitem_mode !== 'N' || !item.balance_val);
        //         item.isChoosed = !!checkedMap[item.prj_code];
        //     }
        //     this.concatFundData();
        //     this.fundPage = resp.pagging;
        // },
        // // 合并表格数据：已选在上，备选在下
        // concatFundData() {
        //     var tableData = [];
        //     for (var i = 0; i < this.prjsChecked.length; i++) {
        //         var item = this.prjsChecked[i];
        //         var isBudget = !(!item.prjGrant0.subitem_mode || item.prjGrant0.subitem_mode !== 'N' || !item.prjGrant0.balance_val);
        //         tableData.push({
        //             prj_code: item.prj_code,
        //             prj_name: item.prj_name,
        //             balance_val: item.prjGrant0.balance_val,
        //             statusCN: item.statusCN,
        //             _prop: {
        //                 grantAuth: (item._prop ? item._prop.grantAuth : false),
        //                 fzr: item.prj_charge,
        //                 close_date: (item._prop ? item._prop.close_date : '')
        //             },
        //             isChoosed: true,
        //             isBudget: isBudget
        //         });
        //     }
        //     for (var j = 0; j < this.notChecked.length; j++) {
        //         tableData.push(this.notChecked[j]);
        //     }
        //     this.fundTableData = tableData;
        //     if (this.fundTableData.length === 0) {
        //         this.dataText = "暂无数据";
        //         this.table_empty_img = 'table_empty_img';
        //     }
        // },
        // // 选择/取消项目
        // handleChoose(obj) {
        //     var reqPrjsChecked = [];
        //     var reqNotChecked = [];
        //     if (obj.isChoosed) {
        //         for (var j = 0; j < this.prjsChecked.length; j++) {
        //             if (this.prjsChecked[j].prj_code !== obj.prj_code) {
        //                 reqPrjsChecked.push(this.prjsChecked[j]);
        //             }
        //         }
        //         reqNotChecked = this.notChecked.concat([obj]);
        //     } else {
        //         reqPrjsChecked = this.prjsChecked.concat([{
        //             prj_code: obj.prj_code,
        //             prj_name: obj.prj_name,
        //             prj_charge: (obj._prop && obj._prop.fzr) || '-',
        //             statusCN: obj.statusCN,
        //             _prop: { close_date: (obj._prop && obj._prop.close_date), grantAuth: (obj._prop && obj._prop.grantAuth) },
        //             prjGrant0: { subitem_mode: obj.subitem_mode, balance_val: obj.balance_val }
        //         }]);
        //         reqNotChecked = [];
        //         for (var k = 0; k < this.notChecked.length; k++) {
        //             if (this.notChecked[k].prj_code !== obj.prj_code) {
        //                 reqNotChecked.push(this.notChecked[k]);
        //             }
        //         }
        //     }
        //     this.prjsChecked = reqPrjsChecked;
        //     this.notChecked = reqNotChecked;
        //     this.fundSave();
        // },
        // // 保存经费项目选择
        // fundSave(callback) {
        //     var codes = this.prjsChecked.map(function(item){ return item.prj_code });
        //     axios({
        //         method: 'post', url: '/ExpenseApply',
        //         data: { ajax: true, act: 'fund_save', prjCodes: codes.join(','), vApplyId: this.vApplyId },
        //     }).then(function(response) {
        //         var resp = response.data;
        //         if (resp.success) {
        //             this.concatFundData();
        //             this.callParentFunc();
        //             callback && callback();
        //         } else {
        //             Valert({ showClose: true, type: 'error', msg: resp.message });
        //         }
        //     }.bind(this)).catch(function(error) {
        //         Valert({ msg: error });
        //     });
        // },
        // // 查看预算
        // handleShowBudget(row) {
        //     console.log('查看预算:', row.prj_code);
        // },
        // fundRowClass({ row, rowIndex }) {
        //     if (row.isChoosed) {
        //         return 'choose_row_1';
        //     }
        // },
    },
};
