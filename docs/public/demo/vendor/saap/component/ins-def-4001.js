const InsDef4001 = {
    template:`
    <div>
        <app-area-title v-if="!detail">选择到款信息</app-area-title>
        <app-area-title v-else>到款信息</app-area-title>
        <div class="amt_box" v-if="!detail">
            <span class="title">到款总金额:</span>
            <span class="amt">￥{{ formatCurrency(totalAmt) }}</span>
        </div>
        <div class="title_line" v-if="tip !== ''">
            <span class="tips">
                <i class="el-icon-warning-outline"></i>
                {{ tip }}
            </span>
        </div>
        <datacheck-alert :msg="datacheck_msg"></datacheck-alert>
        <el-form class="ml10" :inline="true" label-position="left" :model="searchForm" size="mini" v-if="!detail">
            <el-form-item label="当前可认领金额:" v-if="unitCode !== 'USTB'">
                <el-col :span="11">
                    <el-input placeholder="最小金额" clearable v-model="searchForm.amtFrom" style="width: 100%;"></el-input>
                </el-col>
                <el-col style="text-align: center" :span="1">-</el-col>
                <el-col :span="12">
                    <el-input placeholder="最大金额" clearable v-model="searchForm.amtTo" style="width: 100%;"></el-input>
                </el-col>
            </el-form-item>
            <el-form-item label="到款金额:">
                <el-col :span="11">
                    <el-input placeholder="最小金额" clearable v-model="searchForm.in_amtFrom" style="width: 100%;"></el-input>
                </el-col>
                <el-col style="text-align: center" :span="1">-</el-col>
                <el-col :span="12">
                    <el-input placeholder="最大金额" clearable v-model="searchForm.in_amtTo" style="width: 100%;"></el-input>
                </el-col>
            </el-form-item>
            <el-form-item label="交易日期:">
                <el-col :span="11">
                    <el-date-picker type="date" placeholder="起始日期" v-model="searchForm.dateFrom" format="yyyy-MM-dd" value-format="yyyy-MM-dd" style="width: 100%;"></el-date-picker>
                </el-col>
                <el-col style="text-align: center" :span="1">-</el-col>
                <el-col :span="12">
                    <el-date-picker type="date" placeholder="终止日期" v-model="searchForm.dateTo" format="yyyy-MM-dd" value-format="yyyy-MM-dd" style="width: 100%;"></el-date-picker>
                </el-col>
            </el-form-item>
            <el-form-item label="附言备注:">
                <el-input placeholder="请输入关键字搜索" clearable v-model="searchForm.remark"></el-input>
            </el-form-item>
            <el-form-item label="付款单位:">
                <el-input placeholder="请输入账户或名称" clearable v-model="searchForm.vague"></el-input>
            </el-form-item>
            <el-form-item>
                <el-button type="primary" plain round icon="el-icon-search" @click="searchFormChange">搜索</el-button>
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
            <el-table-column prop="_prop.from_name" label="付款单位名称" min-width="200" :show-overflow-tooltip="true" :resizable="false"></el-table-column>
            <el-table-column prop="_prop.sdate" label="交易日期" width="150" align="center" :show-overflow-tooltip="true" :resizable="false"></el-table-column>
            <el-table-column prop="bank_arrivno" label="银行票据号" width="150" :show-overflow-tooltip="true" :resizable="false"></el-table-column>
            <el-table-column prop="_prop.remark" label="付款附言/备注" min-width="150" :show-overflow-tooltip="true" :resizable="false"></el-table-column>
            <el-table-column label="到款金额" width="150" align="right" :show-overflow-tooltip="true" :resizable="false">
                <template slot-scope="scope">
                    {{ formatCurrency(scope.row._prop.in_amt_total) }}
                </template>
            </el-table-column>
            <el-table-column label="已认领（含本次）" width="150" align="right" :show-overflow-tooltip="true" :resizable="false">
                <template slot-scope="scope">
                    {{ formatCurrency(scope.row._prop.alloc_amt) }}
                </template>
            </el-table-column>
            <el-table-column label="未认领" width="150" align="right" :show-overflow-tooltip="true" :resizable="false">
                <template slot-scope="scope">
                    {{ formatCurrency(scope.row._prop.in_amt_total - scope.row._prop.alloc_amt) }}
                </template>
            </el-table-column>
            <el-table-column label="当前认领" width="150" align="right" :show-overflow-tooltip="true" :resizable="false">
                <template slot-scope="scope">
                    {{ formatCurrency(scope.row.in_amt) }}
                    <el-button size="mini" class="disib setting_btn btn_noboder" title="金额拆分" @click="openDialog(scope)" v-if="!detail">
                        <i class="el-icon-money theme-color"></i>
                    </el-button>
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
                v-if="!detail"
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
        
        <!--到款拆分弹框-->
      <el-dialog
              title="到款拆分"
              :visible.sync="dialogVisible"
              :close-on-click-modal="false"
              width="970px"
              class="w_center">
<!--        <div class="tips_info mb10">为方便后续认领，本笔到款将被拆分为两条，请确认以下信息并填写其中一笔的拆分金额。</div>-->
        <el-table
                max-height="400px"
                :data="splitArr"
                class="common mytable"
        >
          <el-table-column
                  class-name="head"
                  property="_prop.sdate"
                  label="交易日期"
                  :show-overflow-tooltip="true"
                  :resizable="false"
                  width="194"
                  align="center"
          >
          </el-table-column>
          <el-table-column
                  property="_prop.from_name"
                  label="来款单位名称"
                  :show-overflow-tooltip="true"
                  :resizable="false"
                  min-width="150"
          >
          </el-table-column>
          <el-table-column
                  property="bank_arrivno"
                  label="银行票据号"
                  :show-overflow-tooltip="true"
                  :resizable="false"
                  min-width="150"
          >
          </el-table-column>
          <el-table-column
                  property="_prop.remark"
                  label="附言或摘要"
                  :show-overflow-tooltip="true"
                  :resizable="false"
                  min-width="100"
          >
          </el-table-column>
          <el-table-column
                  class-name="foot"
                  :formatter="el_tableCurrency"
                  property="in_amt"
                  label="待认领金额"
                  :show-overflow-tooltip="true"
                  :resizable="false"
                  align="right"
                  width="100"
          >
          </el-table-column>
        </el-table>
        <el-row type="flex">
          <el-col :span="5">
            <el-row type="flex">
              <el-col :span="4" class="border_left1"></el-col>
              <el-col :span="2" class="border_bottom1"></el-col>
              <el-col :span="18" class="flex_bottom1">本次认领金额</el-col>
            </el-row>
            <el-row type="flex">
              <el-col :span="4" class="border_left2"></el-col>
              <el-col :span="2" class="border_bottom2"></el-col>
              <el-col :span="18" class="flex_bottom2">余未认领金额</el-col>
            </el-row>
          </el-col>
          <el-col :span="6" >
            <div class="table1">
              <el-table
                      :data="splitArr1"
                      border
                      class="common mytable"
              >
                <el-table-column
                        label="拆分金额"
                        :show-overflow-tooltip="true"
                        :resizable="false"
                >
                  <template slot-scope="scope">
                    <el-input size="mini" v-model="scope.row.in_amt" @blur="numFormat">
                      <i slot="suffix" class="el-icon-edit"></i>
                    </el-input>
                  </template>
                </el-table-column>
              </el-table>
            </div>
            <div class="table1">
              <el-table
                      :data="splitArr2"
                      class="common mytable"
                      border
              >
                <el-table-column
                        label="拆分金额"
                        :show-overflow-tooltip="true"
                        :resizable="false"
                >
                  <template slot-scope="scope">
                    <el-input size="mini" class="myinput" v-model="scope.row.in_amt" disabled>
                    </el-input>
                  </template>
                </el-table-column>
              </el-table>
            </div>

          </el-col>
          <el-col :span="13">
            <div class="table2">
              <el-table
                      :data="splitArr1"
                      class="common mytable"
                      border
              >
                <el-table-column
                        label="来款附言/备注"
                        :show-overflow-tooltip="true"
                        :resizable="false"
                >
                  <template slot-scope="scope">
                    <el-input size="mini" class="myinput"  v-model="scope.row._prop.remark">
                    </el-input>
                  </template>
                </el-table-column>
              </el-table>
            </div>
            <div class="table2">
              <el-table
                      :data="splitArr2"
                      class="common mytable"
                      border
              >
                <el-table-column
                        label="来款附言/备注"
                        :show-overflow-tooltip="true"
                        :resizable="false"
                >
                  <template slot-scope="scope">
                    <el-input size="mini" class="myinput"  v-model="scope.row._prop.remark">
                    </el-input>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </el-col>
        </el-row>

        <span slot="footer" class="dialog-footer">
          <el-button type="primary" size="medium" @click="saveSplit()" plain round>确认</el-button>
        </span>
      </el-dialog>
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
        tip: {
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
                amtFrom: '',
                amtTo: '',
                in_amtFrom: '',
                in_amtTo: '',
                dateFrom: '',
                dateTo: '',
                remark: '',
                vague: ''
            },
            totalAmt: 0,
            tableLoading: false,
            tableData: [],
            page_now: 1,
            page_size: 10,
            total: 0,
            targetPrj1: [],

            dialogVisible: false,
            splitArr: [{}],
            splitArr1: [{}],
            splitArr2: [{}],

            dataText: "暂无数据",    // 空数据文字
            table_empty_img: "table_empty_img",  // 空数据样式
        };
    },
    created() {
        loadSysInfo((comJo) => {
            this.unitCode = comJo.unit_code;
        });
        if (this.detail) {
            this.query_load_BankArrV2Bank()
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


        searchFormChange() {
            this.page_now = 1
            this.confirm_init()
        },
        confirm_init(callback) {
            this.tableLoading = true
            axios({
                method: 'post', url: '/ExpenseApplyUBankArrV2',
                data: {
                    ajax: true, act: 'bankarr_init',
                },
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    this.totalAmt = res.objectMap.totalAmt
                    this.searchForm.name = res.objectMap.charge_uid
                    // 记录选中的值
                    if(res.objectMap.banks.length > 0) {
                        this.targetPrj1 = res.objectMap.banks.map(item => ({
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
        confirm_load(callback) {
            axios({
                method: 'post', url: '/ExpenseApplyUBankArrV2',
                data: {
                    ajax: true, act: 'bankarr_load',
                    amtFrom: this.searchForm.amtFrom,
                    amtTo: this.searchForm.amtTo,
                    in_amtFrom: this.searchForm.in_amtFrom,
                    in_amtTo: this.searchForm.in_amtTo,
                    dateFrom: this.searchForm.dateFrom,
                    dateTo: this.searchForm.dateTo,
                    remark: this.searchForm.remark,
                    vague: this.searchForm.vague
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
                method: 'post', url: '/ExpenseApplyUBankArrV2',
                data: {
                    ajax: true, act: 'bankarr_pagging',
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
            this.confirm_init()
        },
        handleSizeChange(val) {
            this.page_now = 1
            this.page_size = val
            this.confirm_init()
        },
        choose_prj(row) {
            // 判断是选中还是取消
            if(row.row_icon === 'el-icon-minus pointer') {
                axios({
                    method: 'post', url: '/ExpenseApplyUBankArrV2',
                    data: {
                        ajax: true, act: 'bankarr_del',
                        bank_arrivno: row.bank_arrivno,
                        dtlno: row.dtlno
                    },
                }).then(response => {
                    let res = response.data;
                    if (res.success) {
                        this.confirm_init()
                        this.bankarr_datacheck()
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
                        ajax: true, act: 'bankarr_save',
                        bank_arrivno: row.bank_arrivno,
                        dtlno: row.dtlno
                    },
                }).then(response => {
                    let res = response.data;
                    if (res.success) {
                        this.confirm_init()
                        this.bankarr_datacheck()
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
        bankarr_datacheck() {
            axios({
                method: 'post', url: '/ExpenseApplyUBankArrV2',
                data: {
                    ajax: true, act: 'bankarr_datacheck'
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
        // 查看模式下的load
        query_load_BankArrV2Bank(){
            axios({
                method: "post", url: "/ExpenseApplyUQuery",
                data: {
                    ajax: true, act: "query_load_BankArrV2Bank", applyId: this.apply_id,
                },
            }).then(response => {
                let resp = response.data;
                if(resp.success){
                    this.tableData = resp.objectMap.banks
                }else{
                    Valert({msg:resp.message});
                }
            }).catch(error=> {
                Valert({msg:error});
            })
        },

        openDialog(scope) {
            this.splitArr = []
            this.splitArr1 = []
            this.splitArr2 = []
            this.dialogVisible = true
            this.splitArr.push(JSON.parse(JSON.stringify(scope.row)))
            this.splitArr1.push(JSON.parse(JSON.stringify({...scope.row, in_amt: ''})))
            this.splitArr2.push(JSON.parse(JSON.stringify(scope.row)))
        },
        numFormat() {
            if (typeof this.splitArr1[0].in_amt === 'undefined') {
                this.splitArr1[0].in_amt = 0
                this.splitArr2[0].in_amt = Number(this.splitArr[0].in_amt)
            } else {
                this.splitArr2[0].in_amt = formatCurrency(Number(this.splitArr[0].in_amt) - Number(this.splitArr1[0].in_amt))
            }
        },

        saveSplit() {
            axios({
                method: 'post', url: '/ExpenseApplyUBankArrV2',
                data: {
                    ajax: true, act: 'bankarr_div',
                    splitArr: JSON.stringify(this.splitArr[0]),
                    splitArr1: JSON.stringify(this.splitArr1[0]),
                    splitArr2: JSON.stringify(this.splitArr2[0]),
                },
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    this.dialogVisible = false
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
        },
    },
};