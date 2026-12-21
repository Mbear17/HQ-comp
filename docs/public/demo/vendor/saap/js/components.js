/**
 * 判断功能类型
 */
//借款
function isApptype_10(typeCode){
  return typeCode >= 10 && typeCode <= 14;
};
//国内差旅费、普通版
function isApptype_20(typeCode){
  if(",20,23,24,".indexOf(","+typeCode+",") > -1){
    return true;
  }
  return false;
};
//国内差旅费、复杂版
function isApptype_21(typeCode){
  if(",21,22,".indexOf(","+typeCode+",") > -1){
    return true;
  }
  return false;
};
//国际差旅费
function isApptype_25(typeCode){
  return typeCode >= 25 && typeCode <= 29;
};
//日常报销
function isApptype_30(typeCode){
  return typeCode == 30 || typeCode == 33 || typeCode == 34;
};
//公务卡接待审批
function isApptype_31(typeCode){
  return typeCode == 31;
};
//公务卡接待审批
function isApptype_32(typeCode){
  return typeCode == 32;
};
//资产报账
function isApptype_35(typeCode){
  return typeCode >= 35 && typeCode <= 39;
};
//劳酬
function isApptype_50(typeCode){
  return typeCode == 50;
};
//劳酬
function isApptype_51(typeCode){
  return typeCode == 51;
};
//经费收入
function isApptype_60(typeCode){
  return typeCode >= 60 && typeCode <= 64;
};
//科研经费结转
function isApptype_1191(typeCode){
  return typeCode == 1191;
};
function toNum(value){
  let arr=value.toString().split("")
  for (let i = 0; i < arr.length; i++) {
    if(arr[i]===","){
      arr.splice(i,1)
      i=0;
    }
  }
  return (arr.join(""))
};
function copy(obj){
  if(typeof obj==="object"){
    let object={};
    object=JSON.parse(JSON.stringify(obj));
    return object
  }
};
//将时间格式字符串转换成yy-MM-dd格式
function dateFormat(val) {
  if(val===""||val===undefined){
    return val
  }
  let date = new Date(val),
      year = date.getFullYear(),
      month = date.getMonth() + 1,
      strDate = date.getDate();
  if (month < 10) month = `0${month}`;
  if (strDate < 10) strDate = `0${strDate}`;
  return `${year}-${month}-${strDate}`
}
//计算两个日期之间的天数差（endDate - startDate），支持 yyyy-MM-dd、yyyy/MM/dd、yyyy-MM-dd HH:mm:ss 等格式；任一日期无法解析时返回 null
function dateDiffDays(startDate, endDate) {
  function parseDay(val) {
    if (val === undefined || val === null || val === '') return null;
    let matched = String(val).match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
    if (matched) return new Date(Number(matched[1]), Number(matched[2]) - 1, Number(matched[3]));
    let date = new Date(val);
    if (isNaN(date.getTime())) return null;
    date.setHours(0, 0, 0, 0);
    return date;
  }
  let start = parseDay(startDate),
      end = parseDay(endDate);
  if (start === null || end === null) return null;
  //用 Math.round 而非 Math.floor，避免夏令时 23/25 小时造成的偏差
  return Math.round((end - start) / 86400000);
}
//自定义promise.prototype.finally函数，兼容旧版本浏览器
if(Promise.prototype.finally === undefined){
  Promise.prototype.finally = function (callback) {
    let P = this.constructor
    return this.then(
        value  => P.resolve(callback()).then(() => value),
        reason => P.resolve(callback()).then(() => { throw reason })
    )
  }
}
//obj是挂在vue上的对象变量名，col是obj对象的字段,index用来判断是否是数组元素,that是组件本身的vue对象
//金额聚焦将格式还原
function restore(that,obj,col,index) {
  let str='';
  if(index!==undefined&&index!==''){
    if(col===undefined||col===''){
      str=that[obj][index]||''
    }else{
      str=that[obj][index][col]||''
    }
  }else{
    if(col===undefined||col===''){
      str=that[obj]||'';
    }else{
      str=that[obj][col]||'';
    }
  }
  if (str !== undefined||str!=='') {
    str = formatDouble(str);
    if (str === 0) {
      str = "";
    }
    that.buffer = str;
  }
  if(index!==undefined&&index!==''){
    if(col===undefined||col===''){
      that[obj][index]=str
    }else{
      that[obj][index][col]=str
    }
  }else{
    if(col===undefined||col===''){
      that[obj]=str;
    }else{
      that[obj][col]=str;
    }
  }
};
//失焦将金额格式化
function format(that,obj,col,index) {
  let str='';
  if(index!==undefined&&index!==''){
    if(col===undefined||col===''){
      str=that[obj][index]||''
    }else{
      str=that[obj][index][col]||''
    }
  }else{
    if(col===undefined||col===''){
      str=that[obj]||'';
    }else{
      str=that[obj][col]||'';
    }
  }
  if (str !== undefined||str!=='') {
    if (str !== '') {
      str = formatCurrency(Number(str), 2)
    }
  }
  if(index!==undefined&&index!==''){
    if(col===undefined||col===''){
      that[obj][index]=str
    }else{
      that[obj][index][col]=str
    }
  }else{
    if(col===undefined||col===''){
      that[obj]=str;
    }else{
      that[obj][col]=str;
    }
  }
};
//输入数字检查
function check(that,obj,col,index) {
  let str='';
  if(index!==undefined&&index!==''){
    if(col===undefined||col===''){
      str=that[obj][index]||''
    }else{
      str=that[obj][index][col]||''
    }
  }else{
    if(col===undefined||col===''){
      str=that[obj]||'';
    }else{
      str=that[obj][col]||'';
    }
  }
  str = toNum(str);
  let percent = 0;
  let percent1 = 0;
  let values = str.toString().split("");
  for (let i = 0; i < values.length; i++) {
    if (values[i] === '-') {
      percent1++
    }
    if (values[i] === '.') {
      percent++
    }
  }
  //正则判断表达式
  let pattern = /([^0-9.])|(^-[^0-9])|([.-]{2})|(\S+-+)|(\d{13})/;
  let string = str.toString();
  if (pattern.test(string) || percent1 > 1 || percent > 1) {
    str = that.buffer;
  }
  that.buffer = str;
  if(index!==undefined&&index!==''){
    if(col===undefined||col===''){
      that[obj][index]=str
    }else{
      that[obj][index][col]=str
    }
  }else{
    if(col===undefined||col===''){
      that[obj]=str;
    }else{
      that[obj][col]=str;
    }
  }
};
function monFormat(row, col, val, idx){
  return formatCurrency(val)+'元';
};
//confirm弹窗(封装好的会取消的时候会跳一个提示)
function Vconfirm(obj) {
  let msg = obj.msg;                      //报错信息
  let title = obj.title || '';            //标题
  let type = obj.type || '';              //类型
  let callback = obj.callback;            //回调参数
  let cancelCallback = obj.cancelCallback;//取消回调参数
  let distinguishCancelAndClose= obj.distinguishCancelAndClose||false;//取消和关闭分开
  let confirmText = obj.confirmText || '确定';
  let cancelText = obj.cancelText || '取消';
  //
  Vue.prototype.$confirm(msg, title, {
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
    distinguishCancelAndClose:distinguishCancelAndClose,
    type: type
  }).then(() => {
    callback && callback();
  }).catch((action) => {
    if(action==='cancel'){
      cancelCallback&&cancelCallback();
    }
  });
};
/**
 * @return {number}
 * 获取字符串长度中文长度是2
 */
