// 报账-选经费卡（component版：支持按 prj_codedef 过滤经费项目列表）
// 弹窗-项目预算明细
const CptExpenseApplyFundBgtwin = {
  template: `
    <el-dialog 
      title="项目预算"
      :visible="isShowBudget"
      :close-on-click-modal ="false"
      @close="$emit('update:isShowBudget', false)"
      class="w_center w_budget"
      width="900px"
    >
      <el-descriptions :column="2" border size="medium" class="business_single_basic" v-if="flderArr.length">
          <el-descriptions-item v-for="(fld, idx) in flderArr" :key="idx" :label="fld.field_name" label-class-name="basic_label wp15" content-class-name="wp35">{{fld.value}}</el-descriptions-item>
      </el-descriptions>
      <el-form label-position="left" size="medium" label-width="80px" v-else>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="项目代码">
              <el-input :value="prjInfo1.prj_code" :disabled="true" size="medium"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="项目名称">
              <el-input :value="prjInfo1.prj_name" :disabled="true" size="medium"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="项目余额">
              <el-input :value="prjInfo1.balance_val" :disabled="true" size="medium"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="负责人">
              <el-input :value="prjInfo1._prop.fzr" :disabled="true" size="medium"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-divider content-position="left" class="line_name">{{bgtTitle}}</el-divider>
      <div class="disib fr mt10">
          <el-button icon="el-icon-upload2" type="primary" plain size="small" round @click="goExport">导出</el-button>
      </div>
      <el-table 
        class="common small"
        height="380" 
        stripe
        border 
        :data="bgtamts" 
        highlight-current-row="true"
        :cell-style="cellStyle"
        :row-class-name="$emit('tableRowCur')">
        <template slot="empty" >
            <i :class="table_empty_img"></i>
            <p class="table_empty_text">{{dataText}}</p>
        </template>
        <!-- <el-table-column label="序号" type="index" align="center" width="80px" :resizable="false"></el-table-column>-->
        <el-table-column label="预算代码" prop="dm" :show-overflow-tooltip="true" :resizable="false"></el-table-column>
        <el-table-column label="预算名称" prop="dmm" width="200px" :show-overflow-tooltip="true" :resizable="false"></el-table-column>
        <el-table-column label="预算数" prop="bgt_amt" align="right" :resizable="false" :formatter="el_tableCurrency"></el-table-column>
        <el-table-column label="执行数" prop="bm0a" align="right" :resizable="false" :formatter="el_tableCurrency"></el-table-column>
        <el-table-column label="预扣数" prop="zzzc0a" align="right" :resizable="false" :formatter="el_tableCurrency"></el-table-column>
        <el-table-column label="余额" prop="balance_val" align="right" :resizable="false" :formatter="el_tableCurrency"></el-table-column>
      </el-table>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click="$emit('update:isShowBudget', false)" size="medium" plain round>确 定</el-button>
      </span>
    </el-dialog>
  `,
  props: ['isShowBudget', 'bgtObj'],
  data() {
    return {
      bgtTitle:'',
      prjInfo1: {
        _prop: {}
      },
      bgtamts:[],           // 预算明细
      flderArr:[],          // 适配化参数
      dataText: "",         // 空数据文字
      table_empty_img: "",  // 空数据样式
    }
  }
  ,
  watch: {
    'isShowBudget':{
      handler(val){
        if(val){
          // 基本信息
          this.prjInfo1 = deepclone(this.bgtObj.prjInfo);
          this.prjInfo1.balance_val = formatCurrency(Number(this.prjInfo1.balance_val).toFixed(2), 2)
          this.bgtTitle = this.prjInfo1.prj_code + '-' + this.prjInfo1.prj_name + '-预算明细';
          // 预算明细
          this.bgtamts = this.bgtObj.bgtamts || [];
          if (this.bgtamts.length === 0) {
            this.dataText = "暂无数据";
            this.table_empty_img = 'table_empty_img';
          } else {
            // 增加合计行
            let total = this.bgtObj.bgtTotal || {};
            total.dm = '合计';
            this.bgtamts.push(total);
            this.bgtamts.map(item => {
              item.bgt_amt = parseFloat(item.a1) + parseFloat(item.a2) + parseFloat(item.a3);
            });
          }
          // 适配化参数
          this.flderArr = this.bgtObj.flder ? this.bgtObj.flder.flds : [];
        }
      }
    },
  },
  methods: {
    copy(obj) {
      if (typeof obj === "object") {
        let object = {};
        object = JSON.parse(JSON.stringify(obj));
        return object
      }
    },
    paddingNum(num) {
      if (typeof (num) != 'undefined') {
        if (typeof (num) != 'string') {
          num = num.toString();
        }
        let logo = "";
        if (num < 0) {
          logo = "-";
          num = -num;
        }
        let arr = num.split(".");
        let str = arr[0].split("").reverse();
        let index = str.length / 3;
        for (let i = 0; i < index; i++) {
          str.splice(3 * (i + 1) + i, 0, ",")
        }
        if (str[str.length - 1] === ',') {
          str = str.slice(0, str.length - 1)
        }
        arr[0] = str.reverse().join("");
        if (arr.length > 1) {
          str = logo + arr[0] + '.' + arr[1]
        } else {
          str = logo + arr[0]
        }
        return str
      }
    },
    // 合计行样式
    cellStyle({row, column, rowIndex, columnIndex}){
      if(rowIndex === this.bgtamts.length-1){
        return {"color":"#004a99", "fontWeight":"bold"}
      }
    },
    // 经费项目分项信息
    goExport(){
      axios({
        method: 'post', url: '/ExpenseApply',
        data: { ajax: true, act: 'fund_budget_export', prj_code: this.prjInfo1.prj_code},
        loading: {target:'.w_budget'},
      }).then(response => {
        let resp = response.data;
        if (resp.success) {
          window.location.href = "/ExpenseApply?down=" + Base64.encode(resp.objectMap.OutfileName) + "&b6cset=utf-8";
        } else {
          Valert({ msg: resp.message });
        }
      }).catch(function (error) {
        Valert({ msg: error });
      });
    },
  },
};
// 增加经费项目的弹窗
const CptExpenseApplyFundAddFundwin = {
  template: `
    <el-dialog 
      :visible="isShowAddFund"
      :close-on-click-modal ="false"
      @close="handleAddFundClose"
      class="w_center"
      width="500px"
    >
      <span slot="title" :style="addFundDialogTitleStyle">
        新增项目
      </span>
      <el-form label-position="left" ref="addFundFormRef" :model="Form" size="medium" label-width="91px">
        <el-row :gutter="20">
          <el-col :span="23" class="mb10">
            <el-form-item 
              label="项目名称"
              prop="prj_name"
              :rules="{ required: true, message: '项目名称不能为空', trigger: 'blur' }"
              >
              <el-input v-model="Form.prj_name" size="medium" placeholder="请输入项目名称"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="23" class="mb10">
            <el-form-item 
              label="负责人"
              prop="prj_chargeUid"
              :rules="{required: true, validator:() =>{}}"
              ref="prjChargeFormItem"
              >
              <el-autocomplete
                ref="prjChargeAutocomplete"
                :style="longWidth"
                class="inline-input"
                clearable
                v-model="prjCharge"
                :fetch-suggestions="queryPrjCharge"
                placeholder="请输入工号/姓名"
                :trigger-on-focus="false"
                @select="handlePrjChargeSelect"
                @input="handlePrjChargeInput"
                @blur="handlePrjChargeBlur"
                :popper-class="poperClassName"
                @clear="handlePrjChargeClear"
                @focus="handlePrjChargeFocus"
              >
            </el-autocomplete>
            <!-- <span slot="error"
            class="item-error">
            自定义内容格式不正确
          </span> -->
            </el-form-item>
          </el-col>
          <el-col :span="23" class="mb10">
            <el-form-item 
              label="部门" 
              prop="dptName"
              :rules="{ required: true, message: '部门不能为空', trigger: 'change' }"
              >
              <el-select 
                v-model="Form.dptName" 
                placeholder="请选择部门" 
                :style="longWidth" 
                @change="handleSelectDpt"
                clearable
                >
                <el-option
                  v-for="item in adapts"
                  :key="item.dpt_code"
                  :label="item.dpt_name"
                  :value="item.dpt_name">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="23" class="mb10">
            <el-form-item>
            <span slot="label" style="padding-left: 11.28px">结题日期</span>
              <el-date-picker
                :style="longWidth"
                value-format="yyyy-MM-dd"
                v-model="Form.rpYearTo"
                type="date"
                placeholder="选择日期">
              </el-date-picker>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" :disabled="Form.prj_name === '' || Form.dptName === '' || prjCharge === ''" :key="addFundButtonKey" @click.once="handleAddFundConfirm" size="medium" plain round>确 定</el-button>
      </span>
    </el-dialog>
  `,
  style: {
  },
  props: ['isShowAddFund'],

  data() {
    return {
      // 弹窗样式--标题
      addFundDialogTitleStyle: {
        paddingLeft: '5px',
        fontSize: '20px',
        fontWeight: 'bold',
        borderLeft: '5px solid var(--hq-primary)',
        display: 'inline-block'
      },
      // 给新增项目经费的确定按钮加一个key, 这样可以使得不会只能点击一次
      addFundButtonKey: 1,
      // 日期选择器、select框宽度
      longWidth: {
        width: '349px'
      },
      prjsChecked: [], // 从兄弟组件拿到的已选项目信息
      adapts: [], // 部门select框列表
      staffs: [], // 负责人模糊搜索结果列表
      poperClassName: '', // 模糊搜索列表的类名, 默认为空
      prjCharge: '', // 项目负责人id和姓名
      // 表单数据
      Form: {
        rpYearTo: '', // 结题日期
        dptCode: '', // 选中的部门id
        dptName: '',// 选中的部门名称
        prj_chargeUid: '', // 项目负责人id
        prj_charge: '', // 项目负责人姓名
        prj_name: '', // 项目名称
      },
      vApplyId: "",    // 业务单内存标识码
    }
  },
  created() {
    // 监听组件数据传输, 拿到已选经费数据
    this.$bus.$on("addFundAction", (obj, applyId) => {
      this.prjsChecked = obj;
      this.vApplyId = applyId;
    })
  },
  mounted() {
    // 仅在接受到兄弟组件传值fund60AddButton为true时, 加载loadAdapts
    this.$bus.$on("fund60AddButton", (val) => {
      val && this.loadAdapts()
    });

  },
  methods: {

    copy(obj) {
      if (typeof obj === "object") {
        let object = {};
        object = JSON.parse(JSON.stringify(obj));
        return object
      }
    },
    paddingNum(num) {
      if (typeof (num) != 'undefined') {
        if (typeof (num) != 'string') {
          num = num.toString();
        }
        let logo = "";
        if (num < 0) {
          logo = "-";
          num = -num;
        }
        let arr = num.split(".");
        let str = arr[0].split("").reverse();
        let index = str.length / 3;
        for (let i = 0; i < index; i++) {
          str.splice(3 * (i + 1) + i, 0, ",")
        }
        if (str[str.length - 1] === ',') {
          str = str.slice(0, str.length - 1)
        }
        arr[0] = str.reverse().join("");
        if (arr.length > 1) {
          str = logo + arr[0] + '.' + arr[1]
        } else {
          str = logo + arr[0]
        }
        return str
      }
    },
    // 获取部门列表
    loadAdapts() {
      axios({
        method: 'post', url: '/ExpenseSolution',
        data: {
          ajax: true, act: 'vs_depart'
        }
      }).then(response => {
        let resp = response.data;
        if (resp.success) {
          this.adapts = resp.objectMap.vs_dpt
        } else {
          Valert({ msg: resp.message });
        }
      }).catch(function (error) {
        Valert({ msg: error });
      });
    },
    // 模糊搜索负责人
    queryPrjCharge(vague, cb) {
      // 按照工号或者姓名搜索负责人返回列表
      axios({
        method: 'post', url: '/ExpenseSolution',
        data: {
          ajax: true, act: 'staffSearch', stypes: '1,2,3,4,5,6,7', vague
        }
      }).then(response => {
        let resp = response.data;
        if (resp.success) {
          // 获取负责人列表数据
          this.staffs = resp.objectMap.staffs ?? []
          // staffs数据不为空时
          if (this.staffs.length !== 0) {
            const staffNames = this.staffs.map(({ uni_no, name, dpt_name }) => { return { value: `${uni_no}-${name}${dpt_name === '' ? '' : ('【' + dpt_name + '】')}`, uni_no, name } })
            // 数据不为空的时候搜索列表的类名改为空, 防止一开始为空后修改搜索条件还是空的样式效果
            this.poperClassName = ''
            // 返回给模糊搜索框
            cb(staffNames);
            // this.$refs.prjChargeAutocomplete.activated=true
            //  ||this.$refs.prjChargeAutocomplete.handleFocus()
          } else {
            // staffs数据为空时
            const noStaffMsg = [{ value: '没有找到符合条件的结果' }]
            // 数据为空时的模糊搜索列表的类名修改
            this.poperClassName = 'noPrjChargeData'
            cb(noStaffMsg)
          }

        } else {
          Valert({ msg: resp.message });
        }
      }).catch(function (error) {
        Valert({ msg: error });
      });
    },
    // 选中负责人后input框显示
    handlePrjChargeSelect(chargeObj) {
      // 是否已经按过负责人选择框
      this.isChargeSelected = true
      this.Form.prj_chargeUid = chargeObj.uni_no
      this.Form.prj_charge = chargeObj.name
      this.prjCharge = `${chargeObj.uni_no}-${chargeObj.name}`
      this.$nextTick(() => {
        this.$refs.prjChargeFormItem.rules.validator = (rule, value, callback) => {
          callback()
        }
      })
    },
    // 负责人模糊搜索框中值变动, 监听el-complete中的数据, 并弹出错误
    handlePrjChargeInput() {
      this.isChargeSelected = false
      this.$nextTick(() => {
        this.$refs.prjChargeFormItem.rules.validator = (rule, value, callback) => {
          if (this.prjCharge === '') callback(new Error('负责人不能为空'))
          else if (this.isChargeSelected == false) callback(new Error('负责人未正确选择'))
          else callback()
        }
      })
    },
    handlePrjChargeBlur() {
      this.$nextTick(() => {
        this.$refs.prjChargeFormItem.rules.validator = (rule, value, callback) => {
          if (this.prjCharge === '') callback(new Error('负责人不能为空'))
          else if (this.isChargeSelected == false) callback(new Error('负责人未正确选择'))
          else callback()
        }
      })
    },
    // 负责人模糊搜索框清空的回调, 解决clear后无法再次搜索的bug
    handlePrjChargeClear() {
      this.isChargeSelected = false
      this.$nextTick(() => {
        this.$refs.prjChargeFormItem.rules.validator = (rule, value, callback) => {
          if (this.prjCharge === '') callback(new Error('负责人不能为空'))
          else if (this.isChargeSelected == false) callback(new Error('负责人未正确选择'))
          else callback()
        }
      })
      this.$refs.prjChargeAutocomplete.handleFocus()
      // document.activeElement.input()
      // this.$refs.prjChargeAutocomplete.activated=true ||this.$refs.prjChargeAutocomplete.handleFocus()
    },
    handlePrjChargeFocus() {
      this.$nextTick(() => {
        this.$refs.prjChargeFormItem.rules.validator = (rule, value, callback) => {
          if (this.prjCharge === '') callback(new Error('负责人不能为空'))
          else if (this.isChargeSelected == false) callback(new Error('负责人未正确选择'))
          else callback()
        }
      })
    },
    // select框选中的回调, 将新增项目的数据存入Form对象
    handleSelectDpt(val) {
      // 因为@clear事件也会调用change, 所以先判断非空
      if (val) {
        const selectDpt = this.adapts.find(({ dpt_name }) => dpt_name === val)
        this.Form.dptCode = selectDpt.dpt_code
        this.Form.dptName = selectDpt.dpt_name
      }
    },
    // 部门select框清空的回调
    // handleSelectClear(){
    //   console.log(this.Form)
    // },
    // 添加经费弹窗点确定按钮的回调
    handleAddFundConfirm() {
      const newPrjObj = this.Form;
      this.addFundButtonKey++;
      this.handleAddFundClose(() => this.fundSaveNew(newPrjObj, () => this.fundNextNew()))
    },
    // 添加经费弹窗关闭按钮的回调
    handleAddFundClose(callback) {
      // 清空缓存
      this.Form = {
        rpYearTo: '', // 结题日期
        dptCode: '', // 选中的部门id
        dptName: '',// 选中的部门名称
        prj_chargeUid: '', // 项目负责人id
        prj_charge: '', // 项目负责人姓名
        prj_name: '', // 项目名称
      };
      this.prjCharge = '';
      // 关闭窗口后把验证去掉
      this.$nextTick(() => {
        this.$refs.addFundFormRef.clearValidate()
      });
      // this.isShowAddFund = false, 因为已经emit给兄弟组件, 在外面控制该dialog的visible属性, 所以不需要在内部组件控制visible
      this.$emit('update:isShowAddFund', false)
      callback && callback()
    },
    // 调用fundSave接口, 参数为新增项目的各项参数
    fundSaveNew(newPrjObj, callback) {
      // 初始化接口传值
      let obj = {};
      // 初始化prjCodes
      let prjCodesArr = [];
      // 初始化New项目的index
      let idx = 1;
      // 已选项目存在而且length不为0, 则先读取已选项目code数组
      if (this.prjsChecked.length !== 0) {
        prjCodesArr = this.prjsChecked.map(item => {
          return item.prj_code;
        });
        prjCodesArr.map(curCode => {
          if (curCode.startsWith('[NEW')) {
            idx++
          }
        })
      }
      // 将新增项目数据加入fund_save入参
      const prj_code = `[NEW${idx}]`;
      prjCodesArr.push(prj_code);
      obj['prjCodes'] = prjCodesArr.join();
      obj[prj_code + 'name'] = newPrjObj.prj_name;
      obj[prj_code + 'chargeUid'] = newPrjObj.prj_chargeUid;
      obj[prj_code + 'chargeName'] = newPrjObj.prj_charge;
      obj[prj_code + 'dptCode'] = newPrjObj.dptCode;
      obj[prj_code + 'dptName'] = newPrjObj.dptName;
      obj[prj_code + 'rpYearTo'] = newPrjObj.rpYearTo;
      axios({
        method: 'post', url: '/ExpenseApply',
        data: {
          ajax: true, act: 'fund_save', ...obj, vApplyId: this.vApplyId,
        }
      })
        .then(response => {
          let resp = response.data;
          if (resp.success) {
            callback && callback()
          } else {
            Valert({ msg: resp.message });
          }
        })
        .catch(function (error) {
          Valert({ msg: error });
        });
    },
    // fund_next验证
    fundNextNew(isSkip, mdlNo) {
      let skip; //判断二次验证是否跳过
      if (isSkip) {
        skip = true;
      }
      axios({
        method: 'post', url: '/ExpenseApply',
        data: {
          ajax: true, act: 'fund_next', skip: skip, ignore: mdlNo
        }
      })
        .then(response => {
          let resp = response.data;
          if (resp.success) {
            // 通知兄弟组件, 新项目已添加
            this.$bus.$emit("newFundAdd")
            setTimeout(() => { this.isShowAddFund = false }, 500)
          } else {
            Valert({ msg: resp.message });
          }
        })
        .catch(function (error) {
          Valert({ msg: error });
        });
    }
  },
};
const CptExpenseApplyFund = {
  template: `
    <div>
      <div class="area_notice clearfix" v-if="isShowNotice">
        <app-area-title>简介</app-area-title>
        <span class="fr pointer btn_showNotice" :class="{'open': isNoticeOpen}" @click="isNoticeOpen = !isNoticeOpen" ref='fr'>{{ isNoticeOpen ? "收起" : "展开" }}</span>
        <div class="notice tst_all area_content border" :class="{'all': isNoticeOpen}" v-html="noticeHtml" ref='not'>
        </div>
        <el-divider></el-divider>
      </div>
      <div class="clearfix" v-loading="fundLoading">
<!--        <app-area-title></app-area-title>-->
        <slot name="label_status_fund"></slot>
        <slot name="tip"></slot>
        <!--搜索区-->
        <el-form :inline="true" :model="formInline" size="mini" class="area_prjs">
          <el-form-item label="经费项目:">
            <el-input v-model="formInline.vague" size="mini" class="input_search" placeholder="请输入经费代码或名称查询" @keydown.enter.stop.native.prevent="fundLoad('T')" style="width: 240px;">
              <i slot="suffix" class="el-input__icon el-icon-search pointer txt_primary" @click="fundLoad('T')"></i>
            </el-input>
          </el-form-item>
          <el-form-item >
            <el-checkbox class="size_medium" v-model="formInline.bal" true-label="T" false-label="F" @change="fundLoad('T')">包含余额为零</el-checkbox>
            <el-checkbox class="size_medium" v-model="formInline.susp" true-label="T" false-label="F" @change="fundLoad('T')">包含已封存项目</el-checkbox>
            <el-checkbox class="size_medium" v-model="formInline.close" true-label="T" false-label="F" @change="fundLoad('T')" v-if="unitCode ==='CUP'">包含已结题项目</el-checkbox>
          </el-form-item>
          <!--添加经费项目按钮, 仅在apply_type为60时显示-->
          <el-button v-if="apply_type === '60'" size="mini" type="primary" class="btn_add fr" @click="handleShowAddFund" plain round>添加经费项目</el-button>
        </el-form>
        <!--项目表格-->
        <el-table 
          :data="tableData"
          class="common table_prjs"
          stripe border
          style="width: 100%"
          :row-class-name="tableRowCur">
           <template slot="empty" >
            <i :class="table_empty_img"></i>
            <p class="table_empty_text">{{dataText}}</p>
          </template>
          <el-table-column prop="ind" width="60" align="center" label="序号" :resizable="false">
            <template slot-scope="scope">
              <i v-if="scope.row.isChoosed" class="el-icon-success theme-color"></i>
              <span v-else>{{scope.row.ind}}</span>
            </template>
          </el-table-column>
          <el-table-column prop="prj_code" label="经费代码" width="130" :show-overflow-tooltip="true" :resizable="false"></el-table-column>
          <el-table-column prop="prj_name" label="经费名称" :show-overflow-tooltip="true" :resizable="false"></el-table-column>
          <el-table-column prop="_prop.fzr" label="负责人" width="170" :show-overflow-tooltip="true" :resizable="false"></el-table-column>
          <el-table-column
                  v-if="unitCode!=='USTB'"
                  label="结题日期"
                  :show-overflow-tooltip="true"
                  :resizable="false"
                  width="100">
            <template slot-scope="scope">
              {{scope.row._prop && scope.row._prop.close_date? scope.row._prop.close_date : '-'}}
            </template>
          </el-table-column>
          <el-table-column
                  prop="balance_val"
                  :resizable="false"
                  :show-overflow-tooltip="true"
                  label="经费余额(元)"
                  align="right"
                  width="120">
            <template slot-scope="scope">
              <span v-if="scope.row._prop.grantAuth">{{scope.row.balance_val | formatNumber("", unitCode)}}</span>
              <span v-else>-</span>
            </template>
          </el-table-column>
          <el-table-column
                  label="状态"
                  :resizable="false"
                  align="center"
                  width="70">
            <template slot-scope="scope">
              {{scope.row.statusCN??'-'}}
            </template>
          </el-table-column>
          <el-table-column label="预算" align="center" width="70" :resizable="false">
            <template slot-scope="scope">
            <span v-if="scope.row._prop.grantAuth">
            <i v-if="scope.row.isBudget" class="icon_budget pointer" @click="handleShowBudget(scope.row)" title="查看项目预算"></i>
            <i v-else class="icon_budget disable pointer" title="该笔经费暂无项目预算"></i>
            </span>
            <span v-else><i></i></span>
            </template>
          </el-table-column>
          <el-table-column prop="address" label="选择" align="center" width="60" :resizable="false">
            <template slot-scope="scope">
              <i :class="scope.row.isChoosed ? 'el-icon-minus pointer' : 'el-icon-plus pointer'" @click="handleChoose(scope.row)"></i>
            </template>
          </el-table-column>
        </el-table>
        <!--分页-->
        <div class="tr">
          <el-pagination
            layout="prev, pager, next"
            :page-size="tablePage[0]"
            :total="tablePage[2]"
            :current-page.sync="currentPage"
            @current-change="handleCurrentChange"
            style="text-align: right; margin-top: 5px;">
          </el-pagination>
        </div>
      </div>
      <expense-apply-fund-bgtwin :bgtObj="budgetObj" :isShowBudget.sync="isShowBudget"></expense-apply-fund-bgtwin>
      <expense-apply-fund-addFundWin :isShowAddFund.sync="isShowAddFund"></expense-apply-fund-addFundWin>  
    </div>
  `,

  components: {
    'app-area-title': AppAreaTitle,
    'expense-apply-fund-bgtwin': CptExpenseApplyFundBgtwin,
    // 增加项目经费弹窗
    'expense-apply-fund-addFundWin': CptExpenseApplyFundAddFundwin
  },
  props: {
    // 开票内容关联的预算代码定义：仅 fundLoad 查询经费列表时携带该参数（与开票内容联动）
    prj_codedef: {
      type: String,
      default: ''
    },
    // true 时 created 不自动 fundInit/fundLoad，由父组件(4101)通过 fundReload 驱动，
    // 避免与父组件初始化并发请求同一 loading 目标导致遮罩无法关闭
    manualLoad: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      unitCode: '',  // 学校代码
      reqPrjsChecked: [],//测试请求的
      reqNotChecked: [],//测试请求的
      isShowNotice: false,
      isNoticeOpen: false,
      noticeHtml: '', //简介
      op_type: '', //业务单类型
      prjsChecked: [], //已选经费项目
      formInline: { vague: '', bal: 'F', susp: 'F', close: 'F' }, //项目搜索
      notChecked: [], //备选业务
      tableData: [], //经费项目
      tablePage: [10, 1, 0], //分页
      currentPage: 1, //当前页
      budgetObj: { prjInfo: { _prop: {} } }, //预算弹窗
      isShowBudget: false, //是否展示预算弹窗
      dataText: "",    // 空数据文字
      table_empty_img: "",  // 空数据样式
      isShowAddFund: false, // 是否显示添加经费项目按钮
      apply_type: '',// 业务类型code
      vApplyId: '',  // 业务单内存标志码,
      refreshed: false, // 初始设置为未刷新
      fundLoadingCount: 0, // 本地 loading 计数（替代全局 axios loading，避免并发请求遮罩泄漏）
      initSeq: 0,
      reloadSeq: 0,
      loadSeq: 0
    };
  },
  computed: {
    fundLoading() {
      return this.fundLoadingCount > 0;
    }
  },
  created() {
    loadSysInfo(comJo => {
      this.unitCode = comJo.unit_code;
      // manualLoad 时由父组件(4101)在 invDptInit 完成后通过 fundReload 驱动加载
      if (this.manualLoad) {
        return;
      }
      this.fundInit(obj => {
        if (obj.prjDtls.length > 0) { this.refreshFund(); }
        this.fundLoad();
      });
    });

    // 下一步
    this.$bus.$on("fundNext", () => {
      this.fundNext("", "", true, ()=>{
        this.sendControllerUvue();
      });
    });

    // 增加经费项目
    this.$bus.$on("newFundAdd", () => {
      this.fundInit(() => {
        this.refreshFund(() => this.fundLoad('F'))
      })
    })

  },
  destroyed() {
    this.$bus.$off("fundNext");
    this.$bus.$off("newFundAdd");
  },
  methods: {
    fundLoadingStart() {
      this.fundLoadingCount++;
    },
    fundLoadingEnd() {
      if (this.fundLoadingCount > 0) this.fundLoadingCount--;
    },
    // 获取iframe
    iframeload() {
      this.$nextTick(() => {
        setTimeout(() => {
          try {
            const cIframe = document.getElementById("noticeIframe");
            console.log(cIframe);
            setTimeout(() => {
              var iframeDocument = cIframe.contentDocument || cIframe.contentWindow.document;
              const txt_lh = iframeDocument.getElementById("txt_lh")
              const not = this.$refs.not;

              if (txt_lh) {
                const liElements = txt_lh.querySelectorAll("ol li");
                console.log(liElements);

                const fr = this.$refs.fr;
                console.log(fr);

                if (liElements.length <= 5 || liElements.length < 5) {
                  fr.style.display = 'none';
                  iframeDocument.body.style.overflow = 'hidden';
                }
              }

              // var custom1Value = iframeDocument.getElementById("text1").getAttribute("data-custom1");
              var custom2Value = iframeDocument.getElementById("text2").getAttribute("data-custom2");
              const value = iframeDocument.getElementById("text2").value;
              console.log(custom2Value, value);

              // if (custom1Value === "true") {
              //   fr.style.display = 'none';
              // } else {
              //   fr.style.display = 'block';
              // }

              if (custom2Value === "true") {
                console.log(custom2Value);
                not.style.height = `${value}px`
                not.style.minHeight = `${value}px`
                console.log(not.style.height);

              } else {
                not.style.height = '';
                not.style.minHeight = '140px';
              }
            }, 100);
          } catch (e) {
            console.log(e, 'e');
            throw new Error("自定义错误 Error");
          }
        }, 100);
      });
    },
    // 业务单内存初始化
    refreshInit() {
      axios({
        method: 'post', url: '/ExpenseApply',
        data: { ajax: true, act: 'fund_init' },
      }).then(response => {
        let resp = response.data;
        if (resp.success) {
          // 防止业务单窜内存码
          this.vApplyId = resp.objectMap.vApplyId || '';
        } else {
          Valert({ msg: resp.message });
        }
      }).catch(function (error) {
        Valert({ msg: error });
      });
    },
    // 已选包初始化
    fundInit: function (callback) {
      let newNo = 1;
      let seq = ++this.initSeq;
      this.prjsChecked = []; // 重置已选，避免重复调用（如开票内容联动重查）时叠加
      this.fundLoadingStart();
      axios({
        method: 'post', url: '/ExpenseApply',
        data: {
          ajax: true, act: 'fund_init'
        }
      }).then((response) => {
        this.fundLoadingEnd();
        if (seq !== this.initSeq) return; // 过期响应丢弃
        let resp = response.data;
        if (resp.success) {
          // 整理已选数据包
          for (let i = 0, prjLen = resp.objectMap.prjDtls.length; i < prjLen; i++) {
            let prjDtl = resp.objectMap.prjDtls[i];
            prjDtl.prj_code = prjDtl.prj_code == "[NEW]" ? "[NEW" + (newNo++) + "]" : prjDtl.prj_code; //新增的项目，需带上序号重新编码
            if (!prjDtl._prop) {
              prjDtl._prop = {};
            }
            if (!prjDtl.prjGrant0) {
              prjDtl.prjGrant0 = {};
            }
            // 如果是新项目, 很多字段没有, 需要调整读字段逻辑
            if (prjDtl.prj_code.startsWith('[NEW')) {
              prjDtl.statusCN = '';
              prjDtl._prop.close_date = '';
              prjDtl.prjGrant0.subitem_mode = 'F';
            } else {
              prjDtl.statusCN = prjDtl.prjGrant0.statusCN;
              prjDtl._prop.close_date = prjDtl.prjGrant0._prop?.close_date;
              prjDtl._prop.grantAuth = prjDtl.prjGrant0._prop?.grantAuth;
            }
            this.prjsChecked.push(prjDtl);
          }
          // 防止业务单窜内存码
          this.vApplyId = resp.objectMap.vApplyId || '';
          this.$bus.$emit('carReload')
          callback && callback(resp.objectMap);
        } else {
          Valert({ msg: resp.message });
        }
      }).catch((error) => {
        this.fundLoadingEnd();
        if (seq !== this.initSeq) return;
        Valert({ msg: error });
      });
    },
    // 加载经费项目（仅此处携带 prj_codedef，与开票内容联动过滤）
    fundLoad: function (flag, done) {
      // 不直接改写 formInline
      let params = Object.assign({}, this.formInline, {
        ajax: true, act: 'fund_load', repeat: 'T',
        prj_codedef: this.prj_codedef || ''
      });
      let seq = ++this.loadSeq;
      this.fundLoadingStart();
      axios({
        method: 'post', url: '/ExpenseApply',
        data: params
      }).then((response) => {
        this.fundLoadingEnd();
        if (seq !== this.loadSeq) return; // 过期响应丢弃
        let resp = response.data;
        if (resp.success) {
          if (flag == 'T') {
            this.currentPage = 1; //当前页
            this.fundDataDiff(resp);
            done && done();
          } else {
            // 页码更改
            if (this.notChecked.length == 0 && this.currentPage != 1) {
              this.currentPage = this.currentPage - 1;
            }
            this.loadPage(done);
          }
        } else {
          Valert({ msg: resp.message });
          done && done();
        }
      }).catch((error) => {
        this.fundLoadingEnd();
        if (seq !== this.loadSeq) return;
        Valert({ msg: error });
        done && done();
      });
    },
    // 分页（模板 @current-change 事件入口）
    handleCurrentChange: function () {
      this.loadPage();
    },
    loadPage: function (done) {
      let seq = ++this.loadSeq;
      this.fundLoadingStart();
      axios({
        method: 'post', url: '/ExpenseApply',
        data: {
          ajax: true, act: 'fund_pagging', page: this.currentPage
        }
      }).then((response) => {
        this.fundLoadingEnd();
        if (seq !== this.loadSeq) return; // 过期响应丢弃
        let resp = response.data;
        if (resp.success) {
          this.fundDataDiff(resp);
          done && done();
        } else {
          Valert({ msg: resp.message });
          done && done();
        }
      }).catch((error) => {
        this.fundLoadingEnd();
        if (seq !== this.loadSeq) return;
        Valert({ msg: error });
        done && done();
      });
    },
    // 处理已选/备选数据
    fundDataDiff: function (resp) {
      this.notChecked = []; //备选项目
      const checkdObj = toMap(this.prjsChecked, 'prj_code'); // 已选项目整理成对象，key为prj_code
      // 每行操作判断
      var page = this.tablePage[0];
      var curpage = this.currentPage;

      var i = (curpage - 1) * page + 1;
      resp.list.map(item => {
        if (!checkdObj[item.prj_code]) {
          item.ind = i++;
          this.notChecked.push(item);
        }
        // 预算按钮
        if (!item.subitem_mode || item.subitem_mode !== "N" || !item.balance_val) {
          item.isBudget = false;
        } else {
          item.isBudget = true;
        }
        // 是否可添加
        item.isChoosed = false;
        for (let j = 0, prjLen = this.prjsChecked.length; j < prjLen; j++) {
          if (item.prj_code == this.prjsChecked[j].prj_code) {
            item.isChoosed = true;
            break;
          }
        }
      });
      this.concatTableDate();
      this.tablePage = resp.pagging;
    },
    // 选择项目
    handleChoose: function (obj) {
      //确认
      if (obj.grant06 && obj.grant06 !== '*' && this.unitCode === 'CUP') {
        Valert({ msg: obj.grant06, title: '温馨提示：', callback: () => { this.checkedPrj(obj) } });
      } else
        this.checkedPrj(obj)
    },
    checkedPrj(obj) {
      let reqObj = deepclone(obj);
      this.reqPrjsChecked = deepclone(this.prjsChecked);
      this.reqNotChecked = deepclone(this.notChecked);
      let idx = 0;
      this.reqNotChecked.forEach((item, index) => {
        if (item.prj_code === reqObj.prj_code) {
          idx = index;
          return;
        }
      });
      if (reqObj.isChoosed) { //删除
        for (let i = 0; i < this.reqPrjsChecked.length; i++) {
          if (this.reqPrjsChecked[i].prj_code === reqObj.prj_code) {
            this.reqNotChecked.push(reqObj);
            this.reqPrjsChecked.splice(i, 1);
          }
        }
      } else {             //添加
        let prjProp = reqObj._prop || {};
        let prjMap = {
          prj_code: reqObj.prj_code, prj_name: reqObj.prj_name, prj_charge: (prjProp.fzr || "-"),
          statusCN: reqObj.statusCN,
          close_date: prjProp.close_date,
          grantAuth: prjProp.grantAuth,
          prjGrant0: { subitem_mode: reqObj.subitem_mode, balance_val: reqObj.balance_val }
        };
        this.reqNotChecked.splice(idx, 1);
        this.reqPrjsChecked.push(prjMap);
      }
      reqObj.isChoosed = !reqObj.isChoosed;
      if (this.reqPrjsChecked.length > 0) {
        this.notChecked = deepclone(this.reqNotChecked);
        this.prjsChecked = deepclone(this.reqPrjsChecked);
        this.concatTableDate();
        this.fundSave(() => {
          this.fundNext("", "", false);
          this.refreshFund();
          this.fundLoad('F');
          this.refreshInit();
        }); // 验证经费卡
      } else {
        this.notChecked = deepclone(this.reqNotChecked);
        this.prjsChecked = deepclone(this.reqPrjsChecked);
        this.concatTableDate();
        this.fundSave(() => {
          this.refreshFund(() => {
            this.fundLoad('F');
            this.refreshInit();
          }); //更新业务界面
        });
      }
    },
    // 整合表格数据
    concatTableDate: function () {
      let prjsTableDate = [];
      this.prjsChecked.forEach(item => {
        let isBudget = true;
        // 预算按钮
        if (!item.prjGrant0.subitem_mode || item.prjGrant0.subitem_mode != "N" || !item.prjGrant0.balance_val) {
          isBudget = false;
        }
        prjsTableDate.push({
          prj_code: item.prj_code, prj_name: item.prj_name, subitem_mode: item.prjGrant0.subitem_mode, balance_val: item.prjGrant0.balance_val, statusCN: item.statusCN,
          _prop: {
            grantAuth: (item._prop ? item._prop.grantAuth : item.grantAuth),
            fzr: item.prj_charge,
            status: item.status,
            close_date: (item._prop ? item._prop.close_date : item.close_date)
          }, isChoosed: true, isBudget: isBudget
        })
      });
      this.tableData = prjsTableDate.concat(this.notChecked.map(item => {
        item.isChoosed = false;
        return item;
      }));
      if (this.tableData.length == 0) {
        this.dataText = "暂无数据";
        this.table_empty_img = 'table_empty_img';
      }
    },
    // 查看预算明细弹窗
    handleShowBudget: function (obj) {
      this.fundLoadingStart();
      axios({
        method: 'post', url: '/ExpenseApply',
        data: {
          ajax: true, act: "fund_budget", prj_code: obj.prj_code
        }
      }).then((response) => {
        this.fundLoadingEnd();
        let resp = response.data;
        if (resp.success) {
          let objMap = resp.objectMap || {};
          this.budgetObj = Object.assign(objMap, { prjInfo: obj });
          this.isShowBudget = true;
        } else {
          Valert({ msg: resp.message });
        }
      }).catch((error) => {
        this.fundLoadingEnd();
        Valert({ msg: error });
      });
    },
    // 保存经费卡
    fundSave: function (callback) {
      const curCodes = this.reqPrjsChecked.map(item => {
        return item.prj_code;
      });
      this.fundLoadingStart();
      axios({
        method: 'post', url: '/ExpenseApply',
        data: {
          ajax: true, act: "fund_save", prjCodes: curCodes.join(","), vApplyId: this.vApplyId,
        }
      }).then((response) => {
        this.fundLoadingEnd();
        let resp = response.data;
        if (resp.success) {
          this.notChecked = deepclone(this.reqNotChecked);
          this.prjsChecked = deepclone(this.reqPrjsChecked);
          // 验证成功
          callback && callback();
        } else {
          Valert({ msg: resp.message });
        }
      }).catch((error) => {
        this.fundLoadingEnd();
        Valert({ msg: error });
      });
    },
    // 清空已选经费项目（fund_save 传 prjCodes=''），供4101取消开票内容时调用
    fundClearChecked: function (callback, errback) {
      this.fundLoadingStart();
      axios({
        method: 'post', url: '/ExpenseApply',
        data: {
          ajax: true, act: "fund_save", prjCodes: '', vApplyId: this.vApplyId,
        }
      }).then((response) => {
        this.fundLoadingEnd();
        let resp = response.data;
        if (resp.success) {
          this.reqPrjsChecked = [];
          this.reqNotChecked = [];
          this.prjsChecked = [];
          this.notChecked = [];
          this.concatTableDate();
          this.refreshFund();
          this.refreshInit();
          callback && callback();
        } else {
          Valert({ msg: resp.message });
          errback && errback();
        }
      }).catch((error) => {
        this.fundLoadingEnd();
        Valert({ msg: error });
        errback && errback();
      });
    },
    // 重查经费项目：从 fundInit 重新加载已选，再刷新列表（供4101开票内容联动时调用）
    fundReload: function (callback) {
      let seq = ++this.reloadSeq;
      this.loadSeq++; // 作废此前仍在途的 fund_load / fund_pagging 响应
      this.fundInit(() => {
        if (seq !== this.reloadSeq) return;
        this.refreshFund(() => {
          if (seq !== this.reloadSeq) return;
          // 回到第一页；fund_load（带 prj_codedef）成功后会接着调 fund_pagging，与初始加载一致
          this.currentPage = 1;
          this.fundLoad('', () => {
            if (seq !== this.reloadSeq) return;
            callback && callback();
          });
        })
      })
    },
    // 验证经费卡
    fundNext: function (isSkip, mdlNo, isNext, callback) {
      let _this = this;
      let skip; //判断二次验证是否跳过
      if (isSkip) {
        skip = true;
      }
      axios({
        method: 'post', url: '/ExpenseApply',
        data: {
          ajax: true, act: "fund_next", skip: skip, ignore: mdlNo
        },
        // loading:{ target:".table_prjs" }
      }).then(response => {
        let resp = response.data;
        if (resp.success) {
          const objMap = resp.objectMap || {};
          const czfiList = objMap.czfiList || [];
          if (isNext) {
            callback && callback();
          }
        } else {
          this.$bus.$emit("submitError");
          Valert({ msg: resp.message });
        }
      }).catch((error) => {
        this.$bus.$emit("submitError");
        Valert({ msg: error });
      });
    },
    // 传输兄弟组件-更新经费卡
    refreshFund: function (callback) {
      this.$bus.$emit('refreshFund', this.prjsChecked);
      callback && callback();
    },
    // 显示添加经费项目弹窗
    handleShowAddFund() {
      this.isShowAddFund = true;
      // 通知并传已选项目信息至兄弟组件
      this.$bus.$emit("addFundAction", this.prjsChecked, this.vApplyId)
    },
    // 控制模型跳转
    sendControllerUvue(){
      axios({
        method: 'post', url: '/ExpenseApply',
        data: { ajax: true, act: 'send_controllerUvue', func: '1'},
      }).then(response => {
        let resp = response.data;
        if (resp.success) {
          window.location.href = resp.objectMap.srUrl;
        } else {
          Valert({ msg: resp.message });
        }
      }).catch(function (error) {
        Valert({ msg: error });
      });
    },
  },
  watch: {
    prjsChecked: function () {
      this.concatTableDate();
    }
  },
  filters: {
    statusInfo: function (val) {
      return val === "1" ? "正常" : "异常";
    },
    formatNumber(value, valueSymbol, unitCode) {
      if (unitCode === 'CUP') {
        if (value === "" || typeof value === "undefined") {
          return valueSymbol + "0.00";
        }
      } else {
        if (value === "" || typeof value === "undefined") {
          // 石油无金额显示为0.00, 北科大显示为 -
          return valueSymbol + "-";
        }
      }
      let balance = Intl.NumberFormat().format(value);
      if (!/\./.test(balance)) {
        balance += '.00'
      }
      if (balance.split(".")[1].length === 1) {
        balance += '0'
      }
      return valueSymbol + balance;
    },
  }
};
// elementui 表格：高亮选中行
function tableRowCur({ row, rowIndex }) {
  if (row.isChoosed) {
    return 'cur_row';
  }
}
