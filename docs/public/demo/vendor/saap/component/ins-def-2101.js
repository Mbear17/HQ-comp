const CurrencyInput = {
    template:/*html*/
    `
    <el-input
        :value="displayValue"
        @input="handleInput"
        @blur="handleBlur"
        @focus="handleFocus"
        v-bind="$attrs"
        v-on="$listeners"
        size="mini" class="myinput"
    >
    <template v-for="(_, name) in $slots" :slot="name">
      <slot :name="name" />
    </template>
    </el-input>
    `,
    props: {
        value: [Number, String, null],
        decimals: { type: Number, default: 2 }
    },
    data() {
        return { isEditing: false }
    },
    computed: {
        displayValue() {
            // 编辑中或值为空，显示原始数字字符串
            if (this.isEditing || this.value === '' || this.value === null || this.value === undefined) {
                return this.value === null || this.value === undefined ? '' : String(this.value)
            }
            // 展示时格式化千分位
            const num = parseFloat(this.value)
            if (isNaN(num)) return ''
            return num.toLocaleString('zh-CN', {
                minimumFractionDigits: this.decimals,
                maximumFractionDigits: this.decimals
            })
        }
    },
    methods: {
        handleInput(val) {
            if (!val || val === '') {
                this.$emit('input', null)
                return
            }
            const clean = val.replace(/,/g, '').replace(/[^0-9.]/g, '')
            const parts = clean.split('.')
            const normalized = parts.length > 2 
                ? parts[0] + '.' + parts.slice(1).join('') 
                : clean
            
            const num = parseFloat(normalized)
            this.$emit('input', isNaN(num) ? null : num)
        },
        handleBlur() {
        this.isEditing = false
        this.$emit('blur')
        },
        handleFocus() {
        this.isEditing = true
        this.$emit('focus')
        }
    }
}

