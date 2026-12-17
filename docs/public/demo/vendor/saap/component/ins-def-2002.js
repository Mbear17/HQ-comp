// 报账-选择资产
const ExpenseApplyAsetwinCom = {
  template:`
    <el-dialog
      title="选择资产"
      width="1100px"
      class="w_center"
      :visible.sync="isShowWindow"
      :close-on-click-modal ="false"
      @close="$emit('update:isShowWindow', false)"
    >
      <el-form :inline="false" label-position="left" :model="formInline" size="medium" label-width="110px">
        <el-row :gutter="10">
          <el-col :span="8">
            <el-form-item label="资产业务号：">
              <el-input v-model="formInline.reqid" placeholder="请输入资产业务号" size="medium" clearable @focus="focus"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="7">
            <el-form-item label="资产编号：">
              <el-input v-model="formInline.itemcode" placeholder="请输入资产编号" size="medium" clearable @focus="focus"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="7">
            <el-form-item label="资产名称：">
              <el-input v-model="formInline.itemname" placeholder="请输入资产明细（模糊）" size="medium" clearable @focus="focus"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="2" class="tr">
            <el-form-item class="no_label">
              <el-button type="primary" size="medium" @click="onSubmit">搜索</el-button>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <div class="w_search_tips mb10">当前默认展示前10条记录。如未找到结果，请细化您的搜索条件</div>
      <el-table  
        ref="multipleTable" 
        :data="realGridData"
        @cell-mouse-enter="enter"
        border
        stripe
        height="388"
        class="common">
        <template slot="empty" >
           <i :class="table_empty_img"></i>
           <p class="table_empty_text">{{dataText}}</p>
        </template>
        <el-table-column property="request_id" label="资产业务号" :show-overflow-tooltip="true" :resizable="false" width="200"></el-table-column>
        <el-table-column property="request_typeCN" label="业务类型" :show-overflow-tooltip="true" :resizable="false" width="120"></el-table-column>
        <el-table-column property="assetDetail" label="资产明细" :show-overflow-tooltip="true" :resizable="false"></el-table-column>
        <el-table-column property="totalAmt" label="总金额" align="right" :resizable="false" width="120"></el-table-column>
        <el-table-column
          width="55"
          label="选择"
          :resizable="false"
          align="center">
          <template slot-scope="scope">
            <el-tooltip :enterable="enterable" effect="light" trigger="hover" :disabled="scope.row.apply_id === ''" >
              <div slot="content" style="font-size: 14px">本批次资产已被报销<br/>业务单号：{{scope.row.apply_id}}<br/>业务单状态：{{scope.row._prop.status}}<br/>业务单经办人：{{scope.row._prop.user_id}}{{scope.row._prop.user_name}}<br/>经办人联系电话：{{scope.row._prop.mobile_number}}<br/></div>
              <el-checkbox v-model="multipleSelection" class="no_label_checkbox" :label="scope.row" :disabled="scope.row.apply_id !== ''" @change="handleCheckedOneChange"><br></el-checkbox>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>
      <div class="tr">
        <el-pagination @size-change="paggingChange" :page-size.sync="pageDate[0]" :page-sizes="[10, 20, 50]" @current-change="paggingChange"
                       :current-page.sync="pageDate[1]" layout="sizes, prev, pager, next" :total="pageDate[2]">
        </el-pagination>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" slot="reference" @click="popSubmitSelectedVal" size="medium" plain round>确定</el-button>
      </span>
    </el-dialog>
  `,
  props:['isShowWindow','assetSingle'],
  data() {
    return {
      befForm:{
        itemname: '', //名称
        reqid: '', // 批次号
        itemcode: "", //资产编号
      },
      close:true,
      enterable:false,
      checkAll:false,//是否全选
      isIndeterminate:false,//全选框的选中状态
      checkData:[],//可以选中的选项，为了全选框能够正确显示
      popVisible: false,
      searchAset: [],       //搜索资产批次
      itemname: '',         //资产业务单号
      reqid: '',            //资产编号
      itemcode: '',         //资产名称
      realGridData: [],     //处理后得到的请求数据
      pageDate: [10, 1, 0],   //[page_size, page_now, total]
      multipleSelection: [],
      formInline: {
        itemname: '', //名称
        reqid: '', // 批次号
        itemcode: "", //资产编号
      },
      dataText:"",    // 空数据文字
      table_empty_img:"",  // 空数据样式
    };
  },
  updated(){
  },
  created() {
  },
  mounted() {
    this.befForm=deepclone(this.formInline)
    this.dialogInit();
    document.addEventListener('keydown',this.keyboard)
  },
  destroyed(){

  },
  methods: {
    //深拷贝对象
    copy(obj){
      if(typeof obj==="object"){
        let object={};
        object=JSON.parse(JSON.stringify(obj));
        return object
      }
    },
    focus(){
      this.befForm=deepclone(this.formInline)
    },
    keyboard(e){
      let key = window.Event ? e.keyCode : e.which;
      if(key===13&&this.isShowWindow===true){
          this.onSubmit()

      }
    }
    ,
    //下面两个方法是关于多选框的选中状态的方法
    handleCheckAllChange() {
      this.multipleSelection = JSON.stringify(this.multipleSelection)!==JSON.stringify(this.checkData) ? this.checkData : [];
      this.isIndeterminate = false;
    },
    handleCheckedOneChange() {
    //   if(this.assetSingle===true&&this.multipleSelection.length>1){
    //     this.multipleSelection.shift();
    //   }
    //   if(this.assetSingle!==true) {
        let checkedCount = this.multipleSelection.length;
        this.checkAll = checkedCount === this.checkData.length;
        this.isIndeterminate = checkedCount > 0 && checkedCount < this.checkData.length;
    //   }
    },
    onSubmit() {
      if(JSON.stringify(this.formInline)!==JSON.stringify(this.befForm)) {
        //当搜索的时候之前的选中状态都应该被清除
        this.multipleSelection = [];
        this.checkAll = false;
        axios({
          method: "post", url: "/ExpenseApplyUInsV2",
          data: {
            ajax: true, act: "aset_search",
            itemname: this.formInline.itemname,
            reqid: this.formInline.reqid,
            itemcode: this.formInline.itemcode,
          }
        }).then(response => {
          let resp = response.data;
          if (resp.success) {
            this.pageDate = resp.pagging;
            this.realGridData = resp.list;
            if(this.realGridData.length == 0){
              this.dataText="暂无数据";
              this.table_empty_img = 'table_empty_img'
            };
            this.realGridData.forEach((item, index, arr) => {
              // asset details
              let assetDetail = "";
              // total amount
              let totalAmt = "0";
              item._prop.dtls.forEach((itemi, index, arr) => {
                if(item.request_type == '2'){//资产变动金额取change_amt
                  totalAmt = this.sumNum(totalAmt, parseFloat(itemi.change_amt || "0"));
                }else {
                  totalAmt = this.sumNum(totalAmt, parseFloat(itemi.item_amt || "0"));
                }
                assetDetail += (itemi.item_name + "*" + formatDouble(itemi.item_cnt)) + ",";
                itemi.request_type = item.request_type;
              });
              item.totalAmt = this.formatNumber(totalAmt.toFixed(2));
              item.assetDetail = assetDetail.substring(0, assetDetail.lastIndexOf(','));
              // if (item.assetDetail.length > 60) {
              //   item.assetDetail = item.assetDetail.slice(0, 61) + "...";
              // }
            });
          }else{
            Valert({msg: resp.message});
          }
          this.checkData = [];
          for (let i = 0; i < this.realGridData.length; i++) {
            if (this.realGridData[i].apply_id === '') {
              this.checkData.push(this.realGridData[i]);
            }
          }
        }).catch(function (error) {
          Valert({msg: error});
        }).finally(() => {
          this.befForm = deepclone(this.formInline)
        });
      }
    },
    enter(row, column, cell) {
      // this.$refs['popover'+row.id].showPopper = true
    },
    //第一列自定义后这个方法没有用了
    judgeSelected (row, index) {
      return row.apply_id === "";
    },
    formatNumber(value){
      let balance = Intl.NumberFormat().format(value);
      if (!/\./.test(balance)) {
        balance += '.00'
      }
      if(balance.split(".")[1].length === 1){
        balance += '0'
      }
      return balance;
    },
    dialogInit: function(){
      axios({
        method: "post", url: "/ExpenseApplyUInsV2",
        data: {
          ajax: true, act: "aset_search"
        },
        // loading: {target: ".area_busis"}
      }).then(response => {
        let resp = response.data;
        if(resp.success){
          resp.list.forEach((item, index, arr) => {
            // asset details
            let assetDetail = "";
            // total amount
            let totalAmt = "0";
            item._prop.dtls.forEach((itemi, index, arr) => {
              if(item.request_type == '2'){//资产变动金额取change_amt
                totalAmt = this.sumNum(totalAmt, parseFloat(itemi.change_amt || "0"));
              }else {
                totalAmt = this.sumNum(totalAmt, parseFloat(itemi.item_amt || "0"));
              }
              assetDetail += (itemi.item_name + "*" + formatDouble(itemi.item_cnt)) + ",";
              itemi.request_type = item.request_type;
            });
            item.totalAmt = this.formatNumber(totalAmt);
            item.totalNumAmt = totalAmt;
            item.assetDetail = assetDetail.substring(0, assetDetail.lastIndexOf(','));
            // if(item.assetDetail.length > 60){
            //   item.assetDetail = item.assetDetail.slice(0, 61) + "...";
            // }
          });
          this.pageDate = resp.pagging;
          this.realGridData = resp.list;
          if(this.realGridData.length == 0){
            this.dataText="暂无数据";
            this.table_empty_img = 'table_empty_img'
          };
          for (let i = 0; i < this.realGridData.length; i++) {
            if(this.realGridData[i].apply_id===''){
              this.checkData.push(this.realGridData[i]);
            }
          }
        }else{
          Valert({msg: resp.message});
        }
      }).catch(function (error) {
        Valert({msg: error});
      });
    },
    paggingChange(){
      axios({
        method: "post", url: "/ExpenseApplyUInsV2",
        data: {
          ajax: true, act: "aset_pagging", page_size: this.pageDate[0], page_now: this.pageDate[1],
        },
      }).then(response => {
        let resp = response.data;
        if(resp.success){
          resp.list.forEach(item => {
            // asset details
            let assetDetail = "";
            // total amount
            let totalAmt = "0";
            item._prop.dtls.forEach((itemi, index, arr) => {
              if(item.request_type == '2'){//资产变动金额取change_amt
                totalAmt = this.sumNum(totalAmt, parseFloat(itemi.change_amt || "0"));
              }else {
                totalAmt = this.sumNum(totalAmt, parseFloat(itemi.item_amt || "0"));
              }
              assetDetail += (itemi.item_name + "*" + formatDouble(itemi.item_cnt)) + ",";
              itemi.request_type = item.request_type;
            });
            item.totalAmt = this.formatNumber(totalAmt);
            item.totalNumAmt = totalAmt;
            item.assetDetail = assetDetail.substring(0, assetDetail.lastIndexOf(','));
          });
          this.realGridData = resp.list;
          for (let i = 0; i < this.realGridData.length; i++) {
            if(this.realGridData[i].apply_id===''){
              this.checkData.push(this.realGridData[i]);
            }
          }
        }else{
          Valert({msg: resp.message});
        }
      }).catch(error => Valert({msg: error}));
    },
    //第一列自定义后这个方法没有用了
    handleSelectionChange(val) {
      //这里本来是单选时，选择其他选项的时候清除已选项
    //   if(this.assetSingle===true&&val.length>1){
    //     val.shift();
    //     this.$refs.multipleTable.clearSelection();
    //     this.$refs.multipleTable.toggleRowSelection(val[0]);
    //   }
      this.multipleSelection = val;
    },
    transSelectionVal(){
      this.formInline="";
      this.$bus.$emit("transRealReqsaData", this.multipleSelection);
      setTimeout(() => {
        this.isShowWindow = false;
      }, 1);
    },
    submitSelectedVal() {
      if(this.multipleSelection.length === 0) {
        this.popVisible = true;
      }else {
        this.transSelectionVal();
      }
    },
    popSubmitSelectedVal(){
      this.transSelectionVal();
      setTimeout(() => {
        this.popVisible = false;
      }, 1);
    },
    sumNum(num01, num02) {
      const num1Digits = (num01.toString().split(".")[1]||'').length;
      const num2Digits = (num02.toString().split(".")[1]||'').length;
      const baseNum = Math.pow(10, Math.max(num1Digits,num2Digits));
      return (num01 * baseNum + num02 * baseNum) / baseNum;
    }
  },
  filters: {
    formatNumber(value, valueSymbol){
      let balance = Intl.NumberFormat().format(value);
      if (!/\./.test(balance)) {
        balance += '.00'
      }
      if(balance.split(".")[1].length === 1){
        balance += '0'
      }
      if(valueSymbol === ""){
        return balance;
      }
      return valueSymbol + balance;
    },
  },
  watch:{

  }
};

