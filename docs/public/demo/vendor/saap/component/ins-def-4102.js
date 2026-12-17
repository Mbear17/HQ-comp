// 报账-填写开票信息 4102（静态版：样式复用 inv_apply_new，红/蓝主题跟随 refFiles 引入的 inv_apply_new(_blue).css）

// ---- 开票信息严格校验：rules 与 validateInvForm 共用同一套正则 ----
// 统一社会信用代码 GB 32100-2015：18位，字符集不含 I/O/S/V/Z；同时兼容 2015 年前 15 位纯数字纳税人识别号
const INV_UNIT_CODE_REG = /^(?:[0-9A-HJ-NPQRTUWXY]{2}\d{6}[0-9A-HJ-NPQRTUWXY]{10}|\d{15})$/;
// 严格邮箱（WhatWG/RFC5322 子集，与 smart_busi_car 等处一致）
const INV_EMAIL_REG = /^[a-zA-Z0-9.!#$%&'*+\/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/;
// 手机号：1[3-9] 开头共 11 位
const INV_MOBILE_REG = /^1[3-9]\d{9}$/;

const InsDef4102 = {
    template: /*html*/
    `
    <div>
        <app-area-title v-if="!detail">填写开票信息</app-area-title>
        <app-area-title v-else>开票信息</app-area-title>
        <datacheck-alert :msg="datacheck_msg" v-if="!detail"></datacheck-alert>

        <!-- 编辑模式：填写开票信息 -->
        <div v-if="!detail">
        <!-- 开票类型 -->
        <div class="title_line mb10">
            <span>开票类型：</span>
            <el-select v-model="inv_form.inv_type" placeholder="请选择" size="small" style="width: 220px;" :disabled="detail">
                <el-option
                    v-for="(item, index) in invTypes"
                    :key="index"
                    :label="item.inv_type"
                    :value="item.inv_type">
                </el-option>
            </el-select>
            <el-checkbox class="ml20" v-model="inv_form.no_inv" true-label="T" false-label="F" v-if="!detail">对方单位无需开票</el-checkbox>
        </div>

        <!-- 开票信息主体（复用 inv_apply_new 的 inv_form 样式） -->
        <!-- el-form 是 Element 校验的必需外层：el-form-item 的 form 计算属性沿 $parent 找 ElForm，单独用会抛 $options of undefined -->
        <el-form ref="invForm" :model="inv_form">
        <div class="inv_form">
            <!-- 开票信息标题 -->
            <el-row>
                <el-col :span="24">
                    <div class="form_content flex_between">
                        <div class="title_horizontal">开票信息</div>
                    </div>
                </el-col>
            </el-row>

            <!-- 购买方 / 销售方 -->
            <el-row>
                <el-col :span="12">
                    <div class="flex_between">
                        <div class="form_content title_vertical h140">购买方信息</div>
                        <div class="form_content form_box flex_1">
                            <div class="form_item">
                                <span class="mr5"><span class="txt_danger">*</span>名称</span>
                                <el-input class="flex_1" v-model="inv_form.unit_name" placeholder="请输入内容" size="small" style="width: 260px;" :disabled="detail" @change="invSave"></el-input>
<!--                                <el-button class="ml5" size="small" icon="el-icon-document" title="联系人"></el-button>-->
                            </div>
                            <div class="form_item">
                                <span class="mr5"><span class="txt_danger">*</span>统一社会信用代码/纳税人识别号</span>
                                <el-form-item ref="fiCode" prop="unit_code" :rules="rules.unit_code" class="ins-inv-fi flex_1">
                                    <el-input class="flex_1" v-model="inv_form.unit_code" placeholder="请输入内容" size="small" :disabled="detail" @focus="markInvTouched('unit_code')" @change="invSave"></el-input>
                                </el-form-item>
                            </div>
                        </div>
                    </div>
                </el-col>
                <el-col :span="12">
                    <div class="flex_between">
                        <div class="form_content title_vertical h140">销售方信息</div>
                        <div class="form_content form_box flex_1">
                            <div class="form_item">
                                <span class="mr5"><span class="txt_danger">*</span>名称</span>
                                <el-input class="flex_1" v-model="inv_form.unit_name2" placeholder="请输入内容" size="small" :disabled="detail" readonly style="width: 260px;"></el-input>
                            </div>
                            <div class="form_item">
                                <span class="mr5"><span class="txt_danger">*</span>统一社会信用代码/纳税人识别号</span>
                                <el-input class="flex_1" v-model="inv_form.unit_code2" placeholder="请输入内容" size="small" :disabled="detail" readonly style="width: 260px;"></el-input>
                            </div>
                        </div>
                    </div>
                </el-col>
            </el-row>

            <!-- 商品服务信息 -->
            <el-row>
                <el-col :span="24">
                    <div class="form_content flex_between flex_center">
                        <div class="title_horizontal">
                            商品服务信息
<!--                            <span class="tips" v-if="!detail">-->
<!--                                <i class="el-icon-warning-outline"></i>-->
<!--                                如需选择页面未列示的其他商品服务种类，请先与财务处确认后，再选择“其他”选项。-->
<!--                            </span>-->
                        </div>
                        <div>
                            <el-switch
                                v-model="inv_form.tax_flag"
                                active-value="T"
                                inactive-value="F"
                                active-text="含税"
                                inactive-text="不含税"
                                :disabled="detail"
                                @change="invSave">
                            </el-switch>
                        </div>
                    </div>
                </el-col>
            </el-row>

            <!-- 商品服务表格 -->
            <el-row>
                <el-col :span="24" style="border: solid #666 1px; border-top: none;">
                    <el-table
                        :data="tableData_goods"
                        class="common table_prjs"
                        stripe border
                        style="width: 100%"
                        size="small"
                    >
                        <template slot="empty">
                            <p class="table_empty_text">{{ dataText }}</p>
                        </template>
                        <el-table-column type="index" width="60" align="center" label="序号" :resizable="false"></el-table-column>
                        <el-table-column prop="goods_taxno" label="*商品服务种类" align="left" :resizable="false">
                            <template slot-scope="scope">
                                <el-select v-model="scope.row.goods_taxno" size="small" placeholder="请选择" :disabled="detail">
                                    <el-option
                                        v-for="(item, index) in goodslists"
                                        :key="index"
                                        :label="item.goods_name + '——' + Math.trunc(item.taxrate) + '%'"
                                        :value="item.goods_taxno">
                                    </el-option>
                                </el-select>
                            </template>
                        </el-table-column>
                        <el-table-column prop="list_standard" label="规格型号" align="left" :resizable="false">
                            <template slot-scope="scope">
                                <el-input v-model="scope.row.list_standard" placeholder="默认不填" size="small" :disabled="detail" @change="invSave"></el-input>
                            </template>
                        </el-table-column>
                        <el-table-column prop="list_unit" label="*单位" align="left" :resizable="false">
                            <template slot-scope="scope">
                                <el-input v-model="scope.row.list_unit" placeholder="请输入" size="small" :disabled="detail" @change="invSave"></el-input>
                            </template>
                        </el-table-column>
                        <el-table-column prop="list_number" label="*数量" align="left" :resizable="false">
                            <template slot-scope="scope">
                                <el-input v-model="scope.row.list_number" placeholder="请输入" size="small" :disabled="detail"
                                    @focus="numFocus(scope.$index,'list_number')"
                                    @input="numInput(scope.$index,'list_number')"
                                    @blur="numBlur(scope.$index,'list_number')"></el-input>
                            </template>
                        </el-table-column>
                        <el-table-column prop="list_price" :label="'*单价(' + (inv_form.tax_flag === 'T' ? '含税' : '不含税') + ')'" align="left" :resizable="false">
                            <template slot-scope="scope">
                                <el-input v-model="scope.row.list_price" placeholder="请输入" size="small" :disabled="detail"
                                    @focus="numFocus(scope.$index,'list_price')"
                                    @input="numInput(scope.$index,'list_price')"
                                    @blur="numBlur(scope.$index,'list_price')"></el-input>
                            </template>
                        </el-table-column>
                        <el-table-column prop="invoice_amt" :label="'*金额(' + (inv_form.tax_flag === 'T' ? '含税' : '不含税') + ')'" align="left" :resizable="false">
                            <template slot-scope="scope">
                                <el-input v-model="scope.row.invoice_amt" placeholder="请输入" size="small" :disabled="detail"
                                    @focus="numFocus(scope.$index,'invoice_amt')"
                                    @input="numInput(scope.$index,'invoice_amt')"
                                    @blur="numBlur(scope.$index,'invoice_amt')"></el-input>
                            </template>
                        </el-table-column>
                        <el-table-column prop="tax_rate" label="*税率/征收率" align="left" :resizable="false">
                            <template slot-scope="scope">
                                <el-input v-model="scope.row.tax_rate" placeholder="自动计算" size="small" :disabled="detail" readonly></el-input>
                            </template>
                        </el-table-column>
                        <el-table-column prop="tax_amt" label="*税额" align="left" :resizable="false">
                            <template slot-scope="scope">
                                <el-input v-model="scope.row.tax_amt" placeholder="自动计算" size="small" :disabled="detail" readonly></el-input>
                            </template>
                        </el-table-column>
                    </el-table>
                    <!-- 价税合计 -->
                    <div class="inv_amt_bar">
                        <span class="inv_amt_label">合计</span>
                        <div class="inv_amt_total">
                            <span class="inv_amt_text">价税合计（大写）：</span>
                            <span class="inv_amt_upper">{{ amt_upper }}</span>
                            <span class="inv_amt_text ml30">价税合计（小写）：</span>
                            <span class="inv_amt_lower">￥&nbsp;{{ amt_sum }}</span>
                        </div>
                    </div>
                </el-col>
            </el-row>

            <!-- 附加信息 -->
            <el-row>
                <el-col :span="24">
                    <div class="flex_between">
                        <div class="form_content title_vertical h160">附加信息</div>
                        <div class="form_content form_box flex_1">
                            <div class="form_item">
                                <span class="tips" v-if="!detail">
                                    <i class="el-icon-warning-outline"></i>
                                    发票发送方式：填写邮箱则默认发送至邮箱，同时填写邮箱和手机发送至手机。
                                </span>
                            </div>
                            <div class="form_item mb15">
                                <span class="mr20"><span class="txt_danger">*</span>收件人邮箱</span>
                                <el-form-item ref="fiEmail" prop="deliver_email" :rules="rules.deliver_email" class="ins-inv-fi" style="width: 300px;">
                                    <el-input v-model="inv_form.deliver_email" placeholder="请输入收件人邮箱" size="small" :disabled="detail" @focus="markInvTouched('deliver_email')" @change="invSave"></el-input>
                                </el-form-item>
                                <span class="mr5 ml15"><span class="txt_danger">*</span>收件人电话</span>
                                <el-form-item ref="fiPhone" prop="tax_mphone" :rules="rules.tax_mphone" class="ins-inv-fi" style="width: 300px;">
                                    <el-input v-model="inv_form.tax_mphone" placeholder="请输入收件人电话" size="small" :disabled="detail" @focus="markInvTouched('tax_mphone')" @change="invSave"></el-input>
                                </el-form-item>
                            </div>
                            <div class="form_item">
                                <span class="mr30">&nbsp;&nbsp;发票备注</span>
                                <el-input v-model="inv_form.invoice_note" placeholder="请输入发票备注" size="small" style="width: 700px;" :disabled="detail" @change="invSave"></el-input>
                            </div>
                        </div>
                    </div>
                </el-col>
            </el-row>
        </div>
        </el-form>
        </div>

        <!-- 查看模式：开票信息描述 -->
        <div v-if="detail">
            <el-descriptions :column="2" border size="medium" class="business_single_basic">
                <el-descriptions-item label="开票类型" label-class-name="basic_label wp15" content-class-name="wp35">{{ inv_form.inv_type }}</el-descriptions-item>
                <el-descriptions-item label="购买方名称" label-class-name="basic_label wp15" content-class-name="wp35">{{ inv_form.unit_name }}</el-descriptions-item>
                <el-descriptions-item label="统一社会信用代码/纳税人识别号" label-class-name="basic_label wp15" content-class-name="wp35">{{ inv_form.unit_code }}</el-descriptions-item>
                <el-descriptions-item label="销售方名称" label-class-name="basic_label wp15" content-class-name="wp35">{{ inv_form.unit_name2 }}</el-descriptions-item>
                <el-descriptions-item label="销售方统一社会信用代码/纳税人识别号" label-class-name="basic_label wp15" content-class-name="wp35">{{ inv_form.unit_code2 }}</el-descriptions-item>
                <el-descriptions-item label="商品服务种类" label-class-name="basic_label wp15" content-class-name="wp35">{{ goodsNameText }}</el-descriptions-item>
                <el-descriptions-item label="规格型号" label-class-name="basic_label wp15" content-class-name="wp35">{{ (tableData_goods[0] && tableData_goods[0].list_standard) || '-' }}</el-descriptions-item>
                <el-descriptions-item label="单位" label-class-name="basic_label wp15" content-class-name="wp35">{{ (tableData_goods[0] && tableData_goods[0].list_unit) || '-' }}</el-descriptions-item>
                <el-descriptions-item label="数量" label-class-name="basic_label wp15" content-class-name="wp35">{{ (tableData_goods[0] && tableData_goods[0].list_number) || '-' }}</el-descriptions-item>
                <el-descriptions-item :label="'单价(' + (inv_form.tax_flag === 'T' ? '含税' : '不含税') + ')'" label-class-name="basic_label wp15" content-class-name="wp35">{{ (tableData_goods[0] && tableData_goods[0].list_price) || '-' }}</el-descriptions-item>
                <el-descriptions-item :label="'金额(' + (inv_form.tax_flag === 'T' ? '含税' : '不含税') + ')'" label-class-name="basic_label wp15" content-class-name="wp35">{{ (tableData_goods[0] && tableData_goods[0].invoice_amt) || '-' }}</el-descriptions-item>
                <el-descriptions-item label="税率/征收率" label-class-name="basic_label wp15" content-class-name="wp35">{{ (tableData_goods[0] && tableData_goods[0].tax_rate) || '-' }}</el-descriptions-item>
                <el-descriptions-item label="税额" label-class-name="basic_label wp15" content-class-name="wp35">{{ (tableData_goods[0] && tableData_goods[0].tax_amt) || '-' }}</el-descriptions-item>
                <el-descriptions-item label="价税合计（大写）" label-class-name="basic_label wp15" content-class-name="wp35">{{ amt_upper }}</el-descriptions-item>
                <el-descriptions-item label="价税合计（小写）" label-class-name="basic_label wp15" content-class-name="wp35">￥{{ amt_sum }}</el-descriptions-item>
                <el-descriptions-item label="收件人邮箱" label-class-name="basic_label wp15" content-class-name="wp35">{{ inv_form.deliver_email || '-' }}</el-descriptions-item>
                <el-descriptions-item label="收件人电话" label-class-name="basic_label wp15" content-class-name="wp35">{{ inv_form.tax_mphone || '-' }}</el-descriptions-item>
                <el-descriptions-item label="发票备注" label-class-name="basic_label wp15" content-class-name="wp35" :span="2">{{ inv_form.invoice_note || '-' }}</el-descriptions-item>
            </el-descriptions>
        </div>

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
        'datacheck-alert': DatacheckAlert
    },
    data() {
        return {
            // 开票类型备选（由 ajax_inv_init 根据 4101 已选 inv_type_no 映射）
            invTypes: [],
            // 商品服务种类备选（由 ajax_inv_init 返回的已选商品）
            goodslists: [],
            // ajax_inv_load 返回的开票单列表（当前功能只支持单张，取第一条）
            invIssues: [],
            invApply: {},
            // 当前编辑用的业务单号/开票序号
            curApplyId: '',
            curInvOrd: '',
            inv_form: {
                inv_type: '',
                no_inv: 'F',
                unit_name: '',
                unit_code: '',
                // 销售方：暂写死便于测试，后续有接口再替换
                unit_name2: '北京科技大学',
                unit_code2: '121000004000022245',
                tax_flag: 'T',
                deliver_email: '',
                tax_mphone: '',
                invoice_note: ''
            },
            tableData_goods: [
                {
                    goods_taxno: '',
                    list_standard: '',
                    list_unit: '',
                    list_number: '',
                    list_price: '',
                    invoice_amt: '',
                    tax_rate: '',
                    tax_amt: ''
                }
            ],
            // Element 官方 rules（由 el-form + el-form-item 驱动）。
            // trigger 用 'manual' 而不是 'blur'：el-input 的 blur/change 会带 trigger 调 validate()，
            // 'manual' 会被 getFilteredRule 过滤掉 -> 平时不出提示；
            // 而 el-form.validate()/validateField() 内部固定传 trigger '' -> 全量规则照样执行。
            // 这样就只在真正要发保存请求那一刻才校验，不会用户填完第一个框三个框就红了。
            rules: {
                unit_code: [
                    { required: true, message: '请填写统一社会信用代码/纳税人识别号', trigger: 'manual' },
                    { pattern: INV_UNIT_CODE_REG, message: '统一社会信用代码应为18位（或15位纳税人识别号）', trigger: 'manual' }
                ],
                deliver_email: [
                    { required: true, message: '请填写收件人邮箱', trigger: 'manual' },
                    { pattern: INV_EMAIL_REG, message: '请输入正确的电子邮箱', trigger: 'manual' }
                ],
                tax_mphone: [
                    { required: true, message: '请填写收件人电话', trigger: 'manual' },
                    { pattern: INV_MOBILE_REG, message: '请输入正确的手机号码', trigger: 'manual' }
                ]
            },
            dataText: '暂无数据'
        };
    },
    computed: {
        // 价税合计（小写）
        amt_sum() {
            const row = this.tableData_goods[0];
            if (!row || row.invoice_amt === '' || row.invoice_amt === null || row.invoice_amt === undefined) {
                return '0.00';
            }
            return formatCurrency(row.invoice_amt, 2) || '0.00';
        },
        // 价税合计（大写）
        amt_upper() {
            const row = this.tableData_goods[0];
            if (!row || !row.invoice_amt) return '零元整';
            const n = parseFloat(String(row.invoice_amt).replace(/,/g, '')) || 0;
            return this.numToChinese(n);
        },
        // 查看模式：商品服务种类文案
        goodsNameText() {
            const row = this.tableData_goods[0];
            if (!row || !row.goods_taxno) return '-';
            const g = this.goodslists.find(item => item.goods_taxno === row.goods_taxno);
            if (g) {
                return g.goods_name + '——' + Math.trunc(Number(g.taxrate)) + '%';
            }
            return row.goods_taxno;
        }
    },
    created() {
        this.load();
    },
    methods: {
        // 加载组件信息函数名固定为load
        load() {
            // 链路：inv_init（类型/商品备选与已选）→ inv_load（开票列表）→ inv_editInit（取第一条明细）
            // 查看模式第一步走 ExpenseApplyUQuery 的 query_load_UBankArrV2Inv
            this.invInit(() => {
                this.invLoad(() => {
                    // 接口支持多张，当前功能只取第一条
                    if (this.invIssues.length > 0) {
                        const first = this.invIssues[0];
                        this.curApplyId = first.apply_id || '';
                        this.curInvOrd = first.inv_ord || '';
                        this.invEditInit();
                    }
                });
            });
        },
        // 保存组件信息函数名固定为save(如果有)
        save() {
            if (this.detail) return;
            this.invSave();
        },
        // 告诉父组件需要刷新，写法固定
        callParentFunc() {
            this.$emit('re-load', '');
        },
        /**
         * ajax_inv_save：保存填写的开票信息（文本框 @change、数量/单价/金额失焦时调用）
         * formDatas JSON 字段: unit_name, unit_code, list_standard, list_unit,
         *   list_number, list_price, invoice_amt, tax_amt,
         *   deliver_email, tax_mphone, invoice_note, tax_flag
         */
        invSave() {
            // 查看模式不保存
            if (this.detail) return;
            // 防抖：连续修改时只发最后一次
            if (this._invSaveTimer) {
                clearTimeout(this._invSaveTimer);
            }
            this._invSaveTimer = setTimeout(() => {
                // 必填项未填齐时不调保存接口（库字段有非空约束）
                if (!this.validateInvForm()) {
                    return;
                }
                // 严格格式：后端不做校验，所以前端查出有错就不提交（提示由 validateInvFormat 亮出来）
                this.validateInvFormat((valid) => {
                    if (!valid) return;
                    this.postInvSave();
                });
            }, 300);
        },
        // 真正发 inv_save 请求（必填 + 严格格式都通过后才会走到这里）
        postInvSave() {
            const row = this.tableData_goods[0] || {};
            const formDatas = {
                unit_name: this.inv_form.unit_name || '',
                unit_code: this.inv_form.unit_code || '',
                list_standard: row.list_standard || '',
                list_unit: row.list_unit || '',
                list_number: row.list_number || '',
                list_price: row.list_price || '',
                invoice_amt: row.invoice_amt || '',
                tax_amt: row.tax_amt || '',
                deliver_email: this.inv_form.deliver_email || '',
                tax_mphone: this.inv_form.tax_mphone || '',
                invoice_note: this.inv_form.invoice_note || '',
                tax_flag: this.inv_form.tax_flag || 'T'
            };
            axios({
                method: 'post', url: '/ExpenseApplyUBankArrV2',
                data: {
                    ajax: true, act: 'inv_save',
                    // 有值则后端更新该序号；空则新建（maxOrd+1）
                    inv_applyOrd: this.curInvOrd || '',
                    formDatas: JSON.stringify(formDatas)
                }
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    const objMap = res.objectMap || {};
                    const invIssue = objMap.inv_issue || {};
                    const invIssuedtl = objMap.inv_issuedtl || {};
                    // 后端重算后的税额/金额/单价回填
                    if (invIssuedtl.list_taxamount !== undefined && invIssuedtl.list_taxamount !== null) {
                        this.tableData_goods[0].tax_amt = this.formatTwoDecimals(invIssuedtl.list_taxamount);
                    }
                    if (invIssuedtl.list_amount !== undefined && invIssuedtl.list_amount !== null) {
                        this.tableData_goods[0].invoice_amt = this.formatTwoDecimals(invIssuedtl.list_amount);
                    }
                    if (invIssuedtl.list_price !== undefined && invIssuedtl.list_price !== null) {
                        this.tableData_goods[0].list_price = this.formatTwoDecimals(invIssuedtl.list_price);
                    }
                    if (invIssue.inv_ord) {
                        this.curInvOrd = invIssue.inv_ord;
                    }
                    // 曾有数据检测提示时：保存后重跑 inv_datacheck，并通知框架刷新
                    if (this.datacheck_msg) {
                        this.invDatacheck(() => {
                            this.callParentFunc();
                        });
                    }
                } else {
                    Valert({ showClose: true, type: 'error', msg: res.message });
                }
            }).catch(function (error) {
                Valert({ msg: error });
            });
        },
        /**
         * ajax_inv_datacheck：校验开票信息并写入 runtime_alertinfo
         */
        invDatacheck(callback) {
            axios({
                method: 'post', url: '/ExpenseApplyUBankArrV2',
                data: { ajax: true, act: 'inv_datacheck' }
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    callback && callback();
                } else {
                    Valert({ showClose: true, type: 'error', msg: res.message });
                }
            }).catch(function (error) {
                Valert({ msg: error });
            });
        },
        /**
         * 保存前校验必填项（对应库表非空字段）
         * 未填齐返回 false，不调接口；实时输入过程中静默跳过
         * 注意：这里只管"能不能发请求"的必填/数值项；严格格式（信用代码/邮箱/手机）由
         *      validateInvFormat() 单独校验 —— 它是发请求前的第二道门，不过就不提交
         */
        validateInvForm() {
            const row = this.tableData_goods[0] || {};
            const toNum = (v) => parseFloat(String(v == null ? '' : v).replace(/,/g, ''));
            const str = (v) => String(v == null ? '' : v).trim();

            if (!str(this.inv_form.unit_name)) return false;
            if (!row.goods_taxno) return false;
            if (!str(row.list_unit)) return false;
            if (!(toNum(row.list_number) > 0)) return false;
            if (!(toNum(row.list_price) > 0)) return false;
            if (!(toNum(row.invoice_amt) > 0)) return false;

            return true;
        },
        /**
         * 严格格式校验：出提示，并通过回调告知是否全部通过（invSave 据此决定发不发请求）
         * （rules 的 trigger 是 'manual'，失焦不会自己触发，所以不会出现"填完第一个框三个框就红了"）
         * 参与校验的字段 = 碰过的（含碰过又留空的必填） ∪ 有内容的（比如上次保存带回来的回填值，
         * 即使这次没碰过，内容是错的也要提示）；只有「没碰过 + 空」才跳过 —— 用户还没填到那里，不能提前标红
         */
        validateInvFormat(callback) {
            const done = typeof callback === 'function' ? callback : function () {};
            // 正在打字的那个字段不判（300ms 防抖的保存会撞上半成品），其余字段照常校验、照常拦
            const focused = this.invFocusedCol();
            const cols = this.invTipCols().filter((c) => c !== focused);
            const form = this.$refs.invForm;
            if (!cols.length || !form) { done(true); return; }
            let pending = cols.length;
            let valid = true;
            cols.forEach((prop) => {
                // field.validate('', cb) 的 cb 第一个参数是错误文案，空串表示通过
                form.validateField(prop, (message) => {
                    if (message) valid = false;
                    if (--pending === 0) done(valid);
                });
            });
        },
        // 本次要参与严格格式校验的字段
        invTipCols() {
            const touched = this._invTouched || {};
            const vals = this.inv_form || {};
            return ['unit_code', 'deliver_email', 'tax_mphone'].filter((c) => {
                const v = vals[c] == null ? '' : String(vals[c]).trim();
                return touched[c] || v !== '';
            });
        },
        // 记录用户碰过哪些字段（非响应式即可，只在方法里读）
        markInvTouched(col) {
            if (!this._invTouched) this._invTouched = {};
            this._invTouched[col] = true;
        },
        // 当前焦点落在哪个受校验的输入框上（不在则返回 null）
        invFocusedCol() {
            const ae = document.activeElement;
            if (!ae) return null;
            const map = [['fiCode', 'unit_code'], ['fiEmail', 'deliver_email'], ['fiPhone', 'tax_mphone']];
            for (let i = 0; i < map.length; i++) {
                const it = this.$refs[map[i][0]];
                if (it && it.$el && it.$el.contains(ae)) return map[i][1];
            }
            return null;
        },
        /**
         * ---- 数量 / 单价 / 金额：输入限制、格式化回填与三方联动 ----
         * 写法参考 multi_expense_apply_car50Tables.js 的金额输入框：
         * 聚焦 restore（还原纯数字）、输入 check（只放行数字与小数）、失焦 format（千分位+两位小数回填）
         */
        // 数值化：去掉千分位后转 float，空值/非法返回 NaN
        numVal(v) {
            if (v === '' || v === null || v === undefined) return NaN;
            return parseFloat(String(v).replace(/,/g, ''));
        },
        // 数量只保留数字与小数、不加千分位（后端 list_number 走 ntrim，逗号会原样入库）
        formatQtyVal(val) {
            if (val === '' || val === null || val === undefined) return '';
            const n = parseFloat(String(val).replace(/,/g, ''));
            if (isNaN(n)) return '';
            return n.toFixed(2);
        },
        // 聚焦：还原成纯数字便于编辑，并记住焦点时的数值（供失焦判断是否真的改过）
        numFocus(index, col) {
            restore(this, 'tableData_goods', col, index);
            this._numFocusVal = this.numVal(this.tableData_goods[index][col]);
        },
        // 输入：只放行数字与小数，并实时联动另一个字段
        numInput(index, col) {
            check(this, 'tableData_goods', col, index);
            this.linkNum(col);
        },
        // 失焦：格式化回填；仅当数值确实变化时才重算联动并保存
        numBlur(index, col) {
            const row = this.tableData_goods[index];
            if (!row) return;
            if (col === 'list_number') {
                row.list_number = this.formatQtyVal(row.list_number);
            } else {
                format(this, 'tableData_goods', col, index);
            }
            const before = this._numFocusVal;
            const after = this.numVal(row[col]);
            this._numFocusVal = undefined;
            const changed = isNaN(before) ? !isNaN(after) : before !== after;
            if (!changed) return;
            this.linkNum(col);
            this.invSave();
        },
        // 联动入口：金额是被算出来的结果，单价则由金额反推
        linkNum(col) {
            if (col === 'invoice_amt') {
                this.calcPrice();
            } else {
                this.calcAmt();
            }
        },
        // 金额 = 数量 × 单价
        calcAmt() {
            const row = this.tableData_goods[0];
            if (!row) return;
            const num = this.numVal(row.list_number);
            const price = this.numVal(row.list_price);
            if (isNaN(num) || isNaN(price) || num <= 0 || price <= 0) return;
            this.$set(row, 'invoice_amt', formatCurrency(num * price, 2));
        },
        // 单价 = 金额 ÷ 数量
        calcPrice() {
            const row = this.tableData_goods[0];
            if (!row) return;
            const num = this.numVal(row.list_number);
            const amt = this.numVal(row.invoice_amt);
            if (isNaN(num) || isNaN(amt) || num <= 0 || amt <= 0) return;
            this.$set(row, 'list_price', formatCurrency(amt / num, 2));
        },
        /**
         * ajax_inv_init / query_load_UBankArrV2Inv：返回 4101 已选的开票类型、商品服务种类
         * objectMap: inv_type / inv_type_no / goods_taxno / invGood
         */
        invInit(callback) {
            // 编辑模式走业务接口；查看模式走 ExpenseApplyUQuery 查询接口
            var req = this.detail
                ? {
                    method: 'post', url: '/ExpenseApplyUQuery',
                    data: {
                        ajax: true, act: 'query_load_UBankArrV2Inv',
                        applyId: this.apply_id
                    }
                }
                : {
                    method: 'post', url: '/ExpenseApplyUBankArrV2',
                    data: { ajax: true, act: 'inv_init' }
                };
            axios(req).then(response => {
                let res = response.data;
                if (res.success) {
                    const objMap = res.objectMap || {};
                    const invGood = objMap.invGood || null;
                    const invType = objMap.inv_type || '';
                    const invTypeNo = objMap.inv_type_no || '';
                    const goodsTaxno = objMap.goods_taxno || '';

                    // 开票类型：按后端映射，01 专票 / 02 普票；当前只回已选，备选即该项
                    this.invTypes = [];
                    if (invType) {
                        this.invTypes.push({ inv_type: invType, inv_type_no: invTypeNo });
                    }
                    this.inv_form.inv_type = invType;

                    // 商品服务种类：后端返回已选 invGood，备选即该项
                    this.goodslists = [];
                    if (invGood && invGood.goods_taxno) {
                        this.goodslists.push({
                            goods_taxno: invGood.goods_taxno,
                            goods_name: invGood.goods_name || '',
                            taxrate: invGood.taxrate || ''
                        });
                        this.tableData_goods[0].goods_taxno = invGood.goods_taxno;
                        // 税率预填（展示用，如 6）
                        if (invGood.taxrate) {
                            this.tableData_goods[0].tax_rate = Math.trunc(Number(invGood.taxrate)) + '%';
                        }
                    } else if (goodsTaxno) {
                        this.tableData_goods[0].goods_taxno = goodsTaxno;
                    }
                    callback && callback();
                } else {
                    Valert({ showClose: true, type: 'error', msg: res.message });
                }
            }).catch(function (error) {
                Valert({ msg: error });
            });
        },
        /**
         * ajax_inv_load：返回开票申请与开票信息列表（支持多张，当前只用第一条）
         * objectMap: invApply / invIssues / ubpApply
         */
        invLoad(callback) {
            axios({
                method: 'post', url: '/ExpenseApplyUBankArrV2',
                data: { ajax: true, act: 'inv_load' }
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    const objMap = res.objectMap || {};
                    this.invApply = objMap.invApply || {};
                    this.invIssues = objMap.invIssues || [];
                    callback && callback();
                } else {
                    Valert({ showClose: true, type: 'error', msg: res.message });
                }
            }).catch(function (error) {
                Valert({ msg: error });
            });
        },
        /**
         * ajax_inv_editInit：按 inv_load 第一条的 apply_id + inv_ord 取开票明细
         * 入参: inv_applyId, inv_applyOrd
         * objectMap: inv_editapply / inv_editissue / inv_editissuedtl
         */
        invEditInit() {
            if (!this.curApplyId) return;
            axios({
                method: 'post', url: '/ExpenseApplyUBankArrV2',
                data: {
                    ajax: true, act: 'inv_editInit',
                    inv_applyId: this.curApplyId,
                    inv_applyOrd: this.curInvOrd
                }
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    const objMap = res.objectMap || {};
                    const editApply = objMap.inv_editapply || {};
                    const editIssue = objMap.inv_editissue || {};
                    const editDtl = objMap.inv_editissuedtl || {};

                    // 购买方 + 附加信息（来自开票明细/申请）
                    // tax_tel 后端字段，前端命名为 tax_mphone
                    this.inv_form.inv_type = editIssue.inv_type || editApply.inv_type || this.inv_form.inv_type;
                    this.inv_form.unit_name = editIssue.unit_name || editApply.unit_name || '';
                    this.inv_form.unit_code = editIssue.unit_code || editApply.unit_code || '';
                    this.inv_form.deliver_email = editIssue.result_email || '';
                    this.inv_form.tax_mphone = editIssue.tax_tel || editIssue.tax_mphone || '';
                    this.inv_form.invoice_note = editIssue.remark || '';
                    // 含税标志：后端在 objectMap 顶层回传（"T" 含税 / "F" 不含税），无值时兜底 T
                    this.inv_form.tax_flag = objMap.tax_flag || this.inv_form.tax_flag || 'T';

                    // 商品服务明细（单行）
                    this.tableData_goods[0].goods_taxno = editDtl.goods_taxno || this.tableData_goods[0].goods_taxno;
                    this.tableData_goods[0].list_standard = editDtl.list_standard || '';
                    this.tableData_goods[0].list_unit = editDtl.list_unit || '';
                    this.tableData_goods[0].list_number = this.formatQtyVal(editDtl.list_number);
                    this.tableData_goods[0].list_price = this.formatTwoDecimals(editDtl.list_price);
                    this.tableData_goods[0].invoice_amt = this.formatTwoDecimals(editDtl.list_amount);
                    // 税率：issuedtl 关联了 Goods.taxrate
                    const taxrate = (editDtl._prop && editDtl._prop.taxrate) || editDtl.taxrate || '';
                    if (taxrate !== '' && taxrate !== null && taxrate !== undefined) {
                        this.tableData_goods[0].tax_rate = Math.trunc(Number(taxrate)) + '%';
                    }
                    this.tableData_goods[0].tax_amt = this.formatTwoDecimals(editDtl.list_taxamount);
                    // 回填完就把有内容的字段校验一遍：刷新后回填的错值要能看到提示
                    if (!this.detail) {
                        this.$nextTick(() => this.validateInvFormat());
                    }
                } else {
                    Valert({ showClose: true, type: 'error', msg: res.message });
                }
            }).catch(function (error) {
                Valert({ msg: error });
            });
        },
        // 金额保留两位小数
        formatTwoDecimals(val) {
            if (val === '' || val === null || val === undefined) return '';
            const n = parseFloat(String(val).replace(/,/g, ''));
            if (isNaN(n)) return '';
            return n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        },
        // 金额转中文大写（简化版，覆盖常见整数/两位小数）
        numToChinese(n) {
            if (!n || isNaN(n)) return '零元整';
            const fraction = ['角', '分'];
            const digit = ['零', '壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖'];
            const unit = [['元', '万', '亿'], ['', '拾', '佰', '仟']];
            const head = n < 0 ? '欠' : '';
            n = Math.abs(n);
            let s = '';
            for (let i = 0; i < fraction.length; i++) {
                s += (digit[Math.floor(n * 10 * Math.pow(10, i)) % 10] + fraction[i]).replace(/零./, '');
            }
            s = s || '整';
            n = Math.floor(n);
            for (let i = 0; i < unit[0].length && n > 0; i++) {
                let p = '';
                for (let j = 0; j < unit[1].length && n > 0; j++) {
                    p = digit[n % 10] + unit[1][j] + p;
                    n = Math.floor(n / 10);
                }
                s = p.replace(/(零.)*零$/, '').replace(/^$/, '零') + unit[0][i] + s;
            }
            return head + s.replace(/(零.)*零元/, '元').replace(/(零.)+/g, '零').replace(/^整$/, '零元整');
        }
    }
};
