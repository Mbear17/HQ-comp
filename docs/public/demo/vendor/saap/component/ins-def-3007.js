// 国际差旅报销组件
const InsDef3007 = {
    template:`
    <div>
        <app-area-title>国际差旅报销</app-area-title>
        <datacheck-alert :msg="datacheck_msg"></datacheck-alert>
        
        <!--行程信息-->
        <expense-apply-travel-car25 
            @travelForm="saveTravelForm" 
            v-if="isSite" 
            @addStaff="addStaff" 
            :staff="staff">
        </expense-apply-travel-car25>
        
        <!--费用信息-->
        <div class="exchange_tips mb20 clearfix">
            <label class="el-form-item__label"><span class="txt_danger">*</span> 费用信息：</label>
            <span class="txt_primary">支付外币，能提供相应有明确汇率的支付记录截图的，请按折算人民币金额填报</span>
            <a href="https://www.boc.cn/sourcedb/whpj/" target="_blank" class="forex fr"><i class="exchange_rate"></i> 参考外汇牌价</a>
        </div>
        
        <!--业务信息-->
        <div class="mb20 clearfix">
            <el-form label-position="top" size="medium">
                <el-row :gutter="20" style="display: flex; flex-wrap: wrap;">
                    <el-col v-for="(expDef, i) in expDefs" v-if="expDef && expDef.amt_dealtype !== '2511' && expDef.amt_dealtype !== '2512'" :key="i" :span="12">
                        <el-form-item :label="expDef.expend_name + '：'">
                            <span slot="label">
                                <el-tooltip class="item" effect="dark" :content="expDef.e_desc" placement="top">
                                    <i class="el-icon-info txt_primary f16 pointer"></i>
                                </el-tooltip>
                                {{expDef.expend_name + '：'}}
                            </span>
                            <el-row v-for="(money, index) in moneys[expDef.expend_code]">
                                <el-col :span="20">
                                    <input-money v-model="money.fc_amt" @blur="refreshFc(index, money)" @input="clearMoney(index, money)" size="medium" placeholder="请输入金额" class="input-with-select" clearable>
                                        <el-select v-model="money.fc_code" @change="verifyFc(index, moneys[expDef.expend_code])" slot="append" placeholder="选择币种" filterable clearable>
                                            <el-option v-for="fc in fcDefs" :label="fc.fc_name" :value="fc.fc_code"></el-option>
                                        </el-select>
                                    </input-money>
                                </el-col>
                                <el-col :span="2">
                                    <el-button type="text" v-if="index === 0" @click="moneys[expDef.expend_code].push({apply_id: apply.apply_id})" class="btn_noboder circle_plus">
                                        <i class="el-icon-circle-plus-outline"></i>
                                    </el-button>
                                    <el-button type="text" v-if="index > 0" @click="moneys[expDef.expend_code].splice(index, 1);refreshFc(index, money)" class="btn_noboder circle_remove">
                                        <i class="el-icon-remove-outline"></i>
                                    </el-button>
                                </el-col>
                            </el-row>
                        </el-form-item>
                    </el-col>
                </el-row>
            </el-form>
        </div>
        
        <!--汇率信息-->
        <div class="mb20 clearfix">
            <el-steps class="travel_steps">
                <el-step>
                    <template slot="title">
                        <a href="https://www.boc.cn/sourcedb/whpj/" target="_blank" class="txt_primary">点击参考外汇牌价</a>
                    </template>
                </el-step>
                <el-step title="选择币种查询"></el-step>
                <el-step title='复制"现汇卖出价"，粘贴于下表'></el-step>
                <el-step title="截图打印，报销时提供"></el-step>
                <el-step title="空占位"></el-step>
            </el-steps>

            <el-table :data="fcDefFilters" :key="fc_table_key" class="common mt10" border stripe style="width: 100%">
                <el-table-column prop="fc_code" label="外币代码" align="center" size="120"></el-table-column>
                <el-table-column prop="fc_name" label="外币名称" align="center"></el-table-column>
                <el-table-column label="外币金额" align="right">
                    <template slot-scope="scope"><span class="tl" style="width: 100%">{{scope.row.fc_money | currencySymbol}}</span></template>
                </el-table-column>
                <el-table-column label="现汇卖出价（100单位）" align="center">
                    <template slot-scope="scope">
                        <input-money v-model="scope.row.fc_rate" @blur="rateRemove(scope.$index, scope.row)" size="small"></input-money>
                    </template>
                </el-table-column>
                <el-table-column prop="money" label="折合人民币" align="right">
                    <template slot-scope="scope">￥{{scope.row.money | currencySymbol}}元</template>
                </el-table-column>
            </el-table>
            
            <div class="exchange_total">
                折合人民币总计：
                <span v-if="amt_dealtype === '2511'" class="num">￥{{form.totalAmt | currencySymbol}}元</span>
                <input-money v-model="form.totalAmt" v-if="amt_dealtype === '2512'" @blur="busiSave(()=>{carSave()})" placeholder="总金额" size="medium">
                    <template slot="suffix">元</template>
                </input-money>
                <el-divider direction="vertical"></el-divider>
                附件
                <el-tooltip class="item" effect="dark" content="原始凭证粘贴单上粘贴的单据都计算附件张数（除粘贴单外）" placement="top">
                    <i class="el-icon-warning txt_primary f16 pointer"></i>
                </el-tooltip>
                <el-input v-model="appendix" placeholder="请输入" size="medium" oninput="value=value.replace(/[^0-9]/g,'')">
                    <template slot="suffix">张</template>
                </el-input>
            </div>
        </div>
        
        <expense-apply-travel-staff ref="staff" @travelAddStaff="travelAddStaff"></expense-apply-travel-staff>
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
        'input-money': InputMoney,
        'expense-apply-travel-staff': ExpenseApplyTravelStaffOld,
        'expense-apply-travel-car25': ExpenseApplyTravelCar25
    },
    data() {
        return {
            apply: {},
            moneys: {},
            fcDefs: [],
            fcDefFilters: [],
            expDefs: [],
            isSite: false,
            isEditable: false,
            form: {
                isNeedRefresh: false,
                totalAmt: 0,
            },
            appendix: '',
            fcMap: {},
            amt_expend_code: '25-0099',
            amt_dealtype: '2512',
            fc_table_key: 0,
            travelForm: {},
            staff: [],
            newStaff: [],
            dataText: "暂无数据",
            table_empty_img: "table_empty_img",
            vApplyId: "",
        }
    },
    created() {
        if (!this.detail) {
            this.traInit(() => {
                this.refreshFc()
            })
        }
    },
    methods: {
        // 加载组件信息函数名固定为load
        load() {
            this.traInit(() => {
                this.refreshFc()
            })
        },
        // 保存组件信息函数名固定为save(如果有)
        save(vApplyId) {
            if (vApplyId) {
                this.vApplyId = vApplyId
            }
            this.travelSave(() => {
                this.travelSaveExp(() => {
                    this.busiSave(() => {
                        this.carSave()
                    })
                })
            })
        },
        // 告诉父组件需要刷新，写法固定
        callParentFunc() {
            this.$emit("re-load", "");
        },
        
        saveTravelForm(data, staff) {
            this.travelForm = data
            this.newStaff = staff
        },
        addStaff() {
            this.$refs.staff.isShowWindow = true
        },
        travelAddStaff(data) {
            const staff = [...this.staff, ...data]
            this.staff = [...new Map(staff.map((m) => [m.name, m])).values()];
        },
        isEmpty(value) {
            return (value == null || value.length === 0);
        },
        travelSave(callback) {
            let flags = []
            for (const formDatasKey in this.travelForm) {
                flags.push(this.travelForm[formDatasKey].some((ele) => (ele == null || ele.length === 0)))
            }
            if (flags.some(ele => ele) || flags.length === 0) {
                Valert({msg: '请完善差旅明细！'})
            } else if (this.isEmpty(this.appendix)) {
                Valert({msg: '请填写附件数量！'})
            } else if (this.newStaff.length === 0 || this.staff.length !== this.newStaff.length || this.staff.some((ele) => this.isEmpty(ele.rank))) {
                Valert({msg: '请添加出差人员或完善职级信息！'})
            } else {
                axios({
                    method: 'post', url: '/ExpenseApplyUTravelOld',
                    data: {
                        ajax: true, act: "saveTravel", formDatas: JSON.stringify(this.travelForm)
                    },
                }).then(response => {
                    let resp = response.data;
                    if (resp.success) {
                        callback && callback()
                    } else {
                        Valert({msg: resp.message})
                    }
                }).catch((error) => {
                    Valert({msg: error})
                })
            }
        },
        clearMoney(index, money) {
            if (typeof money.fc_amt === 'string' && money.fc_amt.trim().length === 0) {
                this.refreshFc()
            }
        },
        carSave(callback) {
            let formDatas = {}
            const staff = this.newStaff.map((ele) => {
                return ele.uni_no + '/' + ele.name + '#' + ele.rank
            })
            if (this.amt_dealtype === '2511') {
                formDatas = {'busiCodes': this.amt_expend_code, 'apply_invcnt': this.appendix, 'traveller': staff.join()}
            } else if (this.amt_dealtype === '2512') {
                formDatas = {'busiCodes': this.amt_expend_code, ['amt' + this.amt_expend_code]: this.form.totalAmt.toString(), 'apply_invcnt': this.appendix, 'traveller': staff.join()}
            }
            axios({
                method: 'post', url: '/ExpenseApply',
                data: {
                    ajax: true, act: 'car_save', formDatas: JSON.stringify(formDatas), vApplyId: this.vApplyId,
                },
            }).then(response => {
                let resp = response.data;
                if (resp.success) {
                    callback && callback();
                } else {
                    Valert({msg: resp.message})
                }
            }).catch((error) => {
                Valert({msg: error});
            });
        },
        traInit(callback) {
            axios({
                method: 'post', url: '/ExpenseApply',
                data: {
                    ajax: true, act: "busi_load",
                },
            }).then(response => {
                let resp = response.data;
                if (resp.success) {
                    this.dataText = "暂无数据";
                    this.table_empty_img = 'table_empty_img'
                    axios({
                        method: 'post', url: '/ExpenseApply',
                        data: {
                            ajax: true, act: 'car_init'
                        },
                    }).then(response => {
                        let resp = response.data;
                        if (resp.success) {
                            this.appendix = resp.objectMap.apply.invoice_cnt
                            if (resp.objectMap.apply.app_params01) {
                                this.staff = resp.objectMap.apply.app_params01.slice(1, -1).split(',').map((ele, index, arr) => {
                                    return {
                                        uni_no: ele.split('/')[0].slice(1),
                                        name: ele.split('/')[1].split('#')[0],
                                        rank: ele.split('#')[1].slice(0, -1)
                                    }
                                })
                            }
                            this.vApplyId = resp.objectMap.vApplyId || "";
                        } else {
                            Valert({msg: resp.message});
                        }
                    }).catch(function (error) {
                        Valert({msg: error});
                    });
                    this.expDefs = resp.objectMap.busiDefs || []
                    this.expDefs.forEach(item => {
                        if ("2511" === item.amt_dealtype || "2512" === item.amt_dealtype) {
                            this.amt_expend_code = item.expend_code
                            this.amt_dealtype = item.amt_dealtype
                        }
                    })
                    axios({
                        method: 'post', url: '/ExpenseApplyUTravelOld',
                        data: {
                            ajax: true, act: "load",
                        },
                    }).then(response => {
                        let resp = response.data;
                        if (resp.success) {
                            let fcMap = {}
                            this.fcDefs = resp.objectMap.fctype || []
                            this.fcDefs.forEach(fc => fcMap[fc.fc_code] = fc)
                            this.fcMap = fcMap
                            let moneys = {}
                            this.expDefs.forEach(item => {
                                moneys[item.expend_code] = []
                                if (item.amt_dealtype === '2011')
                                    this.isSite = true
                            })
                            resp.objectMap.expendfc.forEach(item => {
                                moneys[item.expend_code].push(item)
                                if (item.fc_code !== undefined && item.fc_code !== '' &&
                                    item.fc_rate !== undefined && item.fc_rate !== '' && Number(item.fc_rate) > 0) {
                                    this.fcMap[item.fc_code].fc_rate = Number(item.fc_rate).toFixed(2)
                                }
                            })
                            this.expDefs.forEach((item, index) => {
                                if (moneys[item.expend_code].length === 0)
                                    moneys[item.expend_code].push({})
                            })
                            this.moneys = moneys
                            callback && callback()
                        } else {
                            Valert({msg: resp.message})
                        }
                    }).catch(function (error) {
                        Valert({msg: error})
                    })
                } else {
                    Valert({msg: resp.message})
                }
            }).catch(function (error) {
                Valert({msg: error})
            })
        },
        travelSaveExp(callback) {
            let formDatas = {}
            let moneys = {}
            for (const moneysKey in this.moneys) {
                if (this.moneys[moneysKey][0].fc_amt && Number(this.moneys[moneysKey][0].fc_amt) > 0) {
                    formDatas['amt' + moneysKey] = this.moneys[moneysKey].map((ele) => {
                        return ele.fc_amt || ''
                    })
                    formDatas['fc' + moneysKey] = this.moneys[moneysKey].map((ele) => {
                        return ele.fc_code || ''
                    })
                }
            }
            let rates = '';
            rates = this.fcDefFilters.map((ele) => {
                return [ele.fc_code, '<3>', ele.fc_rate, '<2>']
            }).flat().join('')
            formDatas = {...formDatas, rates}
            axios({
                method: 'post', url: '/ExpenseApplyUTravelOld',
                data: {
                    ajax: true, act: "saveCurrencys", formDatas: JSON.stringify(formDatas)
                },
            }).then(response => {
                let resp = response.data;
                if (resp.success) {
                    callback && callback()
                } else {
                    Valert({msg: resp.message})
                }
            }).catch(function (error) {
                Valert({msg: error})
            })
        },
        verifyFc(index, moneys) {
            let set = {}
            moneys.forEach(money => {
                if (money.fc_code === undefined || money.fc_code === '' || set[money.fc_code] === undefined) {
                    set[money.fc_code] = {}
                } else {
                    this.$message.error({duration: 5000, showClose: true, offset: 150, message: "当前费用类型已经存在"})
                    moneys[index].fc_code = undefined
                }
            })
            this.refreshFc()
        },
        refreshFc(index, row) {
            let set = {}
            this.expDefs.forEach(item => {
                let moneys = this.moneys[item.expend_code]
                moneys.forEach(money => {
                    if (money.fc_code && Number(money.fc_amt) > 0) {
                        let fc = this.fcMap[money.fc_code]
                        if (set[money.fc_code] === undefined) {
                            set[money.fc_code] = ''
                            fc['fc_money'] = 0
                        }
                        fc['money'] = 0
                        fc['fc_money'] += Number(money.fc_amt)
                    }
                })
            })
            this.fcDefs.forEach(item => {
                if (set[item.fc_code] === undefined)
                    item.fc_money = 0
                if (item.fc_rate && Number(item.fc_rate) > 0)
                    item.money = parseFloat(item.fc_money) * parseFloat(item.fc_rate) / 100
            })
            this.refreshTableFc()
        },
        refreshTableFc() {
            let fcDefFilters = []
            this.fcDefs.forEach(item => {
                if (item.fc_money && Number(item.fc_money) > 0)
                    fcDefFilters.push(item)
            })
            this.fcDefFilters = fcDefFilters
            this.fc_table_key++
            this.travelSaveExp(() => {
                this.carSave(() => this.refreshTotalAmt())
            })
        },
        rateChange(index, row) {
            if (row.fc_rate && Number(row.fc_rate) >= 0) {
                row.money = parseFloat(row.fc_money) * parseFloat(row.fc_rate) / 100
                this.refreshRowTableFc(index, row)
            }
        },
        rateRemove(index, row) {
            if (Number(row.fc_rate) >= 100000) {
                Valert({msg: '整数部分不能超出5位'})
                return
            }
            if (row.fc_rate && Number(row.fc_rate) >= 0) {
                this.rateChange(index, row)
            } else {
                row.fc_rate = '0';
                this.rateChange(index, row)
            }
        },
        refreshRowTableFc(index, row) {
            let copy = Object.assign({}, row)
            this.$set(this.fcDefFilters, index, copy)
            index = this.fcDefs.indexOf(row)
            this.fcDefs[index] = copy
            this.fcMap[copy.fc_code] = copy
            this.travelSaveExp(() =>
                this.refreshTotalAmt()
            )
        },
        busiSave(callback) {
            let param = {}
            param['open' + this.amt_expend_code] = 'T'
            param['amt' + this.amt_expend_code] = Number(this.form.totalAmt).toFixed(2)
            param = JSON.stringify(param)
            axios({
                method: 'post', url: '/ExpenseApply',
                data: {
                    ajax: true, act: 'busi_save', formDatas: param, vApplyId: this.vApplyId
                },
            }).then(response => {
                let resp = response.data;
                if (resp.success) {
                    this.carSave(callback);
                } else {
                    Valert({msg: resp.message});
                }
            }).catch((error) => {
                Valert({msg: error});
            })
        },
        refreshTotalAmt() {
            let sum = 0
            this.fcDefs.forEach(item => {
                if (item.money && Number(item.money) > 0)
                    sum += Number(item.money)
            })
            if (Number(sum) > 0) {
                this.form.isNeedRefresh = true
                this.form.totalAmt = Number(sum).toFixed(2)
            }
            this.form.isNeedRefresh && this.busiSave(() => {
                this.callParentFunc()
            })
        },
    },
    filters: {
        currencySymbol(value) {
            if (!value) return "0.00"
            value = Number(value).toFixed(2)
            value = Number(value).toLocaleString()
            if (value.indexOf('.') === -1)
                return value + '.00'
            if (value.indexOf('.') === value.length - 2)
                return value + '0'
            return value
        }
    }
};
