
const InsDef1001 = {
    template: `
    <div class="expense_apply_inv">
      <!-- detail 模式：只读展示（确认页等），表格 + 纸质发票合计 append 插槽 -->
      <template v-if="detail">
        <app-area-title>票据信息</app-area-title>
        <el-table
                v-loading="tableLoading"
                :data="invreceive"
                stripe
                border
                class="common"
        >
          <template slot="empty">
            <p>无电子发票</p>
          </template>
          <el-table-column type="index" width="60" align="center" label="序号" :resizable="false"></el-table-column>
          <el-table-column label="发票号码" width="250" prop="invoice_no" align="left" show-overflow-tooltip="true" resizable="false">
            <template slot-scope="scope">
              {{ scope.row.invoice_no }}
            </template>
          </el-table-column>
          <el-table-column label="开票内容" prop="contents" align="left" show-overflow-tooltip="true" resizable="false">
            <template slot-scope="scope">
              {{ scope.row.contents }}
            </template>
          </el-table-column>
          <el-table-column label="销售方" prop="seller_name" align="left" show-overflow-tooltip="true" resizable="false">
            <template slot-scope="scope">
              {{ scope.row.seller_name }}
            </template>
          </el-table-column>
          <el-table-column label="金额" width="160" prop="total_taxamount" align="right" show-overflow-tooltip="true" resizable="false">
            <template slot-scope="scope">
              {{ formatCurrency(scope.row.total_taxamount) }}
            </template>
          </el-table-column>
          <template slot="append">
            <div class="paper-inv-append">
              <div class="row" v-if="paperInvInfo().paperAmt > 0">
                <span class="label">纸质发票金额合计:</span>
                <span class="amt">{{ formatCurrency(paperInvInfo().paperAmt) }}</span>
              </div>
              <div class="row" v-if="paperInvInfo().show">
                <span class="label">合计（大写）:</span>
                <span class="big">{{ paperInvInfo().big }}</span>
                <span class="label">合计（小写）:</span>
                <span class="amt">{{ formatCurrency(paperInvInfo().total) }}</span>
              </div>
            </div>
          </template>
        </el-table>
        <el-divider v-if="divider"></el-divider>
      </template>
      <template v-else>
      <el-row>
        <el-col>
          <app-area-title>{{title}}</app-area-title>
        </el-col>
      </el-row>
      <el-row :gutter="20" class="mt5">
        <el-col :span="24">
          <div>
            <el-tabs v-model="inv_mode">
                <el-tab-pane label="移动端扫描提取" name="inv_scan">
                </el-tab-pane>              
                <el-tab-pane label="上传图片从发票池提取" name="inv_img">
                </el-tab-pane>     
                <el-tab-pane label="按票号从发票池提取" name="inv_no">
                </el-tab-pane>                       
            </el-tabs>
          </div>
        </el-col>
        <el-col :span="15">
          <template v-if="inv_mode === 'inv_no'">
          <div>
            <div class="search_form">
              <el-form label-position="left">
                <el-form-item label="增值税票：">
                    <el-input :style="{'width':'calc(100% - 200px)'}" v-model="invoice_no" placeholder="请输入发票右上角20位发票号码精确搜索"
                        clearable @keydown.enter.native.prevent="handleEnterAdd">  <i :style="{'font-size':'16px','top':'1px'}" slot="suffix" class="el-icon-circle-plus-outline pr"
                        @click="addUnis=true"></i></el-input>  <el-button ref="addBtn" :style="{'margin-left':'20px !important'}" type="primary" plain round size="medium" @click="handleEnterAdd('btn')" icon="el-icon-plus">添加</el-button>
                </el-form-item>
                <el-form-item label="非税票据：">
                    <el-button ref="addBtn2" :style="{'margin-left':'20px !important'}" type="primary" plain round size="medium" @click="verifyDialog = true" icon="el-icon-plus">新增认证</el-button>
                </el-form-item>                
              </el-form>                  
            </div>              
          </div>
          </template>
          <template v-else-if="inv_mode === 'inv_img'">
                <div class="wp100">
                    <el-upload
                            class="wp100"
                            ref="upload"
                            multiple
                            :show-file-list="false"
                            :file-list="fileList"
                            :on-success="successFile"
                            :action="'/ExpenseApplyUInsV2?resp=true&act=inv_upload&vApplyId='+ apply_id"
                            drag
                            accept=".png,.jpg,.jpeg,.pdf"
                            :before-upload="beforeUpload"
                            :on-error="errorFile"
                            :auto-upload="true">
                        <i class="el-icon-upload"></i>
                        <div v-loading="uploading" element-loading-text="上传中..." class="el-upload__text"><em>点击上传票据影像</em></div>
                    </el-upload>
                </div>
          </template>  
          <template v-else-if="inv_mode === 'inv_scan'">
                    <div class="wp100 difl" :style="{'gap':'20px'}">
                        <div class="pr info difl" :style="{'width':'200px','height':'130px','top':'20px','flex-direction':'column','justify-content':'center','padding':'0 20px 0 20px'}">
                          <span><i class="el-icon-warning mr5"></i>增值税与非税票据均支持提取</span>
                        </div>
                        <div class="tc">
                          <p class="txt_gray f14">打开微信“扫一扫”提取</p>
                          <el-image
                              style="width: 130px; height: 130px"
                              src="/ExpenseApplyUInsV2?ajax=true&act=inv_createQR">
                          </el-image>                        
                        </div>
                    </div>
          </template> 
          </el-col>
      </el-row>          
      <el-row :gutter="20" class="mt5" v-loading="searching">
        <div>
          <el-col :span="6" v-for="i in invoices" class="mb10" :key="i.doc_id">
            <div class="inv_box pointer" @click="i.inv_type !== '36'?loadInvImg('look', i):null" :style="{ cursor: i.inv_type !== '36' ? '' : 'default' }">
              <p class="p5" :style="{'height': '29px','box-sizing': 'border-box'}"><span class="overText disib wp95">{{i.contents}}</span><i class="f14 txt_primary el-icon-delete fr pointer" @click.stop="invDeleteConfirm(i.invoice_no)"></i></p>
              <template v-if="i.inv_type !== '36'">
                <p class="p5 f12 txt_gray">{{i.seller_name}}</p>
                <p class="p5 f12 txt_gray">发票号码：{{i.invoice_no}}</p>              
              </template>
              <template v-else>
                <p class="p5 f12 txt_gray">发票代码：{{i.invoice_no.slice(0,8)}}</p>
                <p class="p5 f12 txt_gray">发票号码：{{i.invoice_no.slice(-10)}}</p>              
              </template>
              <p class="invoice p5"><span class="fr"><i class="icon_check"></i> 已查验</span></p>
              <p class="flex_between footer">
                <span>
                  <span class="tag">{{i.inv_type !== '36'?'增值税发票':'财政非税票据'}}</span>
                  <span class="f12 txt_gray">{{formatDate(i.invoice_date)}}</span>
                </span>
                <span class="f16">￥{{i.total_taxamount | formatAmount}}</span>
              </p>
            </div>
          </el-col>        
        </div>         
        </el-row>
        <div class="tr pr">
            <el-pagination
                    @current-change="currentChange"
                    :page-size.sync="pagData[0]"
                    :current-page.sync="pagData[1]"
                    layout="prev, pager, next"
                    :total="pagData[2]">
            </el-pagination>
        </div> 
        <div class="mt10 mb10 difl" :style="{'align-items':'center'}">
            <el-checkbox :value="paperinv_chk" @change="paperChkChange">我有纸质发票需要报销，金额：</el-checkbox>
            <el-input ref="paperAmtInput" v-model="paperinv_amt" size="small" :style="{'width':'110px'}" placeholder="" @change="paperAmtChange"></el-input>
            <span class="ml5">元</span>
        </div>
      <el-divider v-if="divider"></el-divider>
      <el-dialog title="票号批量添加" :visible.sync="addUnis" class="full_form w_center" width="420px"
        :close-on-click-modal="false">
        <el-input type="textarea" :rows="4" placeholder="" v-model="textarea">
        </el-input>
        <div slot="footer" class="dialog-footer">
            <el-button type="primary" @click="addUnis=false" round plain>取消</el-button>
            <el-button type="primary" @click="inputchange()" round plain>确定</el-button>
        </div>
      </el-dialog>
      <el-dialog title="查看票据图像" :visible.sync="showImg" class="full_form w_center" width="750px"
        :close-on-click-modal="false">
          <div class="pic_contain">
                    <el-row :gutter="20">
                        <el-col :span="24" class="inv_area">
                            <p class="p5"><i v-show="fileList.length" class="el-icon-paperclip"></i>&nbsp;<span>{{fileList.length===0?'':fileList[0].name}}</span></p>
                            <div class="pic pr">
                                <div class="picture">
                                    <el-image
                                          style="height: 315px"
                                          class="wp100"
                                          fit="contain"
                                          :src="invSrc"
                                          :preview-src-list="invSrcList">
                                        <div slot="error" class="image-slot flex_middle flex_center" style="height: 345px">
                                            <i class="el-icon-picture-outline f30"></i>
                                        </div>
                                    </el-image>
                                    <div class="wp100 hp100 tip_contain" style="pointer-events: none" v-show="invSrc">
                                        <div class="pictrue_tip click tc">
                                            <span><i class="f18 el-icon-picture-outline"></i> 点击查看大图</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </el-col>
                    </el-row>
                </div>
      </el-dialog>
        <el-dialog title="新增发票认证" :visible.sync="verifyDialog" width="420px" class="w_center"
            :close-on-click-modal="false" @close="closeVerify">
            <el-form ref="verifyFormRef" :model="verifyForm" :rules="verifyRules" size="small" class="form_full form_check"
                label-width="auto">
                <el-row :gutter="20">
                    <el-col :span="24">
                        <el-form-item label="发票代码：" prop="invcode">
                            <el-input v-model="verifyForm.invcode" placeholder="请输入发票代码（8位）"></el-input>
                        </el-form-item>
                    </el-col>
                    <el-col :span="24">
                        <el-form-item label="发票号码：" prop="inv_no">
                            <el-input v-model="verifyForm.inv_no" placeholder="请输入发票号码（10位）"></el-input>
                        </el-form-item>
                    </el-col>      
                    <el-col :span="24">
                        <el-form-item label="开票日期：" prop="date">
                          <el-date-picker
                                  v-model="verifyForm.date"
                                  type="date"
                                  style="width: 100%"
                                  size="medium"
                                  value-format="yyyyMMdd"
                                  placeholder="请选择开票日期">
                          </el-date-picker>
                        </el-form-item>
                    </el-col>     
                    <el-col :span="24">
                        <el-form-item label="价税合计：" prop="amt">
                            <el-input v-model="verifyForm.amt" placeholder="请输入价税合计金额"></el-input>
                        </el-form-item>
                    </el-col>                                                    
                    <el-col :span="24">
                        <el-form-item label="校验码：" prop="verify_code">
                            <el-input v-model="verifyForm.verify_code" placeholder="请输入校验码"></el-input>
                        </el-form-item>
                    </el-col>                     
                </el-row>
            </el-form>
            <span slot="footer" class="dialog-footer">
                <el-button type="primary" size="medium" plain round @click="verifyInv()">确认</el-button>
            </span>
        </el-dialog>
      </template>
    </div>
  `,
    props: {
        title: String,
        apply_id: String,
        detail: {
            type: Boolean,
            default: false
        },
        divider: {
            type: Boolean,
            default: true
        },
    },
    components:{
      'app-area-title': AppAreaTitle
    },
    data() {
        return {
          uploading:false,       // 上传票据状态
          searching:false,       // 查询票据状态
          invoices:[],           // 票据列表
          dialogInv:false,       // 添加弹窗
          inv_docs:[],           // 查验列表
          searchForm:{           // 筛选
            vague:'',
            dateBegin:'',
            dateEnd:'',
            amt_less:'',
            amt_more:'',
          },
          pickerOptionsFrom: {   // 日期限制
            disabledDate:(time)=> {
              if (this.searchForm.dateEnd !== "" && this.searchForm.dateEnd!==null) {
                return time.getTime() > new Date(this.searchForm.dateEnd).getTime();
              }
            },
          },
          pickerOptionsTo: {
            disabledDate: (time) => {
              if (this.searchForm.dateBegin!== "" && this.searchForm.dateBegin!==null) {
                return time.getTime() < new Date(this.searchForm.dateBegin).getTime();
              }
            },
          },
          dialogInvImage:false, // 查看图像
          invoice:[],           // 当前发票
          type:'',              // 区分上传&查看
          showImg:false,
          fileList:[],          // 上传列表
          current: 1,
          inv_mode:'inv_scan', // 默认扫码
          inv_mode_sub:false,    // 是否非税
          paperinv_amt:'',        // 纸质票据报销金额（与后端参数名一致）
          paperinv_chk:false,     // checkbox显示态：有金额就勾，没金额就不勾
          invoice_no:'',      // 按票号添加的输入值
          // activeInvMode:'inv_pool'    // 从票据池提取还是从票据夹选择
          addUnis:false,      // 票号批量添加弹窗
          textarea:'',         // 批量票号输入
          invoice_nos:'',      // 选择票据参数
          verifyDialog:false, // 认证弹窗默认false
          verifyRules:{
                    invcode: [
                        { required: true, message: '请输入发票代码', trigger: ['blur'] }
                    ],
                    inv_no: [
                        { required: true, message: '请输入发票号码', trigger: ['blur'] }
                    ],      
                    date: [
                        { required: true, message: '请选择开票日期', trigger: ['blur'] }
                    ],   
                    amt: [
                        { required: true, message: '请输入价税合计金额', trigger: ['blur'] }
                    ],   
                    verify_code: [
                        { required: true, message: '请输入校验码', trigger: ['blur'] }
                    ], 
                  },                                                                        
          verifyForm:{
            invcode:'',
            inv_no:'',
            verify_code:'',
            date:'',
            amt:''
          },
          pagData:[12,1,0],
          invreceive:[],        // detail 模式：已添加票据列表
          paperinv_amt:'',      // detail 模式：纸质发票金额（query_load_UIV2Inv 返回）
          tableLoading:false    // detail 模式：表格加载态
        }
    },
    created() {
      if (this.detail) {
        this.queryLoadInv();
      }
    },
    mounted() {
      if (!this.detail) {
        this.inv_appLoad(() => this.inv_appPagging(1));
      }
    },
    beforeDestroy() {
    },
    destroyed() {
    },
    methods: {
        // 加载组件信息函数名固定为load
        load() {
            console.log('load');
            if (this.detail) {
                this.queryLoadInv();
                return;
            }
            this.inv_appLoad(() => this.inv_appPagging(1))
        },
        // 告诉父组件需要刷新，写法固定
        callParentFunc() {
            this.$emit("re-load", "");
        },
        // detail 模式：加载已添加票据（原确认页 query_load_UIV2Inv 同接口）
        queryLoadInv() {
            this.tableLoading = true;
            axios({
                method: 'post', url: '/ExpenseApplyUQuery',
                data: {
                    ajax: true, act: 'query_load_UIV2Inv', applyId: this.apply_id,
                },
            }).then(response => {
                this.tableLoading = false;
                let resp = response.data;
                if (resp.success) {
                    let objectMap = resp.objectMap || {};
                    this.invreceive = objectMap.invreceive || [];
                    this.paperinv_amt = objectMap.paperinv_amt || '';
                } else {
                    Valert({msg: resp.message});
                }
            }).catch((error) => {
                this.tableLoading = false;
                Valert({msg: error});
            });
        },
        // 纸质发票金额合计 / 大写小写合计（append 插槽显示，不进数据行）
        paperInvInfo() {
            const pv = Number(this.paperinv_amt) || 0;
            let invSum = 0;
            (this.invreceive || []).forEach(r => {
                invSum += Number(String(r.total_taxamount == null ? '' : r.total_taxamount).replace(/,/g, '')) || 0;
            });
            const total = invSum + pv;
            return {
                show: pv > 0 || total > 0,
                paperAmt: pv,
                total: total,
                big: numToChinese(total)
            };
        },
      formatInvoice(invoice_no){
        const result = Array.from(
            new Set(  // Set 自动去重
                invoice_no
                    .replace(/，/g, ',')           // 中文逗号转英文逗号
                    .split(/,|，|\s+/)              // 按逗号或空格分割
                    .map(item => item.trim())       // 去除空格
                    .filter(item => item !== '')    // 过滤空值
            )
        );
        return result.join(',')
      },
      inputchange() {
          this.invoice_no = this.textarea.split('\n').join(",")
          this.addUnis = false
      },
      handleClose() {
        this.fileList = []
        this.invoice_no = ''
        this.invoice_nos = ''
        this.invoice = []
      },
      toggleInv(inv) {
        inv.isChosen = !inv.isChosen;
      },
            changePage(page) {
                if(this.current === this.invoice.length && page === 1) {
                    this.current = 1;
                } else if(this.current === 1 && page === -1) {
                    this.current = this.invoice.length;
                } else {
                    this.current += page;
                }
            },
      // 加载已选列表
      inv_appLoad(callback) {
        axios({
          method: 'post', url: '/ExpenseApplyUInsV2',
          data: {
            ajax: true, act: 'inv_appLoad',
          },
        }).then(response => {
          let resp = response.data;
          if (resp.success) {
            const objectMap = resp.objectMap || {}
            let invoices = resp.list || [];
            this.invoices = invoices
            this.pagData = resp.pagging || [12,1,0]
            // .map(item => Object.assign(item, item.vatInvoices));
            this.paperinv_amt = objectMap.paperinv_amt || ''
            this.paperinv_chk = !!this.paperinv_amt
            callback && callback()
          } else {
            Valert({msg: resp.message});
          }
        }).catch(function (error) {
          Valert({msg: error});
        });
      },
      // 切换当前页
      paperChkChange(val) {
        this.paperinv_chk = val
        if (!val) {
          // 没金额就不勾：清空本地金额并提交（后端当前对空值跳过，见交付说明）
          this.paperinv_amt = ''
          this.paperSave()
        } else {
          // 勾选后聚焦金额输入框等待输入
          this.$nextTick(() => {
            const input = this.$refs.paperAmtInput
            if (input) {
              input.focus()
            }
          })
        }
      },
      // 纸质票据金额确认（失焦/回车触发）
      paperAmtChange(val) {
        const amt = (val == null ? '' : String(val)).trim()
        if (amt === '') {
          // 没金额就不勾
          this.paperinv_amt = ''
          this.paperinv_chk = false
          this.paperSave()
          return
        }
        if (!/^\d+(\.\d{1,2})?$/.test(amt) || Number(amt) <= 0) {
          Valert({msg: '纸质票据金额必须为大于0的数字，最多两位小数'});
          return
        }
        this.paperinv_amt = amt
        this.paperinv_chk = true
        this.paperSave()
      },
      // 保存纸质票据金额：复用 inv_save，invoice_no 传空只走金额分支
      paperSave() {
        axios({
          method: 'post', url: '/ExpenseApplyUInsV2',
          data: {
            ajax: true, act: 'inv_save',
            invoice_no: '',
            paperinv_amt: this.paperinv_amt || '',
          },
        }).then(response => {
          let resp = response.data;
          if (!resp.success) {
            Valert({msg: resp.message});
          }
        }).catch(function (error) {
          Valert({msg: error});
        });
      },
      // 切换当前页
      currentChange(currentPage) {
          if (Number.isInteger(currentPage) && currentPage > 0) {
             this.inv_appPagging(currentPage);
          }
      }, 
      inv_appPagging(page_now_inv){
        axios({
          method: 'post', url: '/ExpenseApplyUInsV2',
          data: {
            ajax: true, act: 'inv_appPagging', page_now_inv, page_size_inv:this.pagData[0] || 12
          },
        }).then(response => {
          let resp = response.data;
          if (resp.success) {
            let invoices = resp.list || [];
            this.invoices = invoices
            // this.pagData = resp.pagging || [12,1,0]
            // .map(item => Object.assign(item, item.vatInvoices));
          } else {
            Valert({msg: resp.message});
          }
        }).catch(function (error) {
          Valert({msg: error});
        });
      },    
      // 非税校验
      verifyInv(){
        this.$refs.verifyFormRef.validate((valid) => {
          if (valid) {
            this.inv_mode_sub = true
            this.loadInvs(() => this.invSelect(()=>{
              this.invoice_no = ''
              this.verifyDialog = false
            }))
          } else {
            // 验证失败，表单会显示错误信息
            return false
          }
        })
        this.$refs['addBtn2'].$el.blur()
      },
      closeVerify(){
        this.inv_mode_sub = false
        Object.assign(this.verifyForm, {
            invcode:'',
            inv_no:'',
            verify_code:'',
            date:'',
            amt:''
          })        
      },
        formatDate(value) {
            if (!value) return ''
            const str = String(value).trim()
            
            // yyyy-mm-dd hh:mm:ss
            if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(str)) {
                return str.slice(0, 10)
            }
            
            // 8位纯数字
            if (/^\d{8}$/.test(str)) {
                return `${str.slice(0, 4)}-${str.slice(4, 6)}-${str.slice(6, 8)}`
            }
            
            // yyyy-mm-dd
            if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
                return str
            }
            
            return ''
        },       
      // 加载查验发票
      loadInvs(callback) {
        this.searching = true
        let invoice_no = ''
        if(this.inv_mode === 'inv_no' && !this.inv_mode_sub){
            if(!this.invoice_no){
                this.searching = false
                return Valert({msg: '请输入票号后再点击搜索'});
            }
          this.invoice_no = this.formatInvoice(this.invoice_no) 
          invoice_no = this.invoice_no
        }else if(this.inv_mode_sub){
          invoice_no = Object.values(this.verifyForm).join('|')
        }
        axios({
          method: 'post', url: '/ExpenseApplyUInsV2',
          data: {
            ajax: true, act: 'inv_search',invoice_no
          },
        }).then(response => {
          let resp = response.data;
          if (resp.success) {
            this.searching = false
            let objMap = resp.objectMap || {};
            let inv_docs = objMap.inv_docs || [];
            let not_founds = objMap.not_founds || ''
            let sel_inv_nos = objMap.sel_inv_nos || ''
            if(!!not_founds || !!sel_inv_nos){
              let msg = not_founds ? (`未查询到发票：${not_founds} `+'<br>'):''
              msg += sel_inv_nos?`重复添加发票：${sel_inv_nos}`:''
              Valert({msg, type:"error", dom: true})
            }
            if(!inv_docs.length){
              this.invoice_nos = ''
              this.fileList = []
              return Valert({msg:"未查询到该发票", type:"error"});
            }
            // 被查询到
                // 已被添加
                // 正常(被其他人添加、正常可被选)
            // 未查询到
            this.invoice = inv_docs.map(item => Object.assign(item, item.vatInvoices, item._prop));
            if(JSON.stringify(this.invoice) != '{}' || JSON.stringify(this.invoice) != '[]'){
              // this.showImg = true;
              this.invoice_nos = this.invoice.map(({invoice_no}) => invoice_no).join(',')
            } else {
              Vwarning({msg:"添加失败！请重试", type:"error"});
            }
            callback && callback();

          } else {
            this.searching = false
            this.fileList = [];
            this.showImg = false;
            Valert({msg: resp.message});
          }
        }).catch(function (error) {
          this.searching = false
          Valert({msg: error});
        });
      },
      handleEnterAdd(flag){

        this.loadInvs(() => this.invSelect(()=>{
          this.invoice_no = ''
        }))
        if(flag){
          this.$refs['addBtn'].$el.blur()
        }
      },     
      // 保存已选
      invSelect(callback) {
        // 整理数据
        axios({
          method: 'post', url: '/ExpenseApplyUInsV2',
          data: {
            ajax: true, act: 'inv_save', invoice_no: this.invoice_nos,
          },
        }).then(response => {
          let resp = response.data;
          const objectMap = resp.objectMap || {}
          if (resp.success) {
            this.dialogInv = false;
            const errorMsgs = objectMap.errorMsgs || []
            if(errorMsgs.length){
              let msg = ''
              if(errorMsgs.length >1){
                msg = errorMsgs.map(_msg => 
                  `<div style="margin: 5px 0; padding: 2px 0;">${_msg}</div>`
                ).join('');
              }else{
                msg = errorMsgs.join(',')
              }
              Valert({msg, dom: true });
            }
            this.load(() => this.inv_appPagging(1))
            callback && callback()
          } else {
            Valert({msg: resp.message});
            this.invoice_no = ''
            this.invoice_nos = ''
            this.fileList = []
          }
        }).catch(function (error) {
          Valert({msg: error});
          this.invoice_no = ''
          this.invoice_nos = ''
          this.fileList = []
        });
      },
      invDeleteConfirm(invoice_no){
        let obj = {
                    msg: '是否确认删除该票据',
                    type: "warning",
                    confirmButtonText: "确定",
                    cancelButtonText: "取消",
                    callback: () => this.invDelete(invoice_no)
                };
        Vconfirm(obj)
      },
      // 删除已选
      invDelete(invoice_no) {
        axios({
          method: 'post', url: '/ExpenseApplyUInsV2',
          data: {
            ajax: true, act: 'inv_delete', invoice_no,
          },
        }).then(response => {
          let resp = response.data;
          if (resp.success) {
            Vwarning({msg: '操作成功！', type: 'success'});
            this.load(() => this.inv_appPagging(1))
          } else {
            Valert({msg: resp.message});
          }
        }).catch(function (error) {
          Valert({msg: error});
        });
      },
      // 上传图像&查看图像
      loadInvImg(type, item) {
        this.type = type;
        this.current = 1
        if(type === 'look'){
          this.showImg = true;
          this.invoice =item
          // this.invoice = Object.assign(item, item.vatInvoices) || {};
        } else {
          this.showImg = false;
          this.dialogInv = false;
        }
        this.dialogInvImage = true;
      },
      // 上传成功
      successFile(response, file, fileList) {
              this.loadInvs(
                () => this.invSelect(()=>{
                  this.fileList = []
                })
              )
      },
      // 上传失败
      errorFile(err, file, fileList) {
        Valert({msg: err});
        this.fileList = [];
      },
      // 上传前验证
      beforeUpload(file) {
        let suffix = file.name.substring(file.name.lastIndexOf(".") + 1);
        let list = ["png", "jpg", "jpeg", "svg", "pdf"];
        if (list.indexOf(suffix.toLowerCase()) === -1) {
          Valert({msg: '只能上传jpg、png、jpeg、svg、pdf格式的文件'});
          return false;
        }
      },
      uploadFile() {
          this.uploading = true
          const formData = new FormData()  //  用FormData存放上传文件
          this.fileList.forEach(item => {
              formData.append('file', item.raw)
              formData.append('vApplyId', this.apply_id)
          })
          axios({
              method: 'post', url: '/ExpenseApplyUInsV2?act=inv_upload&resp=true&vApplyId='+ this.apply_id,
              data: formData,
          }).then(response => {
              this.uploading = false
              this.loadInvs(
                () => this.invSelect(()=>{
                  this.fileList = []
                })
              )
          }).catch(function (error) {
              this.uploading = false
              this.fileList = []
              Valert({msg: error});
          });
      },
      // 限制只能上传一个文件
      changeFile(file, fileList) {
        // if (fileList.length > 1) {
        //   fileList.splice(0, 1);
        // }
        // this.fileList = fileList;
        this.fileList = fileList;
        const length = fileList.length;
        setTimeout(() => {
            if(length === this.fileList.length) {
                this.uploadFile()
            }
        }, 200);
      },
    },
    watch: {

    },
    filters: {
      // 格式化金额
      formatAmount: function (value) {
        if (!value) return "0.00";
        if(value.startsWith('-')){
          value=value.substr(1)
        }
        value = Number(value).toFixed(2);
        value = Number(value).toLocaleString();
        if(value.indexOf('.') === -1)
          value += '.00';
        if(value.indexOf('.') === value.length - 2)
          value += '0';
        return value
      },
    },
    computed:{
      invSrc:function () {
        if(this.invoice.length>0) {
            return '/ExpenseApplyUInsV2?act=inv_imgLoad&ajax=true&ord=1&doc_id=' + this.invoice[this.current - 1].doc_id
        }
        if(this.invoice.doc_id) {
            return '/ExpenseApplyUInsV2?act=inv_imgLoad&ajax=true&ord=1&doc_id=' + this.invoice.doc_id
        }
        return ''
      },
      invSrcList:function () {
        if(this.invoice.length>0) {
            return ['/ExpenseApplyUInsV2?act=inv_imgLoad&ajax=true&ord=1&doc_id=' + this.invoice[this.current - 1].doc_id]
        }
        if(this.invoice.doc_id) {
            return ['/ExpenseApplyUInsV2?act=inv_imgLoad&ajax=true&ord=1&doc_id=' + this.invoice.doc_id]
        }
        return ''
    }
  },
};
