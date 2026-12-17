// 报账-出差人员
const ExpenseApplyTravelStaffOld = {
  template:`
    <el-dialog
      title="选择出差人员"
      width="800px"
      :visible.sync="isShowWindow"
      :close-on-click-modal="false"
      @open="selectStaff"
      class="w_center w_select_person">

      <el-tabs v-model="tab_value">
        <el-tab-pane label="校内" name="internal">
          <div class="search_form mb20">
            <el-input style="width:500px" class="common" placeholder="请输入工号，姓名，或部门（可模糊查询）" v-model="vague" size="medium" @keydown.enter.stop.native.prevent="tra_staffSearch()" clearable>
              <el-button slot="append" @click="tra_staffSearch()">搜索</el-button>
            </el-input>
          </div>
          <div class="w_search_tips mb20">当前默认展示前10条记录，您可细化搜索条件查询</div>
          <el-table ref="table" :data="staffLibs" height="400px" @selection-change="(val) => selected = val" class="common" stripe border>
            <template slot="empty" >
              <i :class="table_empty_img"></i>
              <p class="table_empty_text">{{dataText}}</p>
            </template>
            <el-table-column property="uni_no" label="工号" :show-overflow-tooltip="true" :resizable="false" width="200"></el-table-column>
            <el-table-column property="name" label="姓名" :show-overflow-tooltip="true" :resizable="false"></el-table-column>
            <el-table-column property="dpt_name" label="部门" :show-overflow-tooltip="true" :resizable="false"></el-table-column>
            <el-table-column type="selection" width="55" :resizable="false" align="center" disabled="true" :selectable='isDisabled'></el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="校外" name="additional">
          <div class="w_search_tips mb20">可添加多个人员姓名，确认后保存</div>
          <div class="tag_add_people">
            <template v-for="tag in additional">
              <el-tag :closable="tag.uni_no === undefined" @close="additional.splice(additional.indexOf(tag), 1)"
                  :disable-transitions="false" class="tc nowrap" type="info">{{tag.name}}</el-tag>
            </template>
            <el-input class="input_new_tag" v-show="inputVisible" v-model="vague_name" ref="saveTagInput" size="medium"
                @keyup.enter.native="handleInputConfirm" @blur="handleInputConfirm">
            </el-input>
            <el-button v-show="!inputVisible" class="btn_new_tag" size="medium" @click="showInput">+ 添加人员</el-button>
          </div>
        </el-tab-pane>
      </el-tabs>

      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click="travelSave" size="medium" plain round>确定</el-button>
      </span>
    </el-dialog>
  `,
  data() {
    return {
      vague: '',              //查询条件
      vague_name: '',         //人员姓名添加
      additional: [],         //校外人员
      staffLibs: [],          //搜索人员
      selected: [],             //被选中人员
      traveledStaff: [],        //当前正在出差人员
      tableAble: false,        //表格dom是否加载完毕，数据变动也需要重新加载
      isShowWindow: false,    //选择人员弹窗
      tab_value: 'internal',  //tab切换
      inputVisible: false,    //输入框焦点

      dataText:"",    // 空数据文字
      table_empty_img:"",  // 空数据样式
    };
  },
  created(){
    this.tra_staffSearch()
  },
  methods: {
    tra_staffSearch(callback){
      axios({
        method: 'post', url: '/ExpenseApplyUTravel',
        data: {
          ajax: true, act: 'tra_staffSearch', vague: this.vague
        },
      }).then(response => {
        let resp = response.data;
        if(resp.success){
          this.staffLibs = resp.list || []
          this.isShowWindow && this.selectStaff()

          if(this.staffLibs.length === 0){
            this.dataText="暂无数据";
            this.table_empty_img = 'table_empty_img'
          }

          callback && callback()
        }else{
          Valert({msg: resp.message})
        }
      }).catch(function (error) {
        Valert({msg: error})
      })
    },
    travelSave(){
      this.isShowWindow = false
      let addTravelStaff = []
      this.selected.forEach(item => {
        if(this.traveledStaff.indexOf(item.uni_no) === -1)
          addTravelStaff.push(item)
      })
      this.additional.forEach(item => {
        if(item.uni_no === undefined)
          addTravelStaff.push(item)
      })
      if(addTravelStaff.length > 0)
        this.$emit("travelAddStaff", addTravelStaff)
    },
    isDisabled(row){
      this.tableAble = true
      return this.traveledStaff.indexOf(row.uni_no) === -1
    },
    //设置选中状态
    selectStaff(){
      if((this.tab_value === 'internal' && !this.tableAble)) {
        setTimeout(this.selectStaff, 50)
        return
      }
      if(this.tab_value)
        this.$nextTick(() =>{
          this.staffLibs.forEach(item => {
            if(this.traveledStaff.indexOf(item.uni_no) === -1) {
              this.$refs.table.toggleRowSelection(item, false)
            }else {
              this.$refs.table.toggleRowSelection(item, true)
            }
          })
        })
    },
    //焦点切换
    showInput() {
      this.inputVisible = true
      this.$nextTick(_ => {
        this.$refs.saveTagInput.$refs.input.focus()
      })
    },
    //添加校外人员
    handleInputConfirm() {
      let inputValue = this.vague_name
      if (inputValue) {
        this.additional.push({name: inputValue})
      }
      this.inputVisible = false
      this.vague_name = ''
    },
    //同步有差旅信息的人员
    synchronizeStaffTravel(travelDtls){
      let traveledStaff = [], additional = []
      travelDtls.forEach(item => {
        if(item.uni_no && item.uni_no.startsWith('*'))
          additional.push({uni_no: item.uni_no, name: item.name})
        else traveledStaff.push(item.uni_no)
      })
      this.additional = additional
      this.traveledStaff = traveledStaff
    }
  },
};