// 资产列表和添加、清除
const InsDef2002 = {
    template: /*html*/
    `
    <div>
        <app-area-title>选择资产明细</app-area-title>
      <div class="area_asset">
        <el-row :gutter="20" align="middle" class="label_total_group">
          <el-col :span="4">
<!--          <i class="el-icon-collection-tag txt_primary f20"></i>-->
            <span class="label_info vm">资产信息：</span>
          </el-col>
          <el-col :span="5">
            <div class="label_total lbox">
              <span class="disib">资产总金额：</span>
              <span class="txt_danger fb f20">{{asetTotalAmt | formatNumber("￥")}}</span>
            </div>
          </el-col>
          <el-col :span="7" :offset="6" v-if="editable === 'T'">
            <div class="mt5 tr">
            <!--   <el-button type="primary" @click="isShowWindow = true" size="mini" icon="el-icon-plus" round plain v-if="tableData.length==1&&assetSingle==true">更改</el-button>   -->
              <el-button type="primary" @click="isShowWindow = true" size="mini" icon="el-icon-plus" round plain v-if="false">更改</el-button>
              <el-button type="primary" @click="isShowWindow = true" size="mini" icon="el-icon-plus" round plain v-else>添加</el-button>
              <el-button @click="clearAsetData" size="mini" icon="el-icon-minus" round plain>清空</el-button>
            </div>
          </el-col>
        </el-row>
        <template>
          <el-table
            border
            stripe
            class="table_tree table_lv1"
            :data="tableData"
            :show-header="false"
            :tree-props="{children: 'children', hasChildren: 'hasChildren'}"
            empty-text="没有选择资产，请点击按钮添加资产明细"
            style="width: 100%;"
            @row-click="openRow"
            ref="table"
            row-key="request_id"
            >
            <el-table-column type="expand" width="60px" >
              <template slot-scope="props">
                <el-table
                border
                stripe
                class="table_lv2"
                :show-header="false"
                :data="props.row._prop.dtls"
                style="width: 100%;"
                >
                  <el-table-column 
                   type="index"
                   align="center"
                   :resizable="false"
                   width="60px">
                  </el-table-column>
                  <el-table-column
                    prop="item_name"
                    :show-overflow-tooltip="true"
                    :resizable="false"
                    >
                  </el-table-column>
                  <el-table-column
                    width="200px"
                    :show-overflow-tooltip="true"
                    :resizable="false">
                    <template slot-scope="scope">
                    {{(scope.row.request_type == '2' ? '' : (scope.row.item_price}} * {{parseFloat(scope.row.item_cnt)))}}
                    </template>
                  </el-table-column>
                  <el-table-column
                    width="180px"
                    :resizable="false" 
                    align="right">
                    <template slot-scope="scope">
                    {{(scope.row.request_type == '2' ? scope.row.change_amt : scope.row.item_price)}} 
                    </template>
                  </el-table-column>
                  <el-table-column
                    :resizable="false" 
                    width="60px">
                  </el-table-column>
                </el-table>
              </template>
            </el-table-column>
            <el-table-column
              :formatter="idFormat"
              prop="request_id"
              label="资产业务号"
              :show-overflow-tooltip="true"
              :resizable="false"
              >
            </el-table-column>
            <el-table-column
              :formatter="typeFormat"
              prop="request_typeCN"
              label="业务类型"
              :show-overflow-tooltip="true"
              :resizable="false"
              width="200px">
            </el-table-column>
            <el-table-column
              prop="lineTotalAmt"
              label="总金额"
              :show-overflow-tooltip="true"
              :resizable="false"
              width="180px"
              align="right">
              <template slot-scope="scope">
                {{scope.row.lineTotalAmt}} 
              </template>
            </el-table-column>
            <el-table-column
              label="操作"
              v-if="editable === 'T'"
              align="center"
              :resizable="false"
              width="60">
              <template slot-scope="scope">
                <el-button size="mini" class="btn_noboder" @click="deleteAssetBsiInfo(scope.row,event)">
                  <i class="el-icon-delete pointer" title="删除"></i>
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </template>
      </div> 
            <expense-apply-asetwin-comp v-if="isShowWindow" :isShowWindow.sync="isShowWindow" @closeWindow="closeWindow()" :assetSingle="false"></expense-apply-asetwin-comp>       
        <el-divider v-if="divider"></el-divider>
    </div>
    `,
    props: {
        editable: {},
        divider: {
            type: Boolean,
            default: true
        },
    },
    components: {
        'app-area-title': AppAreaTitle,
        'expense-apply-asetwin-comp': ExpenseApplyAsetwinCom,
    },
    data() {
        return {
            tableData: [],
            tableDataLoading: false,
            asetReqIds: "",       //这个就是新添加选中数据的所有的项目的id号字符串
            asetReqIdsArr: [],      //资产信息的所有的项目号
            asetTotalAmt: 0.0,     //资产信息的总金额
            vApplyId:'',           // 业务单内存标识码
            isShowWindow: false,   //添加弹窗
            dataText: "暂无数据",    // 空数据文字
            table_empty_img: "table_empty_img",  // 空数据样式
        };
    },
    created() {
        this.aset_appload()
        console.log(this.editable, 'editable');
    },
    mounted() {
        this.$bus.$on("transRealReqsaData", (data) => {
            //如果assetSingle为true的情况，这里是判断选择的数据是否为空，不为空就清除原来的选择的资产，然后把选择的资产放进去
            // if(this.assetSingle===true&&data.length!==0){
            //     this.asetReqIds="";
            //     this.asetReqIdsArr=[];
            // }
            // this.realAsetReqsa = data;
            let localReqIds = "";
            let localTotalAmt = "0";
            data.forEach((item) => {
                // collect AsetReqIds
                localReqIds += item.request_id + ",";
                // collect AsetTotalAmt
                localTotalAmt = this.sumNum(localTotalAmt, parseFloat(item.totalAmt || "0"))
                localTotalAmt += parseFloat(item.totalAmt || "0");
            });
            //这里改成三层判断否则在不添加数据的时候会导致asetReqIds这个字符串多一个逗号
            if(this.asetReqIds!==""&&localReqIds!==""){
                this.asetReqIds = this.asetReqIds+","+localReqIds.slice(0, localReqIds.lastIndexOf(","));
            }else if(this.asetReqIds!=="") {

            } else{
                this.asetReqIds = localReqIds.slice(0, localReqIds.lastIndexOf(","));
            }

            // this.asetTotalAmt = localTotalAmt;
            // 保存资产信息
            this.saveAsetReqsa(() => {
                // 重新加载页面
                this.aset_appload(()=>{
                this.save();
                });

            });
        })        
    },
    methods: {
        // 加载组件信息函数名固定为load
        load() {
            console.log('load');
            this.aset_appload()
        },
        // 保存组件信息函数名固定为save(如果有)
        save() {
            console.log('save');
        },
        // 告诉父组件需要刷新，写法固定
        callParentFunc() {
            this.$emit("re-load", "");
        },
        saveAsetReqsa(callback){
            axios({
                method: "post", url: "/ExpenseApplyUInsV2",
                data: {
                ajax: true, act: "aset_save", reqIds: this.asetReqIds, vApplyId:this.vApplyId,
                },
                // loading: {target: ".area_busis"}
            }).then(response => {
                let resp = response.data;
                if(resp.success){
                callback && callback();
                }else {
                Valert({msg: resp.message});
                }
            }).catch(function (error) {
                Valert({msg: resp.message});
            })
        },
        aset_appload() {
            axios({
                method: 'post', url: '/ExpenseApplyUInsV2',
                data: {
                    ajax: true, act: 'aset_appload',
                },
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    this.tableData = res.objectMap.asetReqs
                    this.vApplyId = res.objectMap.vApplyId || "";
                    let localTotalAmt = "0";
                    let localAsetReqIds = [];                    
                    this.tableData.forEach((item) => {
                        localAsetReqIds.push(item.request_id);
                        let assetDetail = "";
                        let lineTotalAmt = "0";
                        item._prop.dtls.forEach((itemi) => {
                        if(item.request_type == "2"){
                            lineTotalAmt = this.sumNum(lineTotalAmt, parseFloat(itemi.change_amt || "0"));
                        } else {
                            lineTotalAmt = this.sumNum(lineTotalAmt, parseFloat(itemi.item_amt || "0"));
                        }
                        assetDetail += (itemi.item_name + "*" + itemi.item_ord) + ",";
                        itemi.request_type = item.request_type;
                        });
                        item.lineTotalAmt = formatCurrency(lineTotalAmt,2);
                        localTotalAmt = this.sumNum(localTotalAmt, parseFloat(lineTotalAmt || "0"));
                        item.assetDetail = assetDetail.substring(0, assetDetail.lastIndexOf(','));
                        if(item.assetDetail.length > 60){
                        item.assetDetail = item.assetDetail.slice(0, 61) + "...";
                        }
                    });
                    this.asetTotalAmt = localTotalAmt;                    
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
        sumNum(num01, num02) {
            const num1Digits = (num01.toString().split(".")[1]||'').length;
            const num2Digits = (num02.toString().split(".")[1]||'').length;
            const baseNum = Math.pow(10, Math.max(num1Digits,num2Digits));
            return (num01 * baseNum + num02 * baseNum) / baseNum;
        },        
        clearAsetData(){
            this.delAsset(() => {
                this.aset_appload();
                this.asetTotalAmt = 0.0;
            });
        },
        openRow(row, column, event){
            if(column.label!=='操作'){
                this.$refs.table.toggleRowExpansion(row)
            }
        },        
        idFormat(row, col, val, idx){
            return "资产业务号: "+val
        }, 
        typeFormat(row, col, val, idx){
            return "业务类型: "+val
        }, 
        closeWindow: function(){
            this.isShowWindow = false;
        },                      

        delAsset(callback){
            let _this = this;
            axios({
                method: 'post', url: '/ExpenseApplyUInsV2',
                data: {
                ajax: true, act: 'aset_save', reqIds: '', vApplyId:this.vApplyId,
                },
            }).then(response => {
                let resp = response.data;
                if(resp.success){
                callback && callback();
                }else{
                Valert({msg: resp.message});
                }
            }).catch(function (error) {
                Valert({msg: error});
            });
        }, 
        deleteAssetBsiInfo: function(row,event){
            //获取当前点击的删除键（防止连续点击）
            event.path=event.path||event.composedPath();
            this.button=event.path[2];
            this.button.disabled=true;
            this.removeByValue(this.asetReqIdsArr,row.request_id);
            this.asetReqIds = this.asetReqIdsArr.join();
            this.saveAsetReqsa(() => {
                // 重新加载页面
                this.aset_appload(()=>{
                this.save();
                })
            });
        },
        removeByValue: function(arr, val){
            for(let i = 0; i < arr.length; i++){
                if(arr[i] === val){
                arr.splice(i, 1);
                break;
                }
            }
        },                
        save(callback){
            let _this=this;
            if(!_this.reqSaveObj.status){
                _this.reqSaveObj.dataNotSend = true;
                _this.reqSaveObj.isNeedRefresh = true;
                // this.$bus.$emit("submitError");
                return false;
            }
            _this.reqSaveObj.status = false;
            _this.reqSaveObj.dataNotSend = false;
            _this.reqSaveObj.isNeedRefresh = true;
            //这里要将asetInputArr和curBusiForm合并在提交
            let objs={};
            for (let i = 0; i < this.asetInputArr.length; i++) {
                objs=Object.assign(objs,this.asetInputArr[i])
            }
            objs=Object.assign(objs,this.curBusiForm);
            //提交之前都要处理一下数据中的金额数据
            for (let i = 0; i < Object.keys(objs).length; i++) {
                if(Object.keys(objs)[i].slice(0,3)==="amt"){
                objs[Object.keys(objs)[i]]=toNum(objs[Object.keys(objs)[i]]);
                }
            }
            axios({
                method: "post", url: "/ExpenseApply",
                data: {
                ajax: true, act: "busi_save", formDatas: JSON.stringify(objs), vApplyId:this.vApplyId,
                },
            }).then(response => {
                let resp = response.data;
                if(resp.success){
                // payInit
                this.carSave(callback);
                }else{
                // this.$bus.$emit("submitError");
                Valert({msg: resp.message});
                // 恢复可保存状态
                setTimeout(() => {
                    _this.reqSaveObj.status = true;
                    if(_this.reqSaveObj.dataNotSend){
                    _this.save(() => {
                        _this.$bus.$emit("refreshBusi", "busi");
                    });
                    }else{
                    _this.reqSaveObj.isNeedRefresh = false;
                    }
                }, 1000);
                }
            }).catch((error)=>{
                // this.$bus.$emit("submitError");
                Valert({msg:error})
            }).finally(()=>{
                for (let i = 0; i < Object.keys(objs).length; i++) {
                if(Object.keys(objs)[i].slice(0,3)==="amt"){
                    objs[Object.keys(objs)[i]]=formatCurrency(objs[Object.keys(objs)[i]],2);
                }
                }
            });
        },
        carSave: function (callback) {
        //这里要将asetInputArr和curBusiForm合并在提交
        let objs={};
        let excCodes = "";
        for (let i = 0; i < this.asetInputArr.length; i++) {
            objs=Object.assign(objs,this.asetInputArr[i])
        }
        objs=Object.assign(objs,this.curBusiForm);
        //提交之前都要处理一下数据中的金额数据
        for (let i = 0; i < Object.keys(objs).length; i++) {
            if(Object.keys(objs)[i].slice(0,3)==="amt"){
            objs[Object.keys(objs)[i]]=toNum(objs[Object.keys(objs)[i]]);
            excCodes += Object.keys(objs)[i].substring(3)+ ",";
            }
        }
        const busiCodes = {busiCodes: excCodes};
        axios({
            method: 'post', url: '/ExpenseApply',
            data: {
            ajax: true, act: 'car_save', formDatas: JSON.stringify(Object.assign(objs, busiCodes)), vApplyId:this.vApplyId,
            },
            loading:{ target:".form_car"}
        }).then(response => {
            let resp = response.data;
            if(resp.success){
            callback && callback();
            }else{
            //   this.$bus.$emit("submitError");
            Valert({msg: resp.message});
            }
            // 恢复可保存状态
            setTimeout(() => {
            this.reqSaveObj.status = true;
            if(this.reqSaveObj.dataNotSend){
                this.save(() => {
                this.$bus.$emit("refreshBusi", "busi");
                });
            }else{
                this.reqSaveObj.isNeedRefresh = false;
            }
            }, 1000);
        }).catch((error)=>{
            // this.$bus.$emit("submitError");
            Valert({msg: error});
        });
        },               
    },
    // ins-def-2002.js，在 InsDef2002 组件的 methods: { 之前插入
  filters: {
    formatNumber(value, valueSymbol){
      if(value===""||typeof value==="undefined"){
        return valueSymbol+"0.00"
      }
      let balance = Intl.NumberFormat().format(value);
      if (!/\./.test(balance)) {
        balance += '.00'
      }
      if(balance.split(".")[1].length === 1){
        balance += '0'
      }
      if(valueSymbol === ""){
        return balance;
      }
      return valueSymbol + balance;
    },
  },
};