const InsDef2101 = {
    template:/*html*/
    `
    <div>
        <app-area-title>选择合同</app-area-title>
        <el-form class="ml10" :inline="true" label-position="left" :model="searchForm" size="mini">
            <el-form-item label="负责人:">
                <el-input placeholder="请输入负责人" suffix-icon="el-icon-search" v-model="searchForm.name" @change="searchFormChange" style="width: 240px;"></el-input>
            </el-form-item>
            <el-form-item>
                <el-checkbox v-model="searchForm.selected" true-label="T" false-label="F" @change="searchFormChange">包含已申请</el-checkbox>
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
            <el-table-column prop="contract_no" label="合同编号" width="200" :show-overflow-tooltip="true" :resizable="false"></el-table-column>
            <el-table-column prop="contract_name" label="合同名称" :show-overflow-tooltip="true" :resizable="false"></el-table-column>
            <el-table-column prop="prj_code" label="经费项目号" width="200" :show-overflow-tooltip="true" :resizable="false"></el-table-column>
            <el-table-column prop="prj_name" label="项目属性" :show-overflow-tooltip="true" :resizable="false"></el-table-column>
            <el-table-column label="合同总金额" width="200" align="right" :show-overflow-tooltip="true" :resizable="false">
                <template slot-scope="scope">
                    {{ formatCurrency(scope.row.contract_amt) }}                     
                </template>
            </el-table-column>
            <el-table-column label="可支付金额" width="200" align="right" :show-overflow-tooltip="true" :resizable="false">
                <template slot-scope="scope">
                    {{ formatCurrency(scope.row.pay_amt) }}
                    <el-button size="mini" class="disib setting_btn btn_noboder" title="金额拆分" @click="openDialog(scope)">
                        <i class="el-icon-money theme-color"></i>
                    </el-button>                     
                </template>
            </el-table-column>            
            <el-table-column label="选择" align="center" width="70" :resizable="false">
                <template slot-scope="scope">
                    <i v-if="scope.row.row_icon === 'el-icon-minus pointer' || !scope.row.apply_id" :class="scope.row.row_icon" @click="choose_prj(scope.row)"></i>
                    <span v-else>已申请</span>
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
    <!--到款拆分弹框-->
      <el-dialog
              title="合同拆分"
              :visible.sync="dialogVisible"
              :close-on-click-modal="false"
              width="970px"
              class="w_center">
        <div class="tips_info mb10">为方便后续报销，本笔合同金额将被拆分为两条，请确认以下信息并填写其中一笔的拆分金额。</div>
        <el-table
                max-height="400px"
                :data="splitArr"
                class="common mytable"
        >
          <el-table-column
                  class-name="head"
                  property="contract_no"
                  label="合同编号"
                  :show-overflow-tooltip="true"
                  :resizable="false"
                  width="194"
                  align="center"
          >
          </el-table-column>
          <el-table-column
                  property="contract_name"
                  label="合同名称"
                  :show-overflow-tooltip="true"
                  :resizable="false"
                  min-width="150"
          >
          </el-table-column>
          <el-table-column
                  class-name="foot"
                  :formatter="el_tableCurrency"
                  property="contract_amt"
                  label="合同总金额"
                  :show-overflow-tooltip="true"
                  :resizable="false"
                  align="right"
                  width="100"
          >
          </el-table-column>          
          <el-table-column
                  class-name="foot"
                  :formatter="el_tableCurrency"
                  property="pay_amt"
                  label="待支付金额"
                  :show-overflow-tooltip="true"
                  :resizable="false"
                  align="right"
                  width="100"
          >
          </el-table-column>
        </el-table>
        <el-row type="flex">
          <!--<el-col :span="5">
            <el-row type="flex">
              <el-col :span="4" class="border_left1"></el-col>
              <el-col :span="2" class="border_bottom1"></el-col>
              <el-col :span="18" class="flex_bottom1">第一笔拆分金额</el-col>
            </el-row>
            <el-row type="flex">
              <el-col :span="4" class="border_left2"></el-col>
              <el-col :span="2" class="border_bottom2"></el-col>
              <el-col :span="18" class="flex_bottom2">第二笔拆分金额</el-col>
            </el-row>
          </el-col> -->
          <el-col :span="12" >
            <div class="table1">
              <el-table
                      :data="splitArr1"
                      border
                      class="common mytable"
              >
                <el-table-column
                        label="第一笔拆分金额"
                        :show-overflow-tooltip="true"
                        :resizable="false"
                >
                  <template slot-scope="scope">
                    <currency-input v-model="scope.row.pay_amt" @blur="numFormat">
                    <i slot="suffix" class="el-icon-edit"></i>
                    </currency-input>
                      
                  </template>
                </el-table-column>
              </el-table>
            </div>

          </el-col>
          <el-col :span="12" >
                      <div class="table1">
              <el-table
                      :data="splitArr2"
                      class="common mytable"
                      border
              >
                <el-table-column
                        label="第二笔拆分金额"
                        :show-overflow-tooltip="true"
                        :resizable="false"
                >
                  <template slot-scope="scope">
                    
                    <!-- <el-input size="mini" class="myinput" v-model="scope.row.pay_amt" disabled :formatter="formatCurrency">
                    </el-input> -->
                    <currency-input v-model="scope.row.pay_amt" disabled>
                    </currency-input>
                  </template>
                </el-table-column>
              </el-table>
            </div>
             </el-col>
          <!--<el-col :span="13">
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
          </el-col> -->
        </el-row>

        <span slot="footer" class="dialog-footer">
          <el-button type="primary" size="medium" @click="saveSplit()" plain round>确认</el-button>
        </span>
      </el-dialog>        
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
        'currency-input':CurrencyInput,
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
            dialogVisible: false,
            splitArr: [{}],
            splitArr1: [{}],
            splitArr2: [{}],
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
            this.confirm_init()
        },
        confirm_init(callback) {
            this.tableLoading = true
            axios({
                method: 'post', url: '/ExpenseApplyUInsV2',
                data: {
                    ajax: true, act: 'confirm_init',
                },
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    this.searchForm.name = res.objectMap.charge_uid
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
        confirm_load(callback) {
            axios({
                method: 'post', url: '/ExpenseApplyUInsV2',
                data: {
                    ajax: true, act: 'confirm_load',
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
                        ...item,...item._prop,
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
            this.prj_init()
        },
        handleSizeChange(val) {
            this.page_now = 1
            this.page_size = val
            this.prj_init()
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
            // 改变选中的行的样式
            if (this.targetPrj1[rowIndex]) {
                if (row.request_id === this.targetPrj1[rowIndex].request_id) {
                    return 'choose_row_1';
                }
            }
        },
        openDialog(scope) {
            this.splitArr = []
            this.splitArr1 = []
            this.splitArr2 = []
            this.dialogVisible = true
            
            const row = JSON.parse(JSON.stringify(scope.row))
            
            this.splitArr.push(row)
            // 初始化用 null 而不是 ''，确保类型一致
            this.splitArr1.push(JSON.parse(JSON.stringify({...scope.row, pay_amt: null})))
            this.splitArr2.push(JSON.parse(JSON.stringify(scope.row)))
        }, 
        numFormat() {
            const amt0 = parseFloat(this.splitArr[0].pay_amt) || 0
            const amt1 = parseFloat(this.splitArr1[0].pay_amt) || 0
            
            // 判断第一笔是否未输入（null 或 0）
            if (this.splitArr1[0].pay_amt === null || this.splitArr1[0].pay_amt === '') {
                this.splitArr1[0].pay_amt = 0
                this.splitArr2[0].pay_amt = amt0
            } else {
                this.splitArr2[0].pay_amt = amt0 - amt1
            }
        }, 
        saveSplit() {
            const pay1 = parseFloat(this.splitArr1[0].pay_amt) || 0
            const pay2 = parseFloat(this.splitArr2[0].pay_amt) || 0
            axios({
                method: 'post', url: '/ContractSplit',
                data: {
                    ajax: true, act: 'div_save',
                    pay1: pay1.toFixed(2),
                    pay2: pay2.toFixed(2),
                    request_id: this.splitArr[0].request_id,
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