// 报账-国际差旅 城市间交通费 差旅明细
const ExpenseApplyTravelCar25 = {
  template:`
  <div class="mb20">
    <el-row :gutter="20">
      <el-col :span="3">
        <label class="el-form-item__label"><span class="txt_danger">*</span> 差旅明细：</label>
      </el-col>
      <el-col :span="6">
        <span class="mt5 disib">
<!--          <el-button @click="siteDtls.push({apply_id: apply.apply_id,dateArray: []})" size="mini" type="primary" class="btn_add" plain round>-->
<!--            <i class="el-icon-plus"></i>-->
<!--            添加行程-->
<!--           </el-button>-->
 <el-button size="mini" type="primary" class="btn_add" @click="add" plain round><i class="el-icon-plus"></i>添加人员</el-button>
        </span>
      </el-col>
    </el-row>
    <template v-for="tag in staff">
         <el-tag :closable="true" @close="staff.splice(staff.indexOf(tag), 1)"
             :disable-transitions="false" class="tc nowrap mr10" type="info">{{tag.name}}
              <el-select @change="travelSaveSite" v-model="tag.rank" size="mini" placeholder="选择职级">
                 <el-option v-for="item in staffRank" v-if="item.grid_code" :key="item.grid_code" :label="item.grid_name" :value="item.grid_name"></el-option>
              </el-select>
         </el-tag>
    </template>

    <el-table :data="siteDtls" class="common mt10" border stripe style="width: 100%">
<!--      <el-table-column label="出发时间  →  到达时间" :resizable="false" align="center" width="375px">-->
<!--        <template slot-scope="scope">-->
<!--          <el-date-picker v-model="scope.row.dateArray" @change="dataChange(scope.row, scope.$index)" value-format="yyyy-MM-dd"-->
<!--              type="daterange" range-separator="~" size="small" start-placeholder="开始日期" end-placeholder="结束日期" clearable>-->
<!--          </el-date-picker>-->
<!--        </template>-->
<!--      </el-table-column>-->
      <el-table-column label="开始日期" :resizable="false" width="250">
      <template slot-scope="scope">
        <el-date-picker v-model="scope.row.dateArray[0]" @input="dataChange(scope.row,scope.$index,)" 
          value-format="yyyy-MM-dd" size="small" :key="scope.row.date_departure" placeholder="开始日期">
        </el-date-picker>
      </template>
    </el-table-column>
    <el-table-column label="结束日期" :resizable="false" width="250">
      <template slot-scope="scope">
        <el-date-picker v-model="scope.row.dateArray[1]" @input="dataChange(scope.row, scope.$index)" 
          value-format="yyyy-MM-dd" size="small" :key="scope.row.date_arrive" placeholder="结束日期">
        </el-date-picker>
      </template>
    </el-table-column>
      <el-table-column label="出发地" align="center" :resizable="false"> 
        <template slot-scope="scope">
          <el-input placeholder="出发地区" prop="site_departure" clearable v-model="scope.row.site_departure"
            size="small" @blur="travelSaveSite">
          </el-input>
        </template>
      </el-table-column>
      <el-table-column label="目的地" align="center" :resizable="false">
        <template slot-scope="scope">
          <el-input v-model="scope.row.site_destination" @blur="travelSaveSite" clearable placeholder="目标地区" prop="site_destination" size="small" ></el-input>
        </template>
      </el-table-column>
      <el-table-column label="交通工具" align="center" :resizable="false">
        <template slot-scope="scope">
          <el-select v-model="scope.row.transport_no" @change="travelSaveSite" placeholder="选择交通工具" size="small" class="w150" clearable>
            <el-option v-for="tran in transport" :label="tran.label" :value="tran.value"></el-option>
          </el-select>
        </template>
      </el-table-column>
      <el-table-column label="人数" align="center" :resizable="false">
        <template slot-scope="scope">
          <el-input v-model="scope.row.traveller_cnt" @blur="travelSaveSite" clearable placeholder="人数" size="small"></el-input>
        </template>
      </el-table-column>
      <el-table-column label="" align="center" width="60">
        <template slot-scope="scope">
          <el-button type="text" v-if="scope.$index === 0" @click="siteDtls.push({apply_id: apply.apply_id,dateArray: []})" class="btn_noboder circle_plus" >
            <i class="el-icon-circle-plus-outline"></i>
          </el-button>
          <el-button type="text" v-if="scope.$index !== 0" @click="siteDtls.splice(scope.$index, 1)" class="btn_noboder circle_remove">
            <i class="el-icon-remove-outline"></i>
          </el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
  `,
  props: ['staff'],
  data() {
    return {
      apply: {},
      siteDtls: [],       //差旅信息
      staffRank:[],
      transport: [         //交通工具
        {
          value: '铁路客运',
          label: '铁路客运',
        }, {
          value: '飞机',
          label: '飞机',
        }, {
          value: '轮船',
          label: '轮船',
        }, {
          value: '客车',
          label: '客车',
        }, {
          value: '其他工具',
          label: '其他工具',
        }
      ],
    };
  },
  created(){
    this.siteInit(()=>{
      this.travelRank()
    })
  },
  methods: {
    siteInit(callback) {
      // this.$parent.axios('/ExpenseApplyUTravel25', {
      //   act: 'get',
      //   params: 'apply:siteDtls'
      // }, data => {
      //   this.apply = data.objectMap.apply
      //
      //   //差旅信息
      //   let siteDtls = data.objectMap.siteDtls || []
      //   siteDtls.forEach(item => {
      //     item.dateArray = [item.date_arrive, item.date_departure]
      //   })
      //   if(siteDtls.length === 0)
      //     siteDtls.push({apply_id: this.apply.apply_id, dateArray: []})
      //   this.siteDtls = siteDtls
      //
      //   callback && callback()
      // })
      axios({
        method: 'post', url: '/ExpenseApplyUTravelOld',
        data: {
          ajax: true, act: "load",
        },
      }).then(response => {
        let resp = response.data;
        if(resp.success){
          //差旅行程信息
          let siteDtls = resp.objectMap.siteDtls || []
          siteDtls.forEach(item => {
            item.dateArray = [item.date_departure,item.date_arrive]
          })
          if(siteDtls.length === 0)
            siteDtls.push({apply_id: this.apply.apply_id, dateArray: []})
          this.siteDtls = siteDtls
          this.travelSaveSite()
          callback && callback()
        }else{
          Valert({msg: resp.message})
        }
      }).catch(function (error) {
        Valert({msg: error})
      })
    },
    dataChange(row, index) {
      row.date_departure = row.dateArray[0]
      row.date_arrive = row.dateArray[1]
      if (row.date_arrive && row.date_departure && row.date_departure > row.date_arrive) {
        this.$message.error({duration: 5000, showClose: true, offset: 150, message: "到达时间不应早于出发时间"})
      }
      if(row.date_arrive && row.date_departure){
        this.travelSaveSite()
      }
    },
    add(){
      this.$emit('addStaff');
    },
    //加载差旅人员职级备选
    travelRank(callback){
      axios({
        method: 'post', url: '/ExpenseSolution',
        data: {
          ajax: true, act: 'TravelRank'
        },
      }).then(response => {
        let resp = response.data;
        if(resp.success){
          let staffRank = resp.objectMap.rank || []
          staffRank.push({grid_name: '请选择职级', grid_code: ''})
          this.staffRank = staffRank
          callback && callback()
        }else{
          Valert({msg: resp.message})
        }
      }).catch(function (error) {
        Valert({msg: error})
      });
    },
    travelSaveSite() {
      const fDate = this.siteDtls.map((ele)=>{
        return ele.date_departure
      })
      const tDate = this.siteDtls.map((ele)=>{
        return ele.date_arrive
      })
      const fSite = this.siteDtls.map((ele)=>{
        return ele.site_departure
      })
      const tSite = this.siteDtls.map((ele)=>{
        return ele.site_destination
      })
      const tCnt = this.siteDtls.map((ele)=>{
        return ele.traveller_cnt
      })
      const transport = this.siteDtls.map((ele)=>{
        return ele.transport_no
      })

      let formDatas = {fDate,tDate,fSite,tSite,tCnt,transport}
      this.$emit('travelForm',formDatas,this.staff)
    },
  },
};


