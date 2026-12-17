
// 报账-金额输入框
const InputMoney = {
  template: `
<el-input ref="input" :value="display" @change="handleChange" @input="handleInput" @blur="handleBlur" @focus="handleFocus"
  :type="type" :clearable="clearable" :size="size" :placeholder="placeholder">
  <template v-if="$slots.prefix" slot="prefix"><slot name="prefix"/></template>
  <template v-if="$slots.suffix" slot="suffix"><slot name="suffix"/></template>
  <template v-if="$slots.prepend" slot="prepend"><slot name="prepend"/></template>
  <template v-if="$slots.append" slot="append"><slot name="append"/></template>
</el-input>
  `,
  name: "InputMoney",
  data() {
    return {
      reality: '',
      display: '',
      focused: false,
    }
  },
  props: {
    value: String,
    size: String,
    type: {
      type: String,
      default: 'text'
    },
    clearable: {
      type: Boolean,
      default: false
    },
    placeholder: String,
  },
  created(){
    this.getValue(this.value)
  },
  methods: {
    focus() {
      this.$refs.input.focus()
    },
    handleChange(value){
      this.$emit('change', value)
    },
    handleInput(value){
      this.display = this.filterNumber(value)
      this.$emit('input', this.reality)
    },
    handleFocus(event){
      this.focused = true
      if(Number(this.reality) === 0)
        this.reality = ''
      this.display = this.reality
      this.$emit('focus', event)
    },
    handleBlur(event) {
      this.focused = false
      this.updateDisplay()
      this.$emit('blur', event)
    },
    filterNumber(value){
      let result = ''
      for (const char of value) {
        if('0123456789'.indexOf(char) !== -1 || (char === '.' && result.indexOf('.') === -1))
          result += char
      }
      this.reality = result
      return result
    },
    updateDisplay(){
      if(this.reality === '' && this.placeholder){
        this.display = ''
        return
      }
      let value = this.toFixed(this.reality)  //保留两位小数
      value = Number(value)

      this.reality = value.toString()     //除去末尾多余的零和小数点

      value = value.toLocaleString()    //三位加一个逗号
      value = this.toFixed(value)       //补上缺少的零
      this.display = value
    },
    toFixed(value){
      let index = value.indexOf('.')
      if(index === -1){
        value += '.00'
      }else if(value.length - index === 2)
        value += '0'
      else if(value.length > 3 + index)
        value = value.substring(0, index + 3)
      return value
    },
    getValue(val){
      val = Number(val)
      if(isNaN(Number(val)))
        val = ''
      this.filterNumber(val.toString())
      if(this.focused === false){
        this.updateDisplay()
      }
    }
  },
  watch:{
    value(val){
      this.getValue(val)
    }
  }
}
// 报账-出差人员
const ExpenseApplyTravelStaff = {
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
           <el-pagination 
                       class="fr"
                       layout="prev, pager, next"
                       :page-size="tablePage[0]"
                       :total="tablePage[2]"
                       :current-page.sync="currentPage"
                       @current-change="handleCurrentChange()">
        </el-pagination>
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
      //用于分页
      tablePage: [10,1,0], //分页
      currentPage: 1 , //当前页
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
          console.log(resp)
          this.staffLibs = resp.list || []
          this.isShowWindow && this.selectStaff()

          if(this.staffLibs.length === 0){
            this.dataText="暂无数据";
            this.table_empty_img = 'table_empty_img'
          }
          this.tablePage = resp.pagging;
          this.currentPage = 1;
          callback && callback()
        }else{
          Valert({msg: resp.message})
        }
      }).catch(function (error) {
        Valert({msg: error})
      })
    },
    //分页
    handleCurrentChange(){
      let currentPage = this.currentPage;
      axios({
        method: 'post', url: '/ExpenseApplyUTravel',
        data: {
          ajax: true, act: 'pagging', page: currentPage
        }
      }).then( response => {
        let resp = response.data;
        if(resp.success){
          this.staffLibs = resp.list || {};
          this.tablePage = resp.pagging
        }else{ alert(resp.message); }
      }).catch(function (error) {
        alert(error);
      });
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
const ExpenseApplyTravelStaffNew = {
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
           <el-pagination 
                       class="fr"
                       layout="prev, pager, next"
                       :page-size="tablePage[0]"
                       :total="tablePage[2]"
                       :current-page.sync="currentPage"
                       @current-change="handleCurrentChange()">
        </el-pagination>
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
      //用于分页
      tablePage: [10,1,0], //分页
      currentPage: 1 , //当前页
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
          console.log(resp)
          this.staffLibs = resp.list || []
          this.isShowWindow && this.selectStaff()

          if(this.staffLibs.length === 0){
            this.dataText="暂无数据";
            this.table_empty_img = 'table_empty_img'
          }
          this.tablePage = resp.pagging;
          this.currentPage = 1;
          callback && callback()
        }else{
          Valert({msg: resp.message})
        }
      }).catch(function (error) {
        Valert({msg: error})
      })
    },
    //分页
    handleCurrentChange(){
      let currentPage = this.currentPage;
      axios({
        method: 'post', url: '/ExpenseApplyUTravel',
        data: {
          ajax: true, act: 'pagging', page: currentPage
        }
      }).then( response => {
        let resp = response.data;
        if(resp.success){
          this.staffLibs = resp.list || {};
          this.tablePage = resp.pagging
        }else{ alert(resp.message); }
      }).catch(function (error) {
        alert(error);
      });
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
      this.$emit("add-staff", addTravelStaff)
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
// 报账-标准表
const ExpenseApplyTravelStandard21 = {
  template:`
    <el-dialog
      title="中央和国家机关差旅住宿费、伙食补助及市内交通补助标准表（单位：元/人*天）"
      width="1200px"
      :visible.sync="isShowStandard"
      :close-on-click-modal ="false"
      class="w_center">
      <div class="search_form mb20">
        <el-input style="width:500px" class="common" placeholder="请输入省份或城市（可模糊查询）" v-model="input" size="medium" @input="citySearch()" clearable>
          <el-button slot="append" @click="citySearch('click')">搜索</el-button>
        </el-input>
      </div>
      <el-table ref="table" :data="data" height="400" class="common" :row-class-name="tableRowCur" stripe border>
        <template slot="empty">
          <i class="table_empty_img"></i>
          <p class="table_empty_text">暂无数据</p>
        </template>
        <el-table-column label="序号" align="center" :resizable="false" width="70">
          <template v-slot="scope">
            <span>{{scope.$index + 1}}</span>
          </template>
        </el-table-column>
        <el-table-column property="prov" :show-overflow-tooltip="true" label="省份" align="center" :resizable="false"></el-table-column>
        <el-table-column property="city" :show-overflow-tooltip="true" label="城市(区县)" align="center" :resizable="false"></el-table-column>
        <el-table-column label="住宿费标准" align="center" :resizable="false">
          <el-table-column property="hotel_std1" label="部级" align="center" :resizable="false"></el-table-column>
          <el-table-column property="hotel_std2" label="司局级" align="center" :resizable="false"></el-table-column>
          <el-table-column property="hotel_std3" label="其他人员" align="center" :resizable="false"></el-table-column>
        </el-table-column>
        <el-table-column label="住宿费标准(旺季期间)" align="center" :resizable="false">
          <el-table-column property="hotel_hotdays" :show-overflow-tooltip="true" label="旺季期间" align="center" :resizable="false"></el-table-column>
          <el-table-column property="hotel_hot1" label="部级" align="center" :resizable="false"></el-table-column>
          <el-table-column property="hotel_hot2" label="司局级" align="center" :resizable="false"></el-table-column>
          <el-table-column property="hotel_hot3" label="其他人员" align="center" :resizable="false"></el-table-column>
        </el-table-column>
        <el-table-column property="meals_std" label="伙食费补助及标准" align="center" :resizable="false"></el-table-column>
        <el-table-column property="transport_std" label="市内交通费补助标准" align="center" :resizable="false"></el-table-column>
      </el-table>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click="isShowStandard = false" size="medium" plain round>确定</el-button>
      </span>
    </el-dialog>
  `,
  data() {
    return {
      data: [],         //表格数据
      input: '',        //输入查询条件
      provCityOpt: [],  //省市选择级联选择
      provCityMap: {},  //省市标准 Map
      isShowStandard: false,//是否显示标准表
    }
  },
  methods: {
    //设定每一行的css
    tableRowCur({row}){
      if((this.input !== '') && (row.city.includes(this.input) || row.prov.includes(this.input))){
        return 'cur_row'
      }else return ''
    },
    citySearch(type){
      if(this.input === '')
        return
      let index = -1
      for (const argument of this.data) {
        if(argument.city.includes(this.input) || argument.prov.includes(this.input)){
          index = argument.index
          break
        }
      }
      if(index === -1){
        if(type === 'click')
          Vwarning({msg: '未搜索到相似城市', type: 'warning', duration: 3000})
      }else {
        const wrapper = this.$refs.table.bodyWrapper
        this.$nextTick(() => {
          wrapper.scrollTo(0, wrapper.scrollHeight * index / this.data.length)
        })
      }
    },
    standardization(provCityOpt,provCityMap){
      let index = 0
      this.provCityOpt = provCityOpt
      this.provCityMap = provCityMap
      for (const element of this.provCityOpt) {
        for (const children of element.children) {
          children.index = index++
          this.data.push(children)
        }
      }
    },
  },
};
// 报账-编辑差旅明细
const ExpenseApplyTravelEditDtl = {
  template:`
<div v-if="parent !== null">
  <el-table :data="travelDtls" :show-header="false" style="width: 100%">
    <el-table-column label="开始日期" :resizable="false" width="160">
      <template slot-scope="scope">
        <el-date-picker v-model="scope.row.dateArray[0]" @input="dataChange(scope.$index, scope.row)" class="national-el-date-editor--date"
          value-format="yyyy-MM-dd" size="small" :key="scope.row.date_departure" placeholder="开始日期">
        </el-date-picker>
      </template>
    </el-table-column>
    <el-table-column label="结束日期" :resizable="false" width="160">
      <template slot-scope="scope">
        <el-date-picker v-model="scope.row.dateArray[1]" @input="dataChange(scope.$index, scope.row)" class="national-el-date-editor--date"
          value-format="yyyy-MM-dd" size="small" :key="scope.row.date_return" placeholder="结束日期">
        </el-date-picker>
      </template>
    </el-table-column>
    <el-table-column label="出发省市" :resizable="false" size="120">
      <template slot-scope="scope">
        <el-cascader v-model="scope.row.departureArr" @change="provDepartureChange(scope.$index, scope.row)"
          :options="provCityOpt" placeholder="出发省市" size="small" filterable>
        </el-cascader>
      </template>
    </el-table-column>
    <el-table-column label="到达省市" :resizable="false" size="120">
      <template slot-scope="scope">
       <el-cascader v-model="scope.row.destinationArr" @change="provDestinationChange(scope.$index, scope.row, true)"
          :options="provCityOpt" placeholder="到达省市" size="small" filterable>
        </el-cascader>
      </template>
    </el-table-column>
    <el-table-column label="交通工具/仓位或席别" :resizable="false" size="140">
      <template slot-scope="scope">
        <el-cascader v-model="scope.row.transportArr" @change="transportChange(scope.$index, scope.row)" :options="transport"
            placeholder="交通工具/仓位或席别" size="small" filterable>
        </el-cascader>
      </template>
    </el-table-column>
    <el-table-column label="金额" :resizable="false" align="right" width="150">
      <template slot-scope="scope">
        <input-money v-model="scope.row.transport_amt" size="small" class="tr"><template slot="suffix">元</template></input-money>
      </template>
    </el-table-column>
    <el-table-column label="操作" width="60" align="center">
      <template slot-scope="scope">
        <el-button type="text" v-if="scope.$index === 0" @click="addTravelRow(scope.$index, scope.row)" class="btn_noboder circle_plus" >
          <i class="el-icon-circle-plus-outline"></i>
        </el-button>
        <el-button type="text" v-if="scope.$index !== 0" @click="romTravelRow(scope.$index, scope.row)" class="btn_noboder circle_remove">
          <i class="el-icon-remove-outline"></i>
        </el-button>
      </template>
    </el-table-column>
  </el-table>
  <el-table :data="travelSliceDtls" ref="edit" size="mini" class="common" stripe border style="width: 100%">
    <el-table-column label="序号" type="index" :resizable="false" align="center" width="50"></el-table-column>
    <el-table-column label="行程目的地" prop="destination" :show-overflow-tooltip="true" align="center" :resizable="false"></el-table-column>
    <el-table-column label="行程天数" prop="days" prop="days_travel" :resizable="false" align="center" width="80">
      <template slot-scope="scope">
        <el-input v-model="scope.row.days_travel" @change="scope.row.days_travel_flag = true;daysChange(scope.$index, scope.row)" @input="el_input_day_input(scope.row, 'days_travel')" size="mini" class="tr"></el-input>
      </template>
    </el-table-column>
    <el-table-column label="住宿天数" prop="days_stay" align="center" :resizable="false" width="80">
      <template slot-scope="scope">
        <el-input v-model="scope.row.days_stay" @change="daysChange(scope.$index, scope.row)" @input="el_input_day_input(scope.row, 'days_stay')" size="mini" class="tr"></el-input>
      </template>
    </el-table-column>
    <el-table-column label="旺季天数" align="center" :resizable="false" width="80">
      <template slot-scope="scope">
        <el-input v-model="scope.row.hot_days" @change="daysChange(scope.$index, scope.row)" @input="el_input_day_input(scope.row, 'hot_days')" size="mini" class="tr"></el-input>
      </template>
    </el-table-column>
    <el-table-column label="旺季期间" prop="hotel_hotdays" align="center" :resizable="false" width="100"></el-table-column>
    <el-table-column label="住宿费用" align="center">
      <el-table-column label="标准" prop="hotel_std" align="center" width="90" :resizable="false">
        <template slot-scope="scope">{{scope.row.hotel_std | currencySymbol}}</template>
      </el-table-column>
      <el-table-column label="实报" :resizable="false" align="center" width="110">
        <template slot-scope="scope">
          <input-money v-model="scope.row.hotel_amt" @change="stdAmtChange(scope.$index, scope.row, 1)" size="mini" class="tr"/>
        </template>
      </el-table-column>
    </el-table-column>
    <el-table-column label="交通补助(市内)" align="center">
      <el-table-column prop="traffic_std" label="标准" align="center" width="90" :resizable="false">
        <template slot-scope="scope">{{scope.row.traffic_std | currencySymbol}}</template>
      </el-table-column>
      <el-table-column label="实报" :resizable="false" align="center" width="110">
        <template slot-scope="scope">
          <input-money v-model="scope.row.traffic_amt" @change="stdAmtChange(scope.$index, scope.row, 2)" size="mini" class="tr"/>
        </template>
      </el-table-column>
    </el-table-column>
    <el-table-column label="伙食补助" align="center">
      <el-table-column prop="meals_std" label="标准" align="center" width="90" :resizable="false">
        <template slot-scope="scope">{{scope.row.meals_std | currencySymbol}}</template>
      </el-table-column>
      <el-table-column prop="meals_amt" label="实报" :resizable="false" align="center" width="110">
        <template slot-scope="scope">
          <input-money v-model="scope.row.meals_amt" @change="stdAmtChange(scope.$index, scope.row, 3)" size="mini" class="tr"/>
        </template>
      </el-table-column>
    </el-table-column>
  </el-table>
</div>
  `,
  props:{
    travel: Object
  },
  components:{
    'input-money': InputMoney,
  },
  data() {
    return {
      parent: null,           //父组件对象
      travelDtls: [],       //差旅明细 上表
      travelSliceDtls: [],  //差旅明细 下表
      isInitialized: false, //是否初始化完毕
      isExistReturn: true,  //是否存在返程差旅
      sliceTableMap: {},      //映射map
      provCityOpt: [],
      provCityMap: {},
      //交通工具
      transport: [
        {
          value: '铁路客运',
          label: '铁路客运',
          children: [
            {value: '全列软席商务座', label: '全列软席商务座',},
            {value: '全列软席一等座', label: '全列软席一等座',},
            {value: '全列软席二等座', label: '全列软席二等座',},
            {value: '动车商务座', label: '动车商务座',},
            {value: '动车一等座', label: '动车一等座',},
            {value: '动车二等座', label: '动车二等座',},
            {value: '软座', label: '软座',},
            {value: '软卧', label: '软卧',},
            {value: '硬座', label: '硬座',},
            {value: '硬卧', label: '硬卧',},
          ]
        }, {
          value: '飞机',
          label: '飞机',
          children: [
            {value: '头等舱或公务舱', label: '头等舱或公务舱',},
            {value: '经济舱', label: '经济舱',},
          ]
        }, {
          value: '轮船',
          label: '轮船',
          children: [
            {value: '一等舱', label: '一等舱',},
            {value: '二等舱', label: '二等舱',},
            {value: '三等舱', label: '三等舱',},
          ]
        }, {
          value: '客车',
          label: '客车',
          children: [
            {value: '凭据报销', label: '凭据报销',},
            {value: '凭票报销', label: '凭票报销',},
          ]
        }, {
          value: '其他工具',
          label: '其他工具',
          children: [
            {value: '其他', label: '其他',},
          ]
        }
      ],
    }
  },
  created(){
    //获得父组件对象，父组件获得子组件对象
    this.$bus.$on("setTravelParent" + this.travel.uni_no, parent => {
      this.parent = parent
      this.isInitialized = false
      parent.travelTableEditDtl = this
      this.provCityMap = parent.provCityMap
      this.provCityOpt = parent.provCityOpt
      this.initEditTravelDtl(() => {
        this.sliceTravelDtls()
      })
    })
    if(this.travelDtls.length < 1)
      this.travelDtls.push(this.getEditItem())
  },
  destroyed(){
    this.$bus.$off("setTravelParent" + this.travel.uni_no)
  },
  methods: {
    //保存差旅明细 前置校验
    saveTravelDtls({row, callback}){
      if(!this.isInitialized){
        Valert({msg: '操作过快，请稍后再试'})
        return
      }
      if(!this.travel.title){
        Valert({msg: '请完善行程信息：人员职级不能为空'})
        return
      }
      for (let i = 0; i < this.travelDtls.length; i++) {
        let item = this.travelDtls[i]
        if(!item.dateArray[0]){
          Valert({msg: '请完善第【' + (i + 1) +'】行行程信息：开始日期不能为空'})
          return
        }
        if(!item.dateArray[1]){
          Valert({msg: '请完善第【' + (i + 1) +'】行行程信息：结束日期不能为空'})
          return
        }
        if(!(item.departureArr[0] && item.departureArr[1])){
          Valert({msg: '请完善第【' + (i + 1) +'】行行程信息：出发地不能为空'})
          return
        }
        if(!(item.destinationArr[0] && item.destinationArr[1])){
          Valert({msg: '请完善第【' + (i + 1) +'】行行程信息：目的地不能为空'})
          return
        }
        if(!(item.trans_type && item.trans_level)){
          Valert({msg: '请完善第【' + (i + 1) +'】行行程信息：交通工具不能为空'})
          return
        }
      }
      for (let i = 0; i < this.travelSliceDtls.length; i++) {
        let travel = this.travelSliceDtls[i]
        if(travel.days_stay === '' || travel.days_stay === undefined){
          Valert({msg: '请完善第【' + (i + 1) +'】行行程信息：住宿天数不能为空'})
          return
        }
      }
      let dtlArray = this.travelDtls
      for (const travel of this.travelSliceDtls) {
        let index = travel.array[0]
        dtlArray[index] = Object.assign(dtlArray[index], travel)
      }
      let actualDays = this.parent.sumDaysTravel(this.travelSliceDtls)
      let standardDays = this.getDayNum(this.travelDtls[0].date_departure, this.travelDtls[dtlArray.length - 1].date_return) + 1
      if(standardDays !== actualDays){
        let diff = (standardDays > actualDays ? '少' : '多') + ' '  + Math.abs(standardDays - actualDays)
        Valert({msg: '行程天数 比 总天数 ' + diff + ' 天，请核对确认相等后再提交'})
        return
      }
      let saveStaffData = []
      let staff = {}
      staff.ord = row.ord
      staff.dtl = dtlArray
      staff.name = row.name
      staff.uni_no = row.uni_no
      staff.title = this.travel.title
      staff.ditto_flag = row.ditto_flag
      saveStaffData.push(staff)
      //得到出差总天数
      staff.allDay = standardDays

      axios({
        method: 'post', url: '/ExpenseApplyUTravel',
        data: {
          ajax: true,
          act: 'tra_editSave',
          isEdit: true,
          formDatas: JSON.stringify(saveStaffData)
        },
      }).then(response => {
        let resp = response.data
        if(resp.success){
          callback && callback(() => this.parent = null)
        }else{
          Valert({msg: resp.message})
        }
      }).catch(error => {
        Valert({msg: error})
      })
    },
    //编辑差旅明细的初始化
    initEditTravelDtl(callback){
      let travelArray = []
      axios({
        method: 'post', url: '/ExpenseApplyUTravel',
        data: {
          ajax: true, act: 'tra_editInit', uniNo: this.travel.uni_no
        },
      }).then(response => {
        let resp = response.data
        if(resp.success){
          travelArray = resp.objectMap.travelDtls || []
          if(travelArray.length > 0) {
            for (let i = 0; i < travelArray.length; i++) {
              travelArray[i].transportArr = [travelArray[i].trans_type,travelArray[i].trans_level]
              travelArray[i].dateArray = [travelArray[i].date_departure,travelArray[i].date_return]
              travelArray[i].departureArr = [travelArray[i].prov_departure,travelArray[i].city_departure]
              travelArray[i].destinationArr = [travelArray[i].prov_destination,travelArray[i].city_destination]
            }
          }
        }else Valert({msg: resp.message})
      }).catch(error => {
        Valert({msg: error})
      }).finally(() => {
        if(travelArray.length < 1){ //自动填充数据，并且防止再请求完成前出现空状态
          travelArray.push(this.getEditItem())
          travelArray.push(this.getEditItem())
        }else {
          let index = travelArray.length - 1
          this.isExistReturn = travelArray.length > 1 && travelArray[0].prov_departure === travelArray[index].prov_destination &&
              travelArray[0].city_departure === travelArray[index].city_destination
        }
        this.travelDtls = travelArray
        callback && callback()
        this.isInitialized = true
      })
    },
    //计算相同目的地的差旅总天数
    sumSameDaysTravel(index, row) {
      let days = 0
      for (let element of row.array) {
        if(this.travelDtls[element].days_travel_std)
          days += this.travelDtls[element].days_travel_std
      }
      row.days_travel_std_sum = days
      if((!this.isInitialized) && row.days_travel && Number(row.days_travel) !== days){ //初始化 days_travel_flag
        row.days_travel_flag = true
      }
      if(days !== row.days_travel && row.days_travel_flag === undefined){
        row.days_travel = days
        if(days === 0 && !row.days_stay)
          row.days_stay = 0
        this.daysChange(index, row)
      }else if(!this.isInitialized){
        this.countStd(index, row)
      }
    },
    //天数变动 校验 和 重新计算标准
    daysChange(index, row){
      if (Number(row.days_travel) < Number(row.days_stay)) {
        row.days_stay = row.days_travel
        Valert({msg: '请正确填报第【' + (index + 1) + '】行行程信息：住宿天数应不大于行程天数'})
      }
      if (Number(row.days_stay) < Number(row.hot_days)) {
        row.hot_days = row.days_stay
        Valert({msg: '请正确填报第【' + (index + 1) + '】行行程信息：旺季天数应不大于住宿天数'})
      }
      this.countStd(index, row)
    },
    //日期变动监听
    dataChange(index, row){
      //日期自动交换位置 日期的开始和结束按顺序排列
      if(row.dateArray[1] && row.dateArray[0] > row.dateArray[1]){
        let date = row.dateArray[1]
        row.dateArray[1] = row.dateArray[0]
        row.dateArray[0] = date
      }
      //row.dateArray[0] 当前行程开始日期 this.travelDtls[index - 1].date_return 上一行程结束日期
      //row.dateArray[1]当前行程的结束日期 this.travelDtls[index + 1].date_departure 下一个行程的开始日期
      if(   //有上一个行程 并且 当前行程的开始日期 小于 上一个行程的结束日期
          (index - 1 >= 0 && row.dateArray[0]
              && row.dateArray[0] < this.travelDtls[index - 1].date_return)
          //或者    有下一个行程 并且 当前行程的结束日期 大于 下一个行程的开始日期
          || (index + 1 < this.travelDtls.length && this.travelDtls[index + 1].date_departure
              && row.dateArray[1] > this.travelDtls[index + 1].date_departure)
      ){
        Valert({msg: '请正确填报第【' + (index + 1) +'】行行程信息：前一个行程的结束日期必须大于后一个的开始日期'})
        row.dateArray = [row.date_departure, row.date_return]
      }else if(this.checkAllDate(index, row)) {
        Valert({msg: '请正确填报第【' + (index + 1) +'】行行程信息：行程应按日期顺序排列'})
        row.dateArray = [row.date_departure, row.date_return]
      }else if(row.date_departure && row.date_return && this.getDayNum(row.date_departure, row.date_return) > 999){
        Valert({msg: '请正确填报第【' + (index + 1) +'】行行程信息：旅程最大只能为999天'})
        row.dateArray = [row.date_departure, row.date_return]
      }else if(row.dateArray[1] || row.dateArray[0]){
        //符合条件 校验通过
        row.date_return = row.dateArray[1]
        row.date_departure = row.dateArray[0]
        this.calculateDaysTravel()
        let params = Object.assign({}, this.travelDtls[index])
        this.$set(this.travelDtls, index, params)
        this.refreshTableRow(params.sliceIndex)
      }
    },
    //计算行程天数 规则： 行程天数为相邻两个行程出发日期相减再加一，最后一个为结束日期减上一个开始日期
    calculateDaysTravel(){
      let dateZeroMap = {}
      let index = 0, days, len = this.travelDtls.length - 1
      if(this.isExistReturn) len -= 1
      let callback = (day, index) =>{
        if(days === 0 && dateZeroMap[this.travelDtls[index].date_departure] === undefined){// 同一天行程第一个为1，其余为0
          dateZeroMap[this.travelDtls[index].date_departure] = true
          day = 1
        }else if(days !== 0 && index === 0){    //第一次行程天数加一，补足天数
          day += 1
        }
        return day
      }
      for (; index < len; index++) {
        if(this.travelDtls[index].date_departure && this.travelDtls[index + 1].date_departure) {
          days = this.getDayNum(this.travelDtls[index].date_departure, this.travelDtls[index + 1].date_departure)
          this.travelDtls[index].days_travel_std = callback(days, index)
        }
      }
      if(this.isExistReturn) {
        if (this.travelDtls[index].date_departure && this.travelDtls[index + 1].date_return) {
          days = this.getDayNum(this.travelDtls[index].date_departure, this.travelDtls[index + 1].date_return)
          this.travelDtls[index].days_travel_std = callback(days, index)
        }
      }else {
        if (this.travelDtls[index].date_departure && this.travelDtls[index].date_return) {
          days = this.getDayNum(this.travelDtls[index].date_departure, this.travelDtls[index].date_return)
          this.travelDtls[index].days_travel_std = callback(days, index)
        }
      }
      for (let i = 0; i < this.travelSliceDtls.length; i++) {
        let travel = this.travelSliceDtls[i]
        if(travel.days_travel_flag === undefined)
          this.sumSameDaysTravel(i, travel)
      }
    },
    getDayNum(a, b){
      let date_return = Date.parse(new Date(b).toString())
      let date_departure = Date.parse(new Date(a).toString())
      let result = (date_return - date_departure) / 1000 / 3600 / 24
      return Math.abs(parseInt(result.toString()))
    },
    //校验除上一个和下一个之外的日期排序是否正常
    checkAllDate(index, row){
      for (let i = 0; i < this.travelDtls.length; i++) {
        let item = this.travelDtls[i]
        if(i < index - 1 && row.dateArray[0] && row.dateArray[0] < item.date_return){
          return true
        }else if(i > index + 1 && item.date_departure && row.dateArray[1] > item.date_departure){
          return true
        }
      }
      return false
    },
    //已目的地为setKey，setKey相同的取第一个 截取数据的引用，返回引用的数组，忽略返回行程
    sliceTravelDtls(){
      let travelSliceDtls = [], map = {}
      for (let i = 0; i < this.travelDtls.length; i++) {
        let travel = this.travelDtls[i]
        if(travel.prov_destination && travel.city_destination && (!this.isExistReturn || i + 1 < this.travelDtls.length)) {       //返回行程不参与生成sliceTable表信息
          let item = {}, setKey = travel.prov_destination + travel.city_destination
          if(map[setKey] === undefined) {
            if(this.sliceTableMap[setKey] === undefined){
              let traStd = this.provCityMap[travel.prov_destination][travel.city_destination]
              item.hotel_hotdays = traStd.hotel_hotdays
              item.hotel_std1 = traStd.hotel_std1;         //住宿费标 准（部级）
              item.hotel_std2 = traStd.hotel_std2;         //住宿费标准（司局级）
              item.hotel_std3 = traStd.hotel_std3;         //住宿费标准（其他人员）
              item.hotel_hot1 = traStd.hotel_hot1;         //住宿费旺季标准（部级）
              item.hotel_hot2 = traStd.hotel_hot2;         //住宿费旺季标准（司局级）
              item.hotel_hot3 = traStd.hotel_hot3;         //住宿费旺季标准（其他）
              item.meals_std1 = traStd.meals_std;          //伙食费补助标准
              item.transport_std1 = traStd.transport_std;  //交通费补助标准
              item.destination = setKey
              if(!this.isInitialized){
                item.hotel_amt = travel.hotel_amt
                item.meals_amt = travel.meals_amt
                item.traffic_amt = travel.traffic_amt
                item.hot_days = travel.hot_days
                item.days_stay = travel.days_stay
                item.days_travel = travel.days_travel
              }
            }else {
              item = this.sliceTableMap[setKey]
            }
            item.array = [i]
            travelSliceDtls.push(item)
            map[setKey] = item
          }else map[setKey].array.push(i)
          travel.sliceIndex = travelSliceDtls.length - 1
        }
        if(!this.isInitialized){
          travel.hotel_amt = undefined
          travel.meals_amt = undefined
          travel.traffic_amt = undefined
          travel.hot_days = undefined
          travel.days_stay = undefined
          travel.days_travel = undefined
        }
      }
      this.sliceTableMap = map
      if(travelSliceDtls.length < this.travelSliceDtls.length){ //防止行减少，el-table不更新
        this.travelSliceDtls = []
        this.$nextTick(() => this.travelSliceDtls = travelSliceDtls)
      }
      else this.travelSliceDtls = travelSliceDtls
      this.calculateDaysTravel()
    },
    //更新一行数据，index是this.travelDtls数组的index, 不能再同一次操作中多次刷新一个index，否则第二次调用会被vue忽略，第二次调用应用$nextTick隔离
    refreshTableRow(index){
      let params = Object.assign({}, this.travelSliceDtls[index])
      this.$set(this.travelSliceDtls, index, params)
      this.sliceTableMap[params.destination] = params
    },
    //计算住宿标准等,以下变动会直接/间接触发：职级，日期，目的地，住宿天数，旺季天数
    countStd(index, row){
      if((index < this.travelSliceDtls.length) &&
          ['1', '2', '3'].indexOf(this.travel.title) > -1 &&      //必须有职级，才会有补助标准
          (row.days_stay !== '' || row.days_travel !== '') &&           //住宿天数或行程天数不为空
          (row.destination)){ //必须有目的地，才会有补助标准
        row.hotel_std = 0      //总住宿标准金额    (根据住宿总天数计算)
        if (row.hot_days && row.hot_days !== '0') {
          row.hotel_std = parseFloat(row.hot_days) * parseFloat(row['hotel_hot' + this.travel.title])
        }
        const normalDay = row.days_stay - (row.hot_days ? row.hot_days : 0)
        row.hotel_std += normalDay * parseFloat(row['hotel_std' + this.travel.title])

        row.meals_std = parseFloat(row.days_travel) * parseFloat(row.meals_std1) //总伙食补助标准金额 (根据出差总天数计算)
        row.traffic_std = parseFloat(row.days_travel) * parseFloat(row.transport_std1) //总交通补助标准金额 (根据出差总天数计算)

        if(this.isInitialized){//初始化完毕 自动填充金额
          if(row.hotel_flag !== undefined && row.hotel_amt !== undefined && Number(row.hotel_amt) > 0)
            this.stdAmtChange(index, row, 1)
          else row.hotel_amt = row.hotel_std
          if(row.traffic_flag !== undefined && row.traffic_amt !== undefined && Number(row.traffic_amt) > 0)
            this.stdAmtChange(index, row, 2)
          else row.traffic_amt = row.traffic_std
          if(row.meals_flag !== undefined && row.meals_amt !== undefined && Number(row.meals_amt) > 0)
            this.stdAmtChange(index, row, 3)
          else row.meals_amt = row.meals_std
        }else {//未初始化完毕，恢复是否自定义过的状态
          if(row.hotel_amt && Number(row.hotel_amt) > 0 && row.hotel_std !== Number(row.hotel_amt))
            row.hotel_flag = true
          if(row.traffic_amt && Number(row.traffic_amt) > 0 && row.traffic_std !== Number(row.traffic_amt))
            row.traffic_flag = true
          if(row.meals_amt && Number(row.meals_amt) > 0 && row.meals_std !== Number(row.meals_amt))
            row.meals_flag = true
        }
      }
      this.refreshTableRow(index)
    },
    //职级变动监听
    titleChange(index, travel){
      for (let i = 0; i < this.travelSliceDtls.length; i++) {
        this.countStd(i, this.travelSliceDtls[i])
      }
    },
    //出发省市变动监听
    provDepartureChange(index, row){
      row.departureFlag = true
      if(row && row.departureArr && row.departureArr.length === 2){
        row.prov_departure = row.departureArr[0]
        row.city_departure = row.departureArr[1]
        if(index === 0 && this.travelDtls[this.travelDtls.length-1].destinationFlag !== true){  //出发地等于最后行程的目的地
          this.travelDtls[this.travelDtls.length-1].destinationArr = row.departureArr
          this.provDestinationChange(this.travelDtls.length-1, this.travelDtls[this.travelDtls.length-1])
        }
      }
    },
    //到达省市变动监听
    provDestinationChange(index, row, destinationFlag){
      //如果是自动填充并且已经被用户自定义过，直接重置返回
      if(destinationFlag === undefined && row.destinationFlag) {
        row.destinationArr = [row.prov_destination, row.city_destination]
        return
      }
      if(index + 1 === this.travelDtls.length && this.travelDtls.length > 1) {
        this.isExistReturn = this.travelDtls[0].prov_departure === row.destinationArr[0] &&
            this.travelDtls[0].city_departure === row.destinationArr[1]
        row.destinationFlag = destinationFlag
      }
      let traStd = this.provCityMap[row.destinationArr[0]][row.destinationArr[1]]
      row.prov_destination = traStd.prov
      row.city_destination = traStd.city

      this.sliceTravelDtls()
      this.countStd(row.sliceIndex, this.travelSliceDtls[row.sliceIndex])
      //前一个行程的目的地是下一个行程的出发地
      if(index + 1 < this.travelDtls.length && !this.travelDtls[index + 1].departureFlag) {
        this.travelDtls[index + 1].departureArr = this.travelDtls[index].destinationArr
        this.travelDtls[index + 1].prov_departure = this.travelDtls[index].prov_destination
        this.travelDtls[index + 1].city_departure = this.travelDtls[index].city_destination
        let params = Object.assign({}, this.travelDtls[index + 1])
        this.$set(this.travelDtls, index + 1, params)
      }
    },
    transportChange(index, row){
      row.trans_type = row.transportArr[0];
      row.trans_level = row.transportArr[1];
    },
    //标准和实报变动监听，校验实报是否大于标准
    stdAmtChange(index, row, type){
      switch (type) {
        case 1: {
          if(Number(row.hotel_std) < Number(row.hotel_amt)){
            Valert({msg: '请正确填报第【' + (index + 1) +'】行金额信息：实报住宿费不能大于标准住宿费'})
            row.hotel_amt = row.hotel_std
            row.hotel_flag = undefined
          }
          row.hotel_flag = true   //flag:证明这个值已经自己填过了，不需要自动填充了
          break
        }
        case 2: {
          if(Number(row.traffic_std) < Number(row.traffic_amt)){
            Valert({msg: '请正确填报第【' + (index + 1) +'】行金额信息：实报交通费不能大于标准交通费'})
            row.traffic_amt = row.traffic_std
            row.traffic_flag = undefined
          }
          row.traffic_flag = true
          break
        }
        case 3: {
          if(Number(row.meals_std) < Number(row.meals_amt)){
            Valert({msg: '请正确填报第【' + (index + 1) +'】行金额信息：实报伙食费不能大于标准伙食费'})
            row.meals_amt = row.meals_std
            row.meals_flag = undefined
          }
          row.meals_flag = true
          break
        }
      }
    },
    //增加明细
    addTravelRow(index, row){
      let item = this.getEditItem()
      if(this.travelDtls.length > 1) {
        let data = this.travelDtls[this.travelDtls.length - 2]
        //前一个行程的目的地是下一个行程的出发地
        item.departureArr = data.destinationArr
        item.prov_departure = data.prov_destination
        item.city_departure = data.city_destination
      }
      if(this.travelDtls.length < 2)
        this.travelDtls.splice(1, 0, item)
      else
        this.travelDtls.splice(this.travelDtls.length - 1, 0, item)
    },
    getEditItem(){
      return {
        "uni_no": this.travel.uni_no,
        "name": "",
        "date_return": "",
        "date_departure": "",
        "dateArray": ['', ''],
        "departureArr": [
          "",
          ""
        ],
        "prov_departure": "",
        "city_departure": "",
        // departureFlag: undefined, //出发地标志，为true代表被用户自定义过，不允许自动填充
        "destinationArr": [
          "",
          ""
        ],
        "prov_destination": "",
        "city_destination": "",
        // destinationFlag: undefined, //目的地标志...同上
        "hotel_hotdays": "",
        // "days_stay": "0",
        "days_travel": "",
        // days_travel_flag: undefined,//行程天数标志...同上
        "hot_days": "0",
        // "hotel_amt": "0",
        // hotel_flag: undefined,//住宿费用标志...同上
        // "meals_amt": "0",
        // meals_flag: undefined,//伙食补助标志...同上
        // "traffic_amt": "",
        // traffic_flag: undefined,//交通补助标志...同上
        "transportArr": [
          "",
          ""
        ],
        "trans_type": "",
        "trans_level": "",
        // "transport_amt": "",
      }
    },
    //删除明细
    romTravelRow(index, row){
      //删除返回行程
      if(index + 1 === this.travelDtls.length){
        this.isExistReturn = false
      }
      this.travelDtls.splice(index, 1)
      //前一个行程的目的地是下一个行程的出发地
      if(index > 0 && index < this.travelDtls.length){
        this.travelDtls[index].departureArr = this.travelDtls[index - 1].destinationArr
        this.travelDtls[index].prov_departure = this.travelDtls[index - 1].prov_destination
        this.travelDtls[index].city_departure = this.travelDtls[index - 1].city_destination
      }
      this.sliceTravelDtls()
    },
    el_input_day_input(object, field){
      let str = object[field]
      let result = ''
      for (const char of str) {
        if('0123456789'.indexOf(char) !== -1)
          result += char
      }
      object[field] = result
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
}

// 报账-国内差旅费新
const ExpenseApplyCar21 = {
  template:`
  <div>
    <el-form ref="form" label-position="left" size="medium" label-width="114px">
      <el-row :gutter="0">
        <el-col :span="3">
          <el-form-item label="差旅明细：" style="padding-left: 12px"></el-form-item>
        </el-col>
        <el-col :span="6">
          <div class="mt5">
            <el-button size="mini" type="primary" class="btn_add" @click="addStaff()" plain round><i class="el-icon-plus"></i>添加人员</el-button>
            <el-button size="mini" @click="$refs.standardDialog.isShowStandard = true" plain round>国内差旅费标准</el-button>
          </div>
        </el-col>
      </el-row>
      <transition-group name="travel" tag="div" :class="dragStartIndex !== -1 ? 'drag_over' : ''" @drop.native="drop" @dragover.native.prevent>
      <el-card v-for="(travel, index) in travelDtls" :key="travel.uni_no" shadow="never" class="box-card travel_card"
          :class="[travel.edit?'edit':'', travel.ditto_flag === 'T' ?'ditto':'', editFlag ? '' : 'disable_edit']"
          @dragover.native="dragOverIndex = index">
        <div slot="header" class="clearfix">
          <el-row :gutter="20" :draggable="editFlag" @dragstart.native="dragStartIndex = index" @dragend.native="dragStartIndex = -1">
            <el-col :span="2">
              <div class="card_change_order tr">
                <a class="drag" title="拖拽排序"><i class="i_drag"></i></a>
                <el-button @click="staffOrdChange(index, travel, -1)" type="primary" size="mini" icon="el-icon-top" title="上移" :disabled="index === 0 || !editFlag"></el-button>
                <el-button @click="staffOrdChange(index, travel, 1)" type="primary" size="mini" icon="el-icon-bottom" title="下移"
                    :disabled="index + 1 === travelDtls.length || !editFlag" :plain="index + 1 < travelDtls.length && editFlag"></el-button>
              </div>
            </el-col>
            <el-col :span="14">
              {{index+1}}.
              <span class="name">{{travel.name}}</span>
              <el-tag v-show="!travel.edit && travel.ditto_flag !== 'T'" v-for="item in staffRank" v-if="item.grid_code === travel.title"
                  effect="plain" size="mini" class="tc ml10">{{item.grid_name}}</el-tag>
              <el-select v-show="travel.edit" @change="travelTableEditDtl.titleChange(index, travel)" v-model="travel.title" size="mini" placeholder="选择职级">
                <el-option v-for="item in staffRank" v-if="item.grid_code" :key="item.grid_code" :label="item.grid_name" :value="item.grid_code"></el-option>
              </el-select>
            </el-col>
            <el-col :span="8" class="tr">
              <span>行程共 <span class="num">{{travel.days_travel | numberZeroFilter}}</span> 天</span>
              <el-checkbox v-model="travel.ditto_flag" :disabled="!editFlag" true-label="T" false-label="F" @change="staffFlagOrdTran(loadTravel)" v-if="index > 0" class="ml10">同上</el-checkbox>
              <div class="card_edit_btn_group">
                <el-button v-show="!travel.edit" @click="editTravelDtl(index, travel)"
                    :disabled="travel.ditto_flag === 'T' || !editFlag" :plain="travel.ditto_flag !== 'T' && editFlag" type="primary" size="mini" round>编辑</el-button>
                <el-button v-show="travel.edit" @click="saveTravelEditDtls(index, travel)" type="primary" size="mini" plain round>完成</el-button>
                <el-button @click="deleteTravelDtl(index, travel)" :disabled="!editFlag && !travel.edit"  type="danger" size="mini" plain round>删除</el-button>
              </div>
            </el-col>
          </el-row>
        </div>
        <div v-if="travel.ditto_flag !== 'T'" class="travel_detail">
        <!-- 展示 --> 
          <el-row v-show="!travel.edit">
            <el-col :span="12">
              <div class="color_bg clearfix">
                <strong>出差日期</strong>
                <span class="first_day">{{travel.date_departure}}</span>
                <i class="icon_travel_to"></i>
                <span class="last_day">{{travel.date_return}}</span>
              </div>
              <div class="txt">
                <p>途径城市 <span>{{travel.prov_destination}}</span></p>
                <p>交通工具 <span>{{travel.trans_type}}</span></p>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="color_bg clearfix">
                <el-col :span="10">
                  <strong>总天数</strong>
                  <span>{{travel.days_travel | numberZeroFilter}}</span> 天
                </el-col>
                <el-col :span="14">
                  <strong>住宿天数</strong>
                  <span>{{travel.days_stay | numberZeroFilter}}</span> 天（含旺季 <span>{{travel.hot_days | numberZeroFilter}}</span> 天）
                </el-col>
              </div>
              <div class="txt clearfix">
                <el-col :span="10">
                  <p>交通费用 <span>{{travel.transport_amt | currencySymbol}}</span>元</p>
                  <p>交通补助 <span>{{travel.traffic_amt | currencySymbol}}</span>元</p>
                </el-col>
                <el-col :span="14">
                  <p>住宿费用 <span>{{travel.hotel_amt | currencySymbol}}</span>元</p>
                  <p>伙食补助 <span>{{travel.meals_amt | currencySymbol}}</span>元</p>
                </el-col>
              </div>
            </el-col>
          </el-row>
          <!-- 编辑 -->
          <ExpenseApplyTravelEditDtl v-show="travel.edit" :travel="travel"></ExpenseApplyTravelEditDtl>
        </div>
      </el-card>
      </transition-group>

      <div class="area_travel_exp mt10">
        <el-row :gutter="0">
          <template v-for="(busi,index) in busiDefs">
            <div v-if="busi.amt_dealtype !== '2011' && busi.amt_dealtype !== '2021' && busi.amt_dealtype !== '2022' && busi.amt_dealtype !== '2023'"> 
              <el-col :span="9">
                <el-form-item :label="busi.expend_name + '：'" style="padding-left: 12px;">
                  <template slot="label">{{busi.expend_name}}：
                  <el-tooltip class="item" effect="dark" :content="busi.e_desc" placement="top">
                    <i class="el-icon-warning txt_primary f16 pointer"></i>
                  </el-tooltip>
                </template>
                <input-money v-model="busi.appExp.expend_amt" @blur="saveBusiExpData();isNeedRefresh && busiSave(() => $bus.$emit('refreshBusi', 'busi'))" size="medium" placeholder="金额" class="tr">
                  <template slot="suffix">元</template>
                </input-money>
                </el-form-item>
              </el-col>
            </div>
          </template>
        </el-row>
      </div>
      <expense-apply-travelStandard21 ref="standardDialog"></expense-apply-travelStandard21>
      <expense-apply-travel-staff ref="staffDialog" @travelAddStaff="travelAddStaff"></expense-apply-travel-staff>
    </el-form>
  </div>
  `,
  components:{
    'input-money': InputMoney,
    'expense-apply-travel-staff': ExpenseApplyTravelStaff,
    'ExpenseApplyTravelEditDtl': ExpenseApplyTravelEditDtl,
    'expense-apply-travelStandard21': ExpenseApplyTravelStandard21,
  },
  data() {
    return {
      travelTableEditDtl: {},   //子组件对象
      travelDtls: [],           //汇总数据
      curOrd: 0,                //汇总编号
      busiDefs: [],             //业务
      saveStaffData:[],         //保存数据包
      editFlag: true,           //当前是否可以编辑
      dragStartIndex: -1,        //拖曳开始index
      dragOverIndex: -1,        //拖曳目标index
      saveexpdata:{},           //业务保存数据包
      //人员职级
      staffRank: [],
      //省市选择级联选择
      provCityOpt: [],
      provCityMap: {},  //省市标准 Map
      isNeedRefresh: false,  //是否激活提交方式
      infoMap: {},           //费用码和其扩展码对应map
      axiosFlag: {},          //同步辅助flag，防止频繁发出请求，同时只能有一个相同请求
      vApplyId:"",           // 业务单内存标识码
    };
  },
  created() {
    this.travelRank(() =>{              //加载人员等级
      this.traBusiLoad(() => {           //加载差旅费用
        this.initTravel(() =>{            //初始化加载差旅费标准
          this.loadTravel()          //加载保存在后台的人员信息，同时在搜索人员的窗口中设置禁止选中
        })
      })
    })
    this.$bus.$on("busi21Next", (callback) => {
      if(!this.editFlag){
        this.$bus.$emit("submitError");
        Valert({msg: '请先保存当前编辑的人员信息'})
      } else if(this.travelDtls.length > 0 && !this.travelDtls[0].title) {
        this.$bus.$emit("submitError");
        Valert({msg: '请完善所有行程信息'})
      } else {
        this.busiNext("", callback)
      }
    })
    this.$bus.$on("car21Save", (callback) => {
      this.saveBusiExpData(() => this.busiSave(callback))
    })
    //this.$bus.$on("car21TravelSave", (callback) => { this.car21TravelSave(callback); });
  },
  destroyed(){
    this.$bus.$off("car21Save")
    this.$bus.$off("carSaveVerify")
  },
  methods: {
    //拖曳 触发
    drop(){
      if (this.dragOverIndex === this.dragStartIndex || this.dragStartIndex === -1 || this.dragOverIndex === -1)
        return
      let ordArray = []
      this.travelDtls.forEach((item, i) => {
        if(i === this.dragStartIndex) i = this.dragOverIndex
        else if(this.dragStartIndex > this.dragOverIndex && this.dragOverIndex <= i && i < this.dragStartIndex){
          i++
        }else if(this.dragStartIndex < this.dragOverIndex && this.dragStartIndex < i && i <= this.dragOverIndex){
          i--
        }
        ordArray.push({
          uni_no: item.uni_no,
          ord: this.travelDtls[i].ord,
          ditto_flag: item.ditto_flag,
        })
      })
      //被置换到顶部的不能同上
      ordArray.sort((a, b) => a.ord - b.ord)
      ordArray[0].ditto_flag = 'F'
      this.staffOrdSave(ordArray, this.loadTravel)
    },
    //ord顺序改变，type = -1，上移，type = 1，下移
    staffOrdChange(index, row, type){
      let ord = index + type
      if(ord < 0 || ord > this.travelDtls.length - 1)
        return
      let ordArray = []
      this.travelDtls.forEach((item, i) => {
        if(i === ord) i = index
        else if(i === index) i = ord
        ordArray.push({
          uni_no: item.uni_no,
          ord: this.travelDtls[i].ord,
          ditto_flag: item.ditto_flag,
        })
      })
      //被置换到顶部的不能同上
      if(ord === 0 || index === 0) {
        ordArray[ord].ditto_flag = 'F'
        ordArray[index].ditto_flag = 'F'
      }
      //两个同上相互调换，不用调用保存业务金额函数
      if(row.ditto_flag === 'T' && this.travelDtls[ord].ditto_flag === 'T') {
        this.axiosFlag.staffOrdChange = true
        setTimeout(() => this.axiosFlag.staffOrdChange = false, 1000)
      }
      this.staffOrdSave(ordArray, this.loadTravel)
    },
    //生成报文，不做其他特殊处理
    staffFlagOrdTran(callback){
      let ordArray = []
      this.travelDtls.forEach((item, index) => ordArray.push({
        ord: item.ord,
        uni_no: item.uni_no,
        ditto_flag: item.ditto_flag,
      }))
      this.staffOrdSave(ordArray, callback)
    },
    //人员添加 复制信息
    staffAddCopy(callback){
      let ordArray = []
      this.travelDtls.forEach((item, index) => ordArray.push({
        ord: item.ord,
        uni_no: item.uni_no,
        ditto_flag: item.ditto_flag,
      }))
      this.saveStaffData.forEach(item => ordArray.push({
        ord: item.ord,
        uni_no: item.uni_no,
        ditto_flag: item.ditto_flag,
      }))
      if(ordArray.length > 0) {
        ordArray[0].ditto_flag = 'F'
        this.staffOrdSave(ordArray, callback)
      }
    },
    //复制信息 位置变动
    staffOrdSave(ordArray, callback){
      if(this.axiosFlag.tra_saveDtl){
        Valert({msg: '操作过快，请稍后再试'})
        return
      }
      this.axiosFlag.tra_load = true    //函数执行完后一定会刷新差旅信息
      this.axiosFlag.tra_saveDtl = true
      axios({
        method: 'post', url: '/ExpenseApplyUTravel',
        data: {
          ajax: true, act: "tra_saveDtl", formDatas: JSON.stringify(ordArray)
        },
      }).then(response => {
        this.axiosFlag.tra_saveDtl = false
        let resp = response.data
        if(resp.success){
          callback && callback()
        }else{
          this.axiosFlag.tra_load = false
          Valert({msg: resp.message})
        }
      }).catch(error => {
        this.axiosFlag.tra_load = false
        this.axiosFlag.tra_saveDtl = false
        Valert({msg: error})
      })
    },
    //添加人员逻辑处理（复制最后一个人的差旅信息，并保存）
    travelAddStaff(data){
      this.saveStaffData = []
      let len = this.travelDtls.length
      for (let i = 0; i < data.length; i++) {
        let user = data[i]
        let staff = {}
        staff.dtl = []
        this.curOrd += 100
        staff.name = user.name
        staff.ord = this.curOrd
        staff.uni_no = user.uni_no
        if(staff.uni_no === undefined){
          staff.uni_no = '*' + staff.ord
        }
        staff.ditto_flag = (len + i) > 0 ? 'T'  :'F'
        this.saveStaffData.push(staff)
      }
      axios({
        method: 'post', url: '/ExpenseApplyUTravel',
        data: {
          ajax: true, act: 'tra_editSave', isEdit: false, formDatas: JSON.stringify(this.saveStaffData)
        },
      }).then(response => {
        let resp = response.data
        if(resp.success){
          let length = this.travelDtls.length
          //重新加载差旅信息
          this.staffAddCopy(() =>
              this.loadTravel(() => {
                  Vwarning({msg: '人员添加成功', type: 'success', duration: 3000})
                  //当从零添加时，打开第一个人员的差旅明细编辑
                  if(length === 0){
                    this.$nextTick(() => this.editTravelDtl(0, this.travelDtls[0]))
                  }
              }
          ))
          this.saveStaffData = []
        }else{
          Valert({msg: resp.message})
        }
      }).catch(function (error) {
        Valert({msg: error})
      })
    },
    //差旅业务信息加载
    traBusiLoad(callback){
      axios({
        method: 'post', url: '/ExpenseApply',
        data: {
          ajax: true, act: "busi_load",
        },
      }).then(response => {
        let resp = response.data;
        if(resp.success){
          this.busiDefs = resp.objectMap.busiDefs || []
          this.busiDefs.forEach(travel => {
            if(travel.appExp === undefined)
              travel.appExp = {}
            this.infoMap[travel.amt_dealtype] = travel.expend_code
          })
          callback && callback();
        }else{
          Valert({msg: resp.message})
        }
      }).catch(function (error) {
        Valert({msg: error})
      })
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
          //
          callback && callback()
        }else{
          Valert({msg: resp.message})
        }
      }).catch(function (error) {
        Valert({msg: error})
      });
    },
    //加载初始化数据
    initTravel(callback){
      axios({
        method: 'post', url: '/ExpenseApplyUTravel',
        data: {
          ajax: true, act: 'tra_init'
        },
      }).then(response => {
        let resp = response.data;
        if(resp.success){
          this.travelStds = resp.objectMap.travelStds || [];    //标准
          this.provMap = resp.objectMap.provMap || {};          //省市备选
          let provCity = [];
          let provCityMap = {};
          for (const [key] of Object.entries(this.provMap)) {
            let provOpt = {};
            provOpt.label = key;
            provOpt.value = key;
            provOpt.children = [];
            provCity.push(provOpt);
            let ctList = this.provMap[key] || [];
            for (let i = 0; i < ctList.length; i++) {
              ctList[i].label = ctList[i].city;
              ctList[i].value = ctList[i].city;
              provOpt.children.push(ctList[i]);
            }
            //
            provCityMap[key] = toMap(ctList, 'city');
          }
          this.provCityOpt = provCity
          this.provCityMap = provCityMap
          this.$refs.standardDialog.standardization(provCity, provCityMap)
          // 防止业务单窜内存
          this.vApplyId = resp.objectMap.vApplyId || "";
          callback && callback();
        }else{
          Valert({msg: resp.message})
        }
      }).catch(function (error) {
        Valert({msg: error})
      });
    },
    //加载差旅人员
    loadTravel(callback){
      axios({
        method: 'post', url: '/ExpenseApplyUTravel',
        data: {
          ajax: true, act: 'tra_load'
        },
      }).then(response => {
        this.axiosFlag.tra_load = false
        let resp = response.data
        if(resp.success){
          let travelDtls = resp.objectMap.travelDtls || []
          if(travelDtls.length > 0){
            let ord = 100
            travelDtls.forEach(travel => {
              let itemOrd = Number(travel.ord)
              ord = ord > itemOrd ? ord : itemOrd
            })
            this.curOrd = ord
          }
          this.travelDtls = travelDtls

          this.editFlag = true
          //人员选择弹窗已选人员更新
          this.$refs.staffDialog.synchronizeStaffTravel(this.travelDtls)

          //保存金额信息
          if(!this.axiosFlag.staffOrdChange){
            this.saveBusiExpData()
            this.isNeedRefresh && this.busiSave(() => this.$bus.$emit('refreshBusi', 'busi'))
          }

          callback && callback()
        }else{
          Valert({msg: resp.message})
        }
      }).catch(function (error) {
        this.axiosFlag.tra_load = false
        Valert({msg: error})
      })
    },
    //编辑差旅
    editTravelDtl(index, travel){
      if(this.axiosFlag.tra_load){
        Valert({msg: '操作过快，请稍后再试'})
        return
      }
      this.editFlag = false
      this.travelDtls[index].edit = true
      this.$set(this.travelDtls, index, travel)
      this.$bus.$emit("setTravelParent" + travel.uni_no, this)
    },
    //调用组件保存被编辑的差旅
    saveTravelEditDtls(index, row){
      this.travelTableEditDtl.saveTravelDtls({row, callback: params => {
          Vwarning({msg: '差旅信息保存成功', type: 'success', duration: 3000})
          this.saveStaffData = []
          //刷新数据 当涉及到复制时需要先调用复制函数再刷新数据
          if(index + 1 < this.travelDtls.length && this.travelDtls[index + 1].ditto_flag === 'T'){
            this.staffFlagOrdTran(() => this.loadTravel(params))
          }else this.loadTravel(params)
        }})
    },
    //删除差旅
    deleteTravelDtl(index, travel){
      if(this.axiosFlag.tra_load){
        Valert({msg: '操作过快，请稍后再试'})
        return
      }
      //已有编辑人员时 不允许删除其他人员，因为删除后会reload数据，失去编辑人信息
      axios({
        method: 'post', url: '/ExpenseApplyUTravel',
        data: {
          ajax: true, act: 'tra_delete', uniNo: travel.uni_no
        },
      }).then(response => {
        let resp = response.data
        if(resp.success){
          Vwarning({msg: '差旅人员删除成功', type: 'success', duration: 3000})
          if(travel.ditto_flag === 'F' && this.travelDtls.length > index + 1 && this.travelDtls[index + 1].ditto_flag === 'T'){
            let ordArray = []
            this.travelDtls.forEach(item =>
              travel.uni_no !== item.uni_no &&        //被删除的不加入
              ordArray.push({
                ord: item.ord,
                uni_no: item.uni_no,
                ditto_flag: item.ditto_flag,  //只有当第一个被删除时，第二个ditto_flag置为F
              })
            )
            ordArray[0].ditto_flag = 'F'
            this.staffOrdSave(ordArray, this.loadTravel)
          }else this.loadTravel()
        }else{
          Valert({msg: resp.message})
        }
      }).catch(error => Valert({msg: error}))
    },
    //计算金额
    saveBusiExpData(callback){
      let excCodes = "";
      this.saveexpdata = {};
      let sum = {
        hotel_amt: 0,
        meals_amt: 0,
        traffic_amt: 0,
        transport_amt: 0,
      }
      this.travelDtls.forEach(item => {
        sum.hotel_amt += Number(item.hotel_amt)
        sum.meals_amt += Number(item.meals_amt)
        sum.traffic_amt += Number(item.traffic_amt)
        sum.transport_amt += Number(item.transport_amt)
      })
      this.busiDefs.forEach(busi => {
        if(busi.amt_dealtype !== '2011' && busi.amt_dealtype !== '2021' && busi.amt_dealtype !== '2022' && busi.amt_dealtype !== '2023'){
          let expend_amt = Number(busi.appExp.expend_amt)
          if(isNaN(expend_amt))
            busi.appExp.expend_amt = 0
          else if(expend_amt > 0 && busi.expend_code) {
            this.saveexpdata['amt' + busi.expend_code] = expend_amt.toFixed(2)
            this.saveexpdata['open' + busi.expend_code] = 'T'
            excCodes += busi.expend_code+","
          }
        }
      })
      if(sum.hotel_amt > 0 && this.infoMap['2021']) {
        this.saveexpdata['amt' + this.infoMap['2021']] = sum.hotel_amt.toString()
        this.saveexpdata['open' + this.infoMap['2021']] = 'T'
        excCodes += this.infoMap['2021']+","
      }
      if(sum.meals_amt > 0 && this.infoMap['2022']) {
        this.saveexpdata['amt' + this.infoMap['2022']] = sum.meals_amt.toString()
        this.saveexpdata['open' + this.infoMap['2022']] = 'T'
        excCodes += this.infoMap['2022']+","
      }
      if(sum.traffic_amt > 0 && this.infoMap['2023']) {
        this.saveexpdata['amt' + this.infoMap['2023']] = sum.traffic_amt.toString()
        this.saveexpdata['open' + this.infoMap['2023']] = 'T'
        excCodes += this.infoMap['2023']+","
      }
      if(sum.transport_amt > 0 && this.infoMap['2011']) {
        this.saveexpdata['amt' + this.infoMap['2011']] = sum.transport_amt.toString()
        this.saveexpdata['open' + this.infoMap['2011']] = 'T'
        excCodes += this.infoMap['2011']+","
      }
      this.saveexpdata['busiCodes'] = excCodes
      if((!this.isNeedRefresh) && Object.keys(this.saveexpdata).length > 1)
        this.isNeedRefresh = true
      callback && callback()
    },
    //保存业务金额，调用前必须先进行运算 saveBusiExpData
    busiSave(callback) {
      axios({
        method: 'post', url: '/ExpenseApply',
        data: {
          ajax: true, act: 'busi_save', formDatas: JSON.stringify(this.saveexpdata), vApplyId:this.vApplyId,
        },
      }).then(response => {
        if (response.data.success) {
          this.carSave(callback)
        } else {
          this.$bus.$emit("submitError");
          Valert({msg: response.data.message})
        }
      }).catch((error)=>{
        this.$bus.$emit("submitError");
        Valert({msg:error});
      })
    },
    carSave(callback){
      axios({
        method: 'post', url: '/ExpenseApply',
        data: {
          ajax: true, act: 'car_save', formDatas: JSON.stringify(this.saveexpdata), vApplyId:this.vApplyId,
        },
      }).then(response => {
        let resp = response.data;
        if (resp.success) {
          callback && callback();
        } else {
          this.$bus.$emit("submitError");
          Valert({msg: resp.message})
        }
      }).catch( (error)=>{
        this.$bus.$emit("submitError");
        Valert({msg: error});
      });
    },
    car21TravelSave(callback){
      axios({
        method: 'post', url: '/ExpenseApplyUTravel',
        data: {
          ajax: true, act: 'tra_save'
        },
      }).then(response => {
        let resp = response.data;
        if (resp.success) {
          callback && callback();
        } else {
          Valert({msg: resp.message})
        }
      }).catch(function (error) {
        Valert({msg: error});
      });
    },
    // 验证业务信息
    busiNext(mdlNo, callback){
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
      }).catch( (error)=>{
        this.$bus.$emit("submitError");
        Valert({msg: error});
      });
    },
    //添加人员搜索
    addStaff(){
      //已有编辑人员时 不允许编辑第二个人
      if(!this.editFlag){
        Valert({msg: '请先保存当前编辑的人员信息'})
        return
      }
      this.$refs.staffDialog.isShowWindow = true
    },
    //得到出差总天数
    sumDaysTravel(editDtls){
      let allDay = 0
      editDtls.forEach(item => allDay += Number(item.days_travel))
      return allDay || 1
    },
  },
  filters: {
    numberZeroFilter(value){
      if(value === undefined || value === '')
        return 0
      else return value
    },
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
}