function getLength(str) {
  let realLength = 0;
  let len = str.length;
  let charCode = -1;
  for (let i = 0; i < len; i++) {
    charCode = str.charCodeAt(i);
    if (charCode >= 0 && charCode <= 128) realLength += 1;
    else realLength += 2;
  }
  return realLength;
}
/**
 * 超出num长度的字符串转化为...
 * */
function getStr(str,num) {
  let realLength = 0;
  let len = str.length;
  let charCode = -1;
  for (let i = 0; i < len; i++) {
    charCode = str.charCodeAt(i);
    if (charCode >= 0 && charCode <= 128) realLength += 1;
    else realLength += 2;
    if (realLength > num) {
      str = str.substring(0, i - 1) + '...';
      break;
    }
  }
  return str;
}
// 写入document
function addScript(url){
  document.write("<script type='text/javascript' src="+url +'?v=' + Date.now() +"></script>");
}

//格式化数字
function valFormat(val) {
  let str = String(val)
  const hasLetter = /[a-zA-Z]/.test(str);
  if (hasLetter) {
    return '0.00';
  }
  let dotCount = 0;
  let pureNumStr = '';
  for (const char of str) {
    if (char === '.') {
      if (dotCount === 0) {
        // 第一个小数点保留
        pureNumStr += char;
        dotCount++;
      }
      // 后续小数点跳过
    } else if (!isNaN(Number(char))) {
      // 只保留数字字符（过滤其他非数字/非小数点字符）
      pureNumStr += char;
    }
  }
  if (pureNumStr === '.' || pureNumStr === '') {
    return '0.00';
  }
  const num = Number(pureNumStr);
  // 处理NaN（理论上前面已过滤，兜底）
  if (isNaN(num)) {
    return '0.00';
  }
  return num.toFixed(2);
}