// 报账-国际差旅 新
const ExpenseApplyCar25 = {
  template: `
<div>
<!--  行程信息-->
  <expense-apply-travel-car25 @travelForm="saveTravelForm" v-if="isSite"  @addStaff="addStaff" :staff="staff"></expense-apply-travel-car25>
  
<!--  费用信息-->
  <div class="exchange_tips mb20 clearfix">
    <label class="el-form-item__label"><span class="txt_danger">*</span> 费用信息：</label>
    <span class="txt_primary">支付外币，能提供相应有明确汇率的支付记录截图的，请按折算人民币金额填报</span>
    <a href="https://www.boc.cn/sourcedb/whpj/" target="_blank" class="forex fr"><i class="exchange_rate"></i> 参考外汇牌价</a>
  </div>
  
<!--  业务信息-->
  <div class="mb20 clearfix">
    <el-form label-position="top" size="medium">
      <el-row :gutter="20" style="display: flex; flex-wrap: wrap;">
        <el-col v-for="(expDef, i) in expDefs" v-if="expDef && expDef.amt_dealtype !== '2511' && expDef.amt_dealtype !== '2512'" :key="i" :span="12">
          <el-form-item :label="expDef.expend_name + '：'" > 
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
                <el-button type="text" v-if="index === 0" @click="moneys[expDef.expend_code].push({apply_id: apply.apply_id})" class="btn_noboder circle_plus" >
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
  
<!--    汇率信息-->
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
     <template slot="empty" >
                    <i :class="table_empty_img"></i>
                    <p class="table_empty_text">{{dataText}}</p>
                </template>
      <el-table-column prop="fc_code" label="外币代码" align="center" size="120"></el-table-column>
      <el-table-column prop="fc_name" label="外币名称" align="center"></el-table-column>
      <el-table-column label="外币金额" align="right">
        <template slot-scope="scope"><span class="tl" style="width: 100%">{{scope.row.fc_money | currencySymbol}}</span></template>
      </el-table-column>
      <el-table-column label="现汇卖出价（100单位）" align="center">
        <template slot-scope="scope">
          <input-money v-model="scope.row.fc_rate" @blur="rateRemove(scope.$index, scope.row)" size="small" ></input-money>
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
      <el-input v-model="appendix" placeholder="请输入" size="medium" oninput ="value=value.replace(/[^0-9]/g,'')">
        <template slot="suffix">张</template>
      </el-input>
    </div>
  </div>
  
   <expense-apply-travel-staff ref="staff" @travelAddStaff="travelAddStaff" ></expense-apply-travel-staff>
</div>
  `,
  components: {
    'input-money': InputMoney,
    'expense-apply-travel-staff': ExpenseApplyTravelStaffOld,
    'expense-apply-travel-car25': ExpenseApplyTravelCar25
  },
  data() {
    return {
      apply: {},    //业务信息
      moneys: {},   //费用信息
      fcDefs: [],   //外币种类
      fcDefFilters: [],//外币过滤后的
      expDefs: [],  //业务种类信息
      isSite: false, //是否显示差旅信息
      isEditable: false,//是否可编辑
      form: {
        isNeedRefresh: false,
        totalAmt: 0,  //总金额
      },
      appendix: '', //附件
      fcMap: {},    //外汇映射表
      amt_expend_code: '25-0099',
      amt_dealtype: '2512',       //amt_dealtype = 2511 或 2512时的expend_code = 2512时可编辑
      fc_table_key: 0,
      travelForm:{} ,//子组件传递过来的需要最终提交的travel相关的信息
      staff:[],//子组件传递过来的出差人员信息
      newStaff:[], //最终提交的人员信息
      dataText:"",    // 空数据文字
      table_empty_img:"",  // 空数据样式
      vApplyId:"",  // 业务单内存标识码

    }
  },
  created() {
    console.log('国际差旅费')
    this.traInit(() =>{
      this.refreshFc()
    })
    this.$bus.$on("car25Save", (callback) => {
      this.travelSave(()=>{
       this.travelSaveExp(()=>{
         this.busiSave(()=>{
           this.carSave(callback)
         })
       })
      })
    })
    this.$bus.$on("busi25Next", (callback) => { this.busiNext("", callback); });
    // this.axios('/ExpenseApply', {act: 'busi_load'})
  },
  destroyed(){
    this.$bus.$off("car25Save")
    this.$bus.$off("busi25Next")
  },
  methods: {
    saveTravelForm(data,staff){
      this.travelForm = data
      this.newStaff=staff
    },
    addStaff(){
      this.$refs.staff.isShowWindow = true
    },
    travelAddStaff(data){
      const staff = [...this.staff,...data]
      this.staff= [...new Map(staff.map((m) => [m.name, m])).values()];
    },
    isEmpty: function (value) {
      return (value == null || value.length === 0);
    },
    travelSave(callback){
      let flags = []
      for (const formDatasKey in this.travelForm) {
       flags.push(this.travelForm[formDatasKey].some((ele)=> (ele == null || ele.length === 0)))
      }
      if(flags.some(ele=>ele)||flags.length===0){
        this.$bus.$emit("submitError");
        Valert({msg: '请完善差旅明细！'})
      }else if(this.isEmpty(this.appendix)){
        this.$bus.$emit("submitError");
        Valert({msg: '请填写附件数量！'})
      } else if(this.newStaff.length===0||this.staff.length!==this.newStaff.length||this.staff.some((ele)=>this.isEmpty(ele.rank))){
        this.$bus.$emit("submitError");
        Valert({msg: '请添加出差人员或完善职级信息！'})
      } else {
          axios({
            method: 'post', url: '/ExpenseApplyUTravelOld',
            data: {
              ajax: true, act: "saveTravel",formDatas:JSON.stringify(this.travelForm)
            },
          }).then(response => {
            let resp = response.data;
            if(resp.success){
              callback && callback()
            }else{
              this.$bus.$emit("submitError");
              Valert({msg: resp.message})
            }
          }).catch((error)=>{
            this.$bus.$emit("submitError");
            Valert({msg: error})
          })
        }
    },
    clearMoney(index, money){
      if (typeof money.fc_amt === 'string' && money.fc_amt.trim().length === 0) {
        this.refreshFc()
      }
    },
    // 验证业务信息
    busiNext: function(mdlNo, callback){
      let _this = this;
      axios({
        method: 'post', url: '/ExpenseApply',
        data: {
          ajax: true, act: 'busi_next', ignore: mdlNo
        },
        // loading: loading
      }).then(response => {
        let resp = response.data;
        if(resp.success){
          callback && callback();
        }else{
          this.$bus.$emit("submitError");
          verifyErr(resp.message, (mdlNo) => {
            this.busiNext(mdlNo, callback);
          }, _this);
        }
      }).catch((error)=>{
        this.$bus.$emit("submitError");
        Valert({msg: error});
      });
    },
    carSave(callback){
      let formDatas = {}
      const staff = this.newStaff.map((ele)=>{
        return ele.uni_no + '/' + ele.name + '#' + ele.rank
      })
      if(this.amt_dealtype==='2511'){
        formDatas = {'busiCodes':this.amt_expend_code,'apply_invcnt':this.appendix,'traveller':staff.join()}
      }else if(this.amt_dealtype==='2512'){
        formDatas = {'busiCodes':this.amt_expend_code,['amt'+this.amt_expend_code]:this.form.totalAmt.toString(),'apply_invcnt':this.appendix,'traveller':staff.join()}
      }
      axios({
        method: 'post', url: '/ExpenseApply',
        data: {
          ajax: true, act: 'car_save', formDatas: JSON.stringify(formDatas), vApplyId:this.vApplyId,
        },
      }).then(response => {
        let resp = response.data;
        if (resp.success) {
          callback && callback();
        } else {
          this.$bus.$emit("submitError");
          Valert({msg: resp.message})
        }
      }).catch((error)=>{
        this.$bus.$emit("submitError");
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
        if(resp.success){
          this.dataText="暂无数据";
          this.table_empty_img = 'table_empty_img'
            axios({
              method: 'post', url: '/ExpenseApply',
              data: {
                ajax: true, act: 'car_init'
              },
              //loading:{ target:".form_car"}
            }).then(response => {
              let resp = response.data;
              if(resp.success){
                this.appendix = resp.objectMap.apply.invoice_cnt
                 if (resp.objectMap.apply.app_params01){
                   this.staff = resp.objectMap.apply.app_params01.slice(1,-1).split(',').map((ele,index,arr)=>{
                       return {
                         uni_no: ele.split('/')[0].slice(1),
                         name : ele.split('/')[1].split('#')[0],
                         rank:ele.split('#')[1].slice(0,-1)
                       }
                   })
                }
                // 防止业务单窜内存
                this.vApplyId = resp.objectMap.vApplyId || "";
              }else{
                Valert({msg: resp.message});
              }
            }).catch(function (error) {
              Valert({msg: error});
            });
          //业务信息,业务种类
          this.expDefs = resp.objectMap.busiDefs || []
          this.expDefs.forEach(item =>{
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
            if(resp.success){
              //外币信息
              let fcMap = {}
              this.fcDefs = resp.objectMap.fctype||[]
              //生成map，方便快速查找

              this.fcDefs.forEach(fc => fcMap[fc.fc_code] = fc)
              this.fcMap = fcMap

              //费用种类
              let moneys = {}
              this.expDefs.forEach(item => {
                //先进行空值填充，避免undefined错误
                moneys[item.expend_code] = []
                if (item.amt_dealtype === '2011')   //当含有国外城市间交通费时，显示差旅信息表
                  this.isSite = true
              })
              //读取费用金额
              resp.objectMap.expendfc.forEach(item => {
                //导入保存的数据
                moneys[item.expend_code].push(item)   //导入业务金额
                if (item.fc_code !== undefined && item.fc_code !== '' &&    // 导入汇率
                    item.fc_rate !== undefined && item.fc_rate !== '' && Number(item.fc_rate) > 0) {
                  this.fcMap[item.fc_code].fc_rate = Number(item.fc_rate).toFixed(2)
                }
              })
              //当业务没有数据时，自动填充空值
              this.expDefs.forEach((item, index) => {
                if(moneys[item.expend_code].length === 0)
                  moneys[item.expend_code].push({})
              })
              this.moneys = moneys
              callback && callback()
            }else{
              Valert({msg: resp.message})
            }
          }).catch(function (error) {
            Valert({msg: error})
          })
          // this.busiDefs.forEach(travel => {
          //   if(travel.appExp === undefined)
          //     travel.appExp = {}
          //   this.infoMap[travel.amt_dealtype] = travel.expend_code
          // })
          // callback && callback();
        }else{
          Valert({msg: resp.message})
        }
      }).catch(function (error) {
        Valert({msg: error})
      })

      // this.axios('/ExpenseApplyUTravel25', {
      //   act: 'get',
      //   params: 'apply:fcDefs:expDefs:moneys'
      // }, data => {
      //   this.apply = data.objectMap.apply
      //   //外币信息
      //   let fcMap = {}
      //   this.fcDefs = data.objectMap.fcDefs
      //   //生成map，方便快速查找
      //   data.objectMap.fcDefs.forEach(fc => fcMap[fc.fc_code] = fc)
      //   this.fcMap = fcMap
      //
      //   //费用种类
      //   let moneys = {}
      //   data.objectMap.expDefs = data.objectMap.expDefs || []
      //   data.objectMap.expDefs.forEach(item => {
      //     //先进行空值填充，避免undefined错误
      //     moneys[item.expend_code] = []
      //     if (item.amt_dealtype === '2011')   //当含有国外城市间交通费时，显示差旅信息表
      //       this.isSite = true
      //   })
      //   //读取费用金额
      //   data.objectMap.moneys.forEach(item => {
      //     //导入保存的数据
      //     moneys[item.expend_code].push(item)   //导入业务金额
      //     if (item.fc_code !== undefined && item.fc_code !== '' &&    // 导入汇率
      //         item.fc_rate !== undefined && item.fc_rate !== '' && Number(item.fc_rate) > 0) {
      //       this.fcMap[item.fc_code].fc_rate = Number(item.fc_rate).toFixed(2)
      //     }
      //   })
      //   //当业务没有数据时，自动填充空值
      //   data.objectMap.expDefs.forEach((item, index) => {
      //     if(moneys[item.expend_code].length === 0)
      //       moneys[item.expend_code].push({})
      //   })
      //   this.moneys = moneys
      //
      //   //业务信息,业务种类
      //   // this.expDefs = data.objectMap.expDefs
      //   // data.objectMap.expDefs.forEach(item =>{
      //   //   if("2511" === item.amt_dealtype || "2512" === item.amt_dealtype){
      //   //     this.amt_expend_code = item.expend_code
      //   //     this.amt_dealtype = item.amt_dealtype
      //   //   }
      //   // })
      //   callback && callback()
      // })
    },
    //保存业务金额信息
    travelSaveExp(callback) {
      let formDatas = {}
      let moneys = {}
      for (const moneysKey in this.moneys) {
        if(this.moneys[moneysKey][0].fc_amt&&Number(this.moneys[moneysKey][0].fc_amt)>0 ){
          formDatas['amt'+moneysKey] = this.moneys[moneysKey].map((ele)=>{
            return ele.fc_amt||''
          })
          formDatas['fc'+moneysKey] = this.moneys[moneysKey].map((ele)=>{
            return ele.fc_code||''
          })
        }
      }

      // this.expDefs.forEach((item, index) => {
      //   let moneyArray = this.moneys[item.expend_code]
      //   moneyArray.forEach(money => {
      //     if (money.fc_amt && Number(money.fc_amt) > 0) {
      //       let fc = this.fcMap[money.fc_code]
      //       moneys.push({
      //         fc_amt: money.fc_amt,
      //         fc_code: money.fc_code,
      //         expend_code: item.expend_code,
      //         fc_rate: fc === undefined ? '' : fc.fc_rate,
      //         index: index,
      //       })
      //     }
      //   })
      // })
      // formDatas = moneys
      let rates='';
      rates = this.fcDefFilters.map((ele)=>{
        return [ele.fc_code,'<3>',ele.fc_rate,'<2>']}).flat().join('')

      // this.axios(
      //     '/ExpenseApplyUTravelOld',
      //     {
      //       act: 'saveCurrencys',
      //       form: JSON.stringify(formDatas)
      //     }, data => {
      //       callback && callback()
      //     }
      // )
      formDatas = {...formDatas,rates}
      axios({
        method: 'post', url: '/ExpenseApplyUTravelOld',
        data: {
          ajax: true, act: "saveCurrencys",formDatas:JSON.stringify(formDatas)
        },
      }).then(response => {
        let resp = response.data;
        if(resp.success){
          callback && callback()
        }else{
          Valert({msg: resp.message})
        }
      }).catch(function (error) {
        Valert({msg: error})
      })
    },
    // 发送axios信息
    axios(url, params, callback) {
      const _this = this
      axios({
        method: 'post', url: url,
        data: Object.assign({ajax: true}, params),
      }).then(response => {
        if (response.data.success) {
          callback && callback(response.data)
        } else {
          this.$bus.$emit("submitError");
          Valert({msg:response.data.message});
        }
      }).catch(error => {
        this.$bus.$emit("submitError");
        Valert({msg:error})
      })
    },
    //验证汇率信息，相同业务不能有多个同样的货币类型
    verifyFc(index, moneys) {
      let set = {}
      moneys.forEach(money => {
        if (money.fc_code === undefined || money.fc_code === '' || set[money.fc_code] === undefined) {
          set[money.fc_code] = {}
        }else {
          this.$message.error({duration: 5000, showClose: true, offset: 150, message: "当前费用类型已经存在"})
          moneys[index].fc_code = undefined
        }
      })
      this.refreshFc()
    },
    //对结汇表进行重运算
    refreshFc(index, row) {
      let set = {}
      //计算结汇表格中的外币总数额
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
      //对结汇后的人民币金额进行重运算
      this.fcDefs.forEach(item => {
        if (set[item.fc_code] === undefined)
          item.fc_money = 0
        if (item.fc_rate && Number(item.fc_rate) > 0)
          item.money = parseFloat(item.fc_money) * parseFloat(item.fc_rate) / 100
      })
      this.refreshTableFc()
    },
    //刷新整个表格，只加入被选中的外币
    refreshTableFc(){
      let fcDefFilters = []
      this.fcDefs.forEach(item =>{
        if(item.fc_money && Number(item.fc_money) > 0)
          fcDefFilters.push(item)
      })
      this.fcDefFilters = fcDefFilters
      this.fc_table_key++
      this.travelSaveExp(()=>{
        this.carSave( () => this.refreshTotalAmt())
      }
      )
    },
    //汇率变化时调用，会强制刷新表格
    rateChange: function (index, row) {
      if (row.fc_rate && Number(row.fc_rate) >= 0) {
        row.money = parseFloat(row.fc_money) * parseFloat(row.fc_rate) / 100
        this.refreshRowTableFc(index,row)
      }
    },
    rateRemove: function (index, row){
      if (Number(row.fc_rate) >= 100000) {
        Valert({msg:'整数部分不能超出5位'})
        return
      }
      if(row.fc_rate && Number(row.fc_rate) >= 0){
        this.rateChange(index,row)
      }else {
        row.fc_rate = '0';
        this.rateChange(index,row)
      }

    },
    //刷新表格一整行的数据
    refreshRowTableFc(index, row){
      let copy = Object.assign({}, row)
      this.$set(this.fcDefFilters, index, copy)
      index = this.fcDefs.indexOf(row)
      this.fcDefs[index] = copy
      this.fcMap[copy.fc_code] = copy
      this.travelSaveExp(() =>
          this.refreshTotalAmt()
      )
    },
    //保存业务
    busiSave(callback) {
      let param = {}
      param['open' + this.amt_expend_code] = 'T'
      param['amt' + this.amt_expend_code] = Number(this.form.totalAmt).toFixed(2)
      param = JSON.stringify(param)
      this.axios('/ExpenseApply',
          {act: 'busi_save', formDatas: param, vApplyId:this.vApplyId},
          data => {
               this.carSave(callback);
            // this.$bus.$emit("refreshBusi", "busi")
            // callback && callback()
          })
    },
    refreshTotalAmt(){
      let sum = 0
      this.fcDefs.forEach(item => {
        if (item.money && Number(item.money) > 0)
          sum += Number(item.money)
      })
      if (Number(sum) > 0) {
        this.form.isNeedRefresh = true
        this.form.totalAmt = Number(sum).toFixed(2)
      }
      this.form.isNeedRefresh && this.busiSave(()=>{this.$bus.$emit("refreshBusi", "busi")})
    },
  },
  filters: {
    currencySymbol(value) {
      if (!value) return "0.00"
      value = Number(value).toFixed(2)    //保留两位
      value = Number(value).toLocaleString()          //每三位加 ','符号
      if (value.indexOf('.') === -1)
        return value + '.00'
      if (value.indexOf('.') === value.length - 2)
        return value + '0'
      return value
    }
  }
};