//金额转中文大写（简化版，覆盖常见整数/两位小数）
function numToChinese(n) {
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

//报错提醒
function alertErrorInfo(msg, time = 2000, onClose) {
  Vwarning({
      duration: time,
      showClose: true,
      offset: 150,
      type: 'error',
      msg,
      onClose
  });
}

//成功提醒
function alerSuccessInfo(msg, time = 2000, onClose) {
  Vwarning({ msg, type: 'success', offset: 150, duration: time, onClose})
}
//重写Vwarning带上onClose
//warning提示
function Vwarning(obj) {
  let type = obj.type || "error";         //类型
  let msg = obj.msg;                      //报错信息
  let duration = obj.duration || 5000;    //存在时间
  let offset = obj.offset || 150;         //距离顶部高度
  let showClose = obj.showClose || true;  //是否有关闭
  let onClose = obj.onClose; // 消息结束的回调
  //
  Vue.prototype.$message({
    duration: duration,
    offset: offset,
    showClose: showClose,
    type: type,
    message: msg,
    onClose
  });
}
  // 更新页面中unit_code
  function loadUnitCode(_this, callback){
    // 获取学校unit_code
    loadSysInfo(sysInfo => {
      _this.UnitCode = sysInfo.unit_code
      callback&&callback()
    })
  }

// 附件列表组件
  const EdocList = {
    template:`
    <el-dialog
      @close="closeEdoc"
      title="附件列表"
      :visible.sync="edoc_show"
      :close-on-click-modal="false"
      class="w_center"
      custom-class="edoc_dialog"
      width="500px">
      <template v-if="files.length !== 0">
            <div class="dialogNotice">
              <span>您可以点击附件下载进行查看。</span>
            </div>
            <div v-for="(file,index) in files" class="mb10 file_line_container" :style="{'height':'30px','line-height':'30px'}">
              <div class="index disib tc" :style="{'width':'30px', 'border':'1px solid #dcdfe6'}">{{index + 1}}</div>
              <div class="file_name_container disib ml10 tl" :style="{'width':'345px', 'border':'1px solid #dcdfe6', 'padding-left':'20px', 'vertical-align':'middle'}">
                <i class="pr attachment mr10" :style="{'top':'3px'}"></i>
                <div class="disib file_name_noext" :style="{'height':'20px', 'line-height':'20px'}">
                  <div class="disib" :style="{'max-width':'274px','overflow':'hidden','white-space': 'nowrap', 'text-overflow':'ellipsis', 'vertical-align':'middle'}">
                    <span class="file_name">{{getFileName(file)}}</span>
                  </div>
                  <span class="file_name_ext" :style="{'width':'40px'}">{{file.ori_fileext}}</span>
                </div>
              </div>
              <div class="dl_icon disib ml10 tc" :style="{'width':'30px', 'border':'1px solid #dcdfe6'}">
                  <el-tooltip content="下载" placement="bottom" effect="light">
                    <el-button size="mini" class="setting_btn btn_noboder" icon="el-icon-download btn_img_icon" @click="download(file)"></el-button>
                  </el-tooltip>
              </div>
            </div>
            <span slot="footer" class="dialog-footer">
              <el-button type="primary" size="medium" @click="closeEdoc" plain round>确 定</el-button>
            </span>
      </template>
      <template v-else>
        <div>无附件</div>
      </template>
    </el-dialog>
  `,
    data(){
        return {
          edoc_show:false,
          files:[], // 附件列表
          from:'', // 是谁调用了附件列表组件
        };
    },
    created() {
      this.$bus.$on("EdocListVisible",  row => {
        if(row){
          const applyId = row.apply_id||''
          this.from = row.from || ''
          this.edoc_show = true
          this.loadEdocs(applyId)
        }
      })
    },
    mounted(){
    },
    destroyed(){
    },
    methods: {
      closeEdoc(){
        this.edoc_show = false
        const fromHistory = this.from === 'history'
        this.$bus.$emit("ApplyBlockDetailReopen", fromHistory)
      },
      loadEdocs(applyId) {
        axios({
            method: "post", url: "/ExpenseSolution",
            data: {
                ajax: true, act: "loadEdocs", applyId,
            },
            //loading:{ target:".xxxx"}
        }).then((response) => {
            let resp = response.data;
            if (resp.success) {
              const isEdocFile = resp.objectMap.isEdocFile || false
              let files = []
              if(isEdocFile){
                const fileMap = resp.objectMap.fileMap || {}
                const keys = Object.keys(fileMap)
                if(keys.length !== 0){
                  for(const k in keys){
                    files = files.concat(fileMap[keys[k]])
                  }
                }
              }
              this.files = files
                //this.fileList = resp.objectMap.files||[];
                // if(resp.objectMap.imgPaths.length != 0){
                //     resp.objectMap.imgPaths.forEach((item,index)=>{
                //         index=index*1+1
                //         this.fileList.push({ori_filename:'申请单'+index+'.png',src:item,ori_fileext:'***'});
                //     })
                //     this.imgSrc = resp.objectMap.imgPaths[0]
                //     this.srcList = []
                //     this.srcList.push(resp.objectMap.imgPaths[0])
                // }
                // if(resp.objectMap.files.length){
                //     resp.objectMap.files.forEach((item,index)=>{
                //         this.fileList.push(item);
                //     })
                // }
                // callback && callback()
            } else {
                Valert({
                    msg: resp.message || resp.errmsg,
                });
            }
        }).catch((error) => {
            Valert({msg: error});
        });
    },
    // 下载附件的回调
    download(file) {
      const doc_id = file.doc_id
      const doc_ord = file.ord
      window.location.href = `/ExpenseSolution?act=downloadEdoc&resp=true&doc_id=${doc_id}&doc_ord=${doc_ord}`
    },
    getFileName(file){
      const fullName = file.ori_filename
      const ext = file.ori_fileext
      const index = fullName.indexOf(ext)
      return fullName.slice(0,index)
    }
    }
  };

  const OperationDialog = {
    template:`
    <div>
    <el-dialog
      destroy-on-close
      v-loading="loading"
      @close="closeOperation"
      :title="operation==='Refuse'?'退单':'挂单'"
      :visible.sync="operation_show"
      :close-on-click-modal="false"
      class="w_center"
      custom-class="operation_dialog"
      width="700px">
      <template>
            <div class="dialogNotice">
              <span>业务单号：{{row.apply_id}}{{row.apply_abst}}</span>
            </div>
            <template>
              <el-form ref="applyForm" class="applyForm" :model="operationData" label-width="auto">
                <el-form-item :label="operation==='Refuse' ? '退单原因：' : '挂单原因：'" v-if="Object.keys(reasonOptions).length !== 1 || operationData.msgtype">
<!--                  <el-select v-model="operationData.msgtype" placeholder="请选择" @change="reasonTypeChg($event)" style="width: 100%;">-->
<!--                    <el-option-->
<!--                      v-for="reasonType in Object.keys(reasonOptions)"-->
<!--                      :key="reasonType"-->
<!--                      :label="reasonType"-->
<!--                      :value="reasonType">-->
<!--                    </el-option>-->
<!--                  </el-select>-->
                    <div style="display: flex;">
                      <div class="border_theme mt10 mr10 flex_1" style="border-radius: 5px; min-height: 100px;">
                        <el-tag v-for="code in checkList" :key="code">{{ (Object.values(reasonOptions).flat().find(item => item.reason_code === code) || {}).reason_desc || code }}</el-tag>
                      </div>
                      <div>
                        <el-button type="primary" size="mini" @click="dialogVisible = true" plain round :disabled="Object.keys(reasonOptions).length === 0">选择</el-button>
                      </div>
                    </div>
                </el-form-item>
<!--                <el-form-item label="原因描述：">-->
<!--                    <el-select v-model="operationData.msgcode" placeholder="请选择" @change="reasonDescChg($event)" style="width: 100%;">-->
<!--                      <el-option-->
<!--                              v-for="reasonDesc in reasonOptions[operationData.msgtype]"-->
<!--                              :key="reasonDesc.reason_code"-->
<!--                              :label="reasonDesc.reason_desc"-->
<!--                              :value="reasonDesc.reason_code">-->
<!--                      </el-option>-->
<!--                    </el-select>-->
<!--                      &lt;!&ndash;占空&ndash;&gt;-->
<!--                      <div v-if="!showSelect">&nbsp;&nbsp;</div>-->
<!--                      <div v-if="showSelect">-->
<!--                        <el-input type="textarea" maxlength="100" v-model="operationData.msgdesc" placeholder="请输入原因描述(最多50个汉字或100个字符)" v-if="operationData.msgcode.split('-')[1] == '99'" @input="$forceUpdate()"></el-input>-->
<!--                      </div>-->
<!--                </el-form-item>-->
                <el-form-item label="发送消息：">
                  <el-radio-group v-model="operationData.isSend" @change="$forceUpdate()">
                    <el-radio :label="'1'" :disabled="radioDisabled">是</el-radio>
                    <el-radio :label="'0'">否</el-radio>
                  </el-radio-group>
                </el-form-item>
                <template v-if="operationData.isSend === '1'">
                  <!-- <el-form-item label="消息参数：">
                    <el-input
                      type="textarea"
                      :autosize="{ minRows: 2}"
                      v-model="operationData.content"
                      placeholder="请输入内容">
                    </el-input>
                  </el-form-item> -->
                  <el-form-item label="短信内容：" v-if="msgpEditFlag">
                    <el-input
                      type="textarea"
                      :autosize="{ minRows: 2}"
                      v-model="operationData.content"
                      placeholder="请输入内容">
                    </el-input>
                  </el-form-item>
                  <div class="msgContainer" v-if="!msgpEditFlag">
                    消息预览：
                    <div class="msgTxt">
                      {{msgTxt(msgpMap, operation)}}
                    </div>
                  </div>
                </template>
              </el-form>
            </template>
            <span slot="footer" class="dialog-footer">
              <el-button type="primary" size="medium" @click="confirmOperation(operation, operationData, row, selectedItems, checkList)" plain round>确 定</el-button>
            </span>
      </template>
    </el-dialog>
    <el-dialog
                    :title="operation==='Refuse' ? '请选择退单原因：' : '请选择挂单原因：'"
                    :visible.sync="dialogVisible"
                    :close-on-click-modal="false"
                    :show-close="false"
                    width="970px"
                    class="w_center">
              <el-alert
                      style="color: #30679f; background-color: #F2F6FA;"
                      type="warning"
                      show-icon
                      :closable="false">
                <template slot="title">
                  当前已选择 {{ checkList.length }} 个原因：
                  <span v-show="checkList" v-for="code in checkList" :key="code">{{ (Object.values(reasonOptions).flat().find(item => item.reason_code === code) || {}).reason_desc || code }}，</span>
                </template>
              </el-alert>
              <el-form class="mt10" :inline="true" label-position="left" :model="searchForm" size="small" @submit.native.prevent>
                <el-form-item label="关键字搜索:">
                  <el-input placeholder="请输入关键字搜索挂单原因" clearable v-model="searchForm.vague" style="width: 350px;"></el-input>
                </el-form-item>
                <el-form-item>
                  <span class="tips">
                    <i class="el-icon-warning-outline"></i>
                    匹配的选项会高亮显示
                  </span>
                </el-form-item>
              </el-form>
              <div class="border_theme pt10 pb10" style="border-radius: 5px; max-height: 350px; overflow-y: auto;">
                <div v-for="reasonType in Object.keys(reasonOptions)" :key="reasonType">
                  <small-title>{{ reasonType }}</small-title>
                  <el-checkbox-group v-model="checkList" class="pl10" @change="handleCheckChange">
                    <el-checkbox
                            v-for="reasonDesc in reasonOptions[reasonType]"
                            :key="reasonDesc.reason_code"
                            :label="reasonDesc.reason_code"
                            :class="{ match: isMatch(reasonDesc.reason_desc) }"
                            style="width: calc(20% - 30px); margin-bottom: 10px;"
                    >
                      <span v-if="reasonDesc.reason_code.slice(-2) === '99' && checkList.includes(reasonDesc.reason_code)">
                        <el-input placeholder="请输入" size="mini" v-model="reasonDesc.reason_desc"></el-input>
                      </span>
                      <span v-else>{{ reasonDesc.reason_desc }}</span>
                    </el-checkbox>
                  </el-checkbox-group>
                </div>
              </div>
        
              <span slot="footer" class="dialog-footer">
                <el-button type="primary" size="medium" @click="dialogVisible = false" plain round>确认</el-button>
              </span>
            </el-dialog>
    </div>
  `,
    // props:['apply_id'],
    components: {
      "small-title": smallTitle,
    },
    data(){
        return {
          operation_show:false,
          operationData:{
            msgcode:'',         // 业务单reasonCode
            msgtype:'',         // 选中的reason
            msgdesc:'',         // 对应reason下的具体描述
            isSend: '0',        // 是否发送短信的radio, 同时发给后端, 默认为否
            content:'',         // 自定义短信模板内容
          },
          msgpMap:{},
          msgpEditFlag:false,
          row:{},
          operation:'',
          showSelect:false,
          loading:false,
          reasonOptions:{}, // 原因
          radioDisabled:true,
          dialogVisible: false,
          searchForm: {
            vague: ''
          },
          checkList: [],
          selectedItems: [], // 存放【已选完整对象】的数组
        };
    },
    created() {
      this.$bus.$on("OperationVisible",  obj => {
        if(Object.getOwnPropertyNames(obj).length !== 0){
          this.operation = obj.operation
          this.operationData = deepclone(obj.data || 
            {            
            msgcode:'',         
            msgtype:'',         
            msgdesc:'',         
            isSend: '0',        
            content:'',})
          this.row = obj.row || {}
          this.checkList = obj.row.checkList || []
          this.operation_show = true
          this.addinit(this.row.apply_id)
        }
      })
    },
    mounted(){
    },
    destroyed(){
    },
    methods: {
      handleCheckChange() {
        for (let type in this.reasonOptions) {
          this.reasonOptions[type].forEach(item => {
            // 只处理尾号 99
            if (item.reason_code.slice(-2) === '99') {
              // 第一次勾选时：保存原始值 + 清空 desc
              if (!item.originalValue) {
                item.originalValue = item.reason_desc;
              }

              // 勾选 → 清空 desc
              if (this.checkList.includes(item.reason_code)) {
                item.reason_desc = '';
              }
              // 取消勾选 → 恢复原始值
              else {
                item.reason_desc = item.originalValue;
              }
            }
          });
        }
        // 清空数组
        this.selectedItems = []
        // 遍历所有选项，把已选中的完整对象 push 进去
        for (const type in this.reasonOptions) {
          this.reasonOptions[type].forEach(item => {
            // 如果当前 item 的描述在 checkList 里，就是已选中
            if (this.checkList.includes(item.reason_code)) {
              this.selectedItems.push(item)
            }
          })
        }
      },
      isMatch(desc) {
        if (!this.searchForm.vague) return false;
        // 不区分大小写匹配
        return desc.toLowerCase().includes(this.searchForm.vague.toLowerCase());
      },
      closeOperation(){
        this.checkList = [];
        this.operation_show = false
      },
      // 获取原因、短信等备选数据
      addinit(applyId){
        this.loading = true;
        axios({
          method: 'post', url: '/ExpenseBlocked',
          data: {
            ajax: true, act: 'addinit', tpl_srctype: this.operation, applyId
          },
        }).then(response => {
          let resp = response.data;
          this.loading = false;
          if(resp.success){
            const objectMap = resp.objectMap || {};
            // 原因分类和原因描述备选, 其中原因分类为属性, 属性对应的值是该分类下的描述备选
            this.reasonOptions = objectMap.reasons || {};
            // 获取短信模板备选
            this.msgpMap = objectMap.msgpMap || {};
            // 是否开启短信
            // 每次打开弹窗都先按后端默认重置, 避免切换操作(如收单->挂单)后沿用上一次的radio状态
            this.radioDisabled = true;
            this.operationData.isSend = '0';
            for(let key in this.msgpMap){
              if(key === this.operation && this.msgpMap[this.operation]._prop){
                // this.$set(this.msgpMap[this.operation]._prop, 'start', 'T')
                if(this.msgpMap[this.operation]._prop.start === 'T'){
                  this.operationData.isSend = '1';
                  this.radioDisabled = false;
                }
              }
            }
            // 是否显示短信内容, 如果显示短信内容则可以手动修改短信模板为任意内容
            this.msgpEditFlag = objectMap.msgpEditFlag || false
          }else {
            Valert({msg:resp.message});
          }
        }).catch(function (error) {
          this.loading = false;
          Valert({msg: error});
        })
      },
      // 原因描述切换的回调, 对应短信模板的内容调整
      reasonDescChg(val){
        // 短信模板随着原因描述切换
        // 找到这条原因描述对象
        const reasonDescItem = this.reasonOptions[this.operationData.msgtype].find(({reason_code}) => val === reason_code)
        // 将reason_desc赋值给applyForm的msgdesc(select绑定的是msgcode), 并初始化赋值给短信参数content
        this.operationData.msgdesc = reasonDescItem.reason_desc;
        if(val.split('-')[1]==='99'){
          this.showSelect = true;
          this.operationData.msgdesc = ""
          // this.applyForm.content = this.applyForm.msgtype;
        }
        this.$forceUpdate()
        // this.msgTxt(this.msgpMap, this.operation)
      },
      // 原因分类切换的回调
      reasonTypeChg(val){
        // 如果只有一条原因描述，默认置该条
        let msgReason = this.reasonOptions[val];
        this.operationData.msgdesc = "";
        // 判断是否有留白区域【即showSelect为false】, 仅其他下面有手输才是
        const otherObj = msgReason.find(({reason_code}) => reason_code.split('-')[1] === '99')
        if(otherObj === undefined){
          // 当没有手输选项时, 不显示留白
          this.showSelect = true
        }else{
          // 仅有手输选项才显示留白
          this.showSelect = false
        }
        if(msgReason.length){
          this.operationData.msgcode = msgReason[0].reason_code;
          this.operationData.msgdesc = msgReason[0].reason_desc;
          if(this.operationData.msgcode.split('-')[1]==='99'){
            this.showSelect = true;
            this.operationData.msgdesc = ''
          }
        }else{
          this.operationData.msgcode = '';
        }
        // this.msgTxt(this.msgpMap, this.operation)
      },
      confirmOperation(operation, operationData, row, selectedItems, checkList){
          // 校验
          // if(!operationData.msgcode){
          //   return Valert({msg:'请先选择退挂单原因后操作！'})
          // }else if(!operationData.msgdesc){
          //   return Valert({msg:'请先选择或输入退挂单原因描述后操作！'})
          // }
          if (!selectedItems) {
            return Valert({msg:'请先选择退挂单原因后操作！'})
          }
         //将数据回传父组件
         this.$bus.$emit("OperationConfirm", {operation, operationData, row, selectedItems, checkList})
         this.closeOperation()
      },
      msgTxt(msgpMap, operation){
        if(msgpMap[operation]._prop.start === 'T'){
          const template = msgpMap[operation]._prop.text;
          const msgArr = template.split('##');
          if(msgArr.length !== 0){
            for(let j = 0; j < msgArr.length; j++){
              if(msgArr[j] === 'reason_type'){
                msgArr[j] = this.operationData.msgtype
              }else if(msgArr[j] === 'reason_desc'){
                if(this.operationData.msgtype !== ''){
                  if(this.operationData.msgcode.split('-')[1] !== '99'){
                    const msgObj = this.reasonOptions[this.operationData.msgtype].find(({reason_code}) => reason_code === this.operationData.msgcode)
                    msgArr[j] = msgObj !== undefined?msgObj.reason_desc:''
                  }else{
                    msgArr[j] = this.operationData.msgdesc
                  }
                } else if (this.checkList.length !== 0){
                  const msgdescs = this.checkList.map(code => {
                    const item = Object.values(this.reasonOptions).flat().find(i => i.reason_code === code)
                    return item?.reason_desc ?? ''
                  })
                  msgArr[j] = msgdescs.join('；')
                } else{
                  msgArr[j] = ''
                }
              }
            }
          }
          const str = msgArr.join('')
          this.operationData.content = str
          return str;
        }
      },
    },
    computed:{
      // msgTxt: function(){
      //   return function(msgpMap, activeOperation){
      //     if(msgpMap[activeOperation]){
      //       if(msgpMap[activeOperation]._prop.start === 'T'){
      //         const template = msgpMap[activeOperation]._prop.text || '';
      //         let str = ''
      //         if(template !== ''){
      //           const msgArr = template.split('##');
      //           if(msgArr.length !== 0){
      //             for(let j = 0; j < msgArr.length; j++){
      //               if(msgArr[j] === 'reason_type'){
      //                 msgArr[j] = this.operationData.msgtype
      //               }else if(msgArr[j] === 'reason_desc'){
      //                 if(this.operationData.msgtype){
      //                   if(this.operationData.msgcode.split('-')[1] !== '99'){
      //                     const msgObj = this.reasonOptions[this.operationData.msgtype].find(({reason_code}) => reason_code === this.operationData.msgcode)
      //                     msgArr[j] = msgObj !== undefined?msgObj.reason_desc:''
      //                   }else{
      //                     msgArr[j] = this.operationData.msgdesc
      //                   }
      //                 }else{
      //                   msgArr[j] = ''
      //                 }
      //               }
      //             }
      //           }
      //           str = msgArr.join('')
      //         }else{
      //           str = ''
      //         }
      //         this.operationData.content = str
      //         return str;
      //       }else{
      //         return ''
      //       }
      //     }
      //   }
      // },
    }
  };