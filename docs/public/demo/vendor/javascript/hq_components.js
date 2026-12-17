Vue.prototype.$bus = new Vue();

// 头部文件
//高校财务综合服务平台
const AppHeaderBar = {
  template:`
    <div class="header_bg" :class="class_type">
      <div class="header_main">
        <span  v-if="unit_code==='JLASTU'"><a @click="jumptoOld()" class="flex_center"><img :src="logoSrc" style="max-height: 70px" class="mr5"/><img src="/images1/sys_name.png" /></a></span>
        <span class="header_logo" v-else><a @click="goHome()"><img :src="logoSrc" /></a></span>
        <!--<span class="header_logout f18">{{ userName }} ｜ <a class="btn_toHome" href="/HomeInit?init=true" >首页</a>&#12288;</span>-->
        <span class="header_logout f16" v-if="sys_type != 'Overtime'">
        <a v-if="sys_type == 'HOME'" class="btn_set" @click="personMsg" >个人信息维护</a>{{ userName }} ｜
         <a class="btn_toHome" @click="unit_code==='JLASTU'?jumptoOld():goHome()">首页</a> ｜
          <a @click="delname" v-if="sys_type != 'ACC'">注销</a></span>
      </div>
    </div>
    `,
  props:['sys_type'],
  data() {
    return {
      class_type: "type01",
      logoSrc: '',
      userName: '',
      copyright: '',
      unit_code:'',
    };
  },
  created() {
    loadSysInfo( comJo => {
      this.logoSrc = "/images/" + comJo.unit_code + "/sys1.png";
      this.userName = comJo.user_name;
      this.unit_code = comJo.unit_code;
      localStorage.setItem('unit_code',this.unit_code);
      this.copyright =  comJo.copyright;
      this.$bus.$emit('appFooterBar', this.copyright); //通知组件刷新  页脚展示版权、学校
    });
  },
  mounted(){
  },
  methods: {
    // 跳转旧版
    jumptoOld(){
      window.location.href = "/HomeInit?Home_version=old";
    },
    //跳转到个人信息维护
    personMsg(){
      window.location.href = "/UserPersonal";
    },
    //回到首页
    goHome(){
      if(this.unit_code=='CUP'){
        window.location.href = "/Home";
      }else{
        window.location.href = "/HomeInit?init=true";
      }

    },
    //注销
    delname(){
      this.userName = '';
      window.location.href = "/Logout";
    },
  }
};
// 头部文件
const SaapHeaderBar = {
  template:`
   <app-header-bar sys_type="saap"></app-header-bar>
  `,
  components: {
    'app-header-bar': AppHeaderBar,
  },
  data() {

  },
  created() {

  },
  mounted(){
  },
  methods: {

  }
};
// 头部文件（其他通用版）
const AppHeaderBarType2 = {
  template:`
   <div class="header_bg type02" v-if="showHeader">
      <div class="header_main">
      <span>
        <span class="header_logo"><img :src="imgSrcLogo" style="width:70px;height:70px;"></a></span>
        <span class="header_title"><img :src="imgSrcSysname"/></span>
      </span>
       <span class="header_logout">
         <span>{{ userName }}，欢迎您！<span v-if="showHome">&#12288;｜&#12288;<a class="resp_sync" href="/HomeInit?init=true">首页</a>&#12288;｜&#12288;<a class="resp_sync" href="/Logout">注销</a></span></span><br/>
         <span v-if="unitCode==='JLUFE'" class="txt_danger f14"><i class="warning vb"></i>本系统为非涉密系统，严禁在本系统内加载、处理、传输涉密信息!</span>
       </span>
      </div>
    </div>
    `,
  data() {
    return {
      imgSrcLogo: '',
      imgSrcSysname: '',
      unitCode:'',
      userName: '',
      copyright: '',
      showHome:true,
      showHeader:true,
    };
  },
  created() {
    loadSysInfo( comJo => {
      this.imgSrcLogo = "/images1/" + comJo.unit_code + "/logo.png";
      this.imgSrcSysname = "/images1/sys_name.png";
      this.userName = comJo.user_name;
      this.copyright =  comJo.copyright;
      this.unitCode = comJo.unit_code;
      this.showHome = !comJo.hidHome;
      this.showHeader = !comJo.hide_header;
      this.$bus.$emit('appFooterBar', this.copyright); //通知组件刷新  页脚展示版权、学校
    });
  },
  mounted(){},
  methods: {},
};


const AppHeaderBarType3 = {
  template:`
   <div class="header_bg">
    <div class="header_main">
      <span class="header_logo" style="display: flex;align-items:center;gap: 10px;"><img :src="imgSrcLogo" style="width:70px;height:70px;"/><img :src="imgSrcSysname"/></span>
      <span class="header_logout" style="font-size:14px;">
         <span>{{ userName }}，欢迎您！<span v-if="showHome">&#12288;｜&#12288;<a class="resp_sync" href="/HomeInit?init=true">首页</a>&#12288;｜&#12288;<a class="resp_sync" href="/Logout">注销</a></span></span><br/>
         <span v-if="unitCode==='JLUFE'" class="txt_danger f14"><i class="warning vb"></i>本系统为非涉密系统，严禁在本系统内加载、处理、传输涉密信息!</span>
       </span>
    </div>
  </div>
    `,
  data() {
    return {
      imgSrcLogo: '',
      imgSrcSysname: '',
      unitCode:'',
      userName: '',
      copyright: '',
      showHome:true,
      showHeader:true,
    };
  },
  created() {
    loadSysInfo( comJo => {
      this.imgSrcLogo = "/images1/" + comJo.unit_code + "/logo.svg";
      this.imgSrcSysname = "/images1/sys_name.png";
      this.userName = comJo.user_name;
      this.copyright =  comJo.copyright;
      this.unitCode = comJo.unit_code;
      this.showHome = !comJo.hidHome;
      this.showHeader = !comJo.hide_header;
      this.$bus.$emit('appFooterBar', this.copyright); //通知组件刷新  页脚展示版权、学校
    });
  },
  mounted(){},
  methods: {},
};

/*头部文件（内网功能）*/
const AppHeaderBarInner = {
  template:`
   <div class="header_bg type02">
      <div class="header_main">
      <span>
        <span class="header_logo"><img :src="imgSrcLogo" style="width:70px;height:70px;"></a></span>
        <span class="header_title"><img :src="imgSrcSysname"/></span>
      </span>
       <span class="header_logout">
         {{ userName }}，欢迎您！<span>&#12288;｜&#12288;<a class="resp_sync" href="/ubpi/ubpi_home.jsp">首页</a></span>
       </span>
      </div>
    </div>
    `,
  data() {
    return {
      imgSrcLogo: '',
      imgSrcSysname: '',
      userName: '',
      copyright: '',
    };
  },
  created() {
    loadSysInfo( comJo => {
      this.imgSrcLogo = "/images1/" + comJo.unit_code + "/logo.png";
      this.imgSrcSysname = "/images/" + comJo.unit_code + "/system_name.png";
      this.userName = comJo.user_name;
      this.copyright =  comJo.copyright;
      this.$bus.$emit('appFooterBar', this.copyright); //通知组件刷新  页脚展示版权、学校
    });
  },
  mounted(){},
  methods: {},
};
// 主体内容
const AppMainArea = {
  template: `
    <div class="main"><slot></slot></div>
  `
};
// 功能名
const AppFuncName = {
  template: `
    <h2 class="func_name"><span class="func_name_block"><slot></slot></span></h2>
  `
};
// 功能名
const AppFuncNameBeta = {
  template: `
    <div class="area_page_title clearfix mb20">
      <div class="title_icon disib mr10"> 
        <i class="area_icon" :style="{'background-image': 'url('+ iconPath +')'}"></i>
      </div>
      <div class="title_main disib">
        <h2 class="page_title_name"><slot name="funcName"></slot></h2>
        <p class="page_desc"><i class="i_business_definition mr5"></i><slot name="explan"></slot></p>
      </div>
    </div>
  `,
  props:['iconImg'],
  data() {
    return {
      iconPath: "/images/icon/",
    };
  },
  created() {

  },
  //进入页面自动加载，dom渲染完成后加载
  mounted(){
    this.iconPath = this.iconPath + this.props[0];
  },
  methods: {
  }
};
// 标题
const AppAreaTitle = {
  template: `
    <h3 class="disib area_title color333"><slot></slot></h3>
  `
};
const smallTitle = {
  template: `
    <h3 class="disib area_title" style="color: #333; font-size: 18px; line-height: 18px;"><slot></slot></h3>
  `
};
// 标题2
const AppAreaTitleH2 = {
  template: `
    <h3 class="disib area_title color333" :style="{'font-size':'32px','line-height':'32px'}"><slot></slot></h3>
  `
};
// 内容
const AppAreaContent = {
  template: `
    <div class="area_content mt10"><slot></slot></div>
  `
};
// 页脚文件
const AppFooterBar = {
  template:`
    <div class="footer_bg" :class="class_type">
      <div class="footer_main">
        <span v-html="copyright"></span>
      </div>
    </div>
  `,
  data() {
    return {
      class_type: "type01",
      copyright: '',
    };
  },
  created() {

    this.$bus.$on("appFooterBar",
        (copyright) => {this.copyright = copyright});   //接收兄弟传值
  },
  methods: {
  }
};
/**** 通用方法 ****/
// 初始化信息
function loadSysInfo(callback){
  axios({
    method: 'post', url: '/ServletBuilder',
    data: {
      ajax: true, act: 'loadCommon'
    }
  }).then(function (response) {
    let resp = response.data;
    if (resp.success) {
      let comJo = resp.objectMap.comJo;
      if(comJo){
        // 回调函数
        if(callback){ callback(comJo); }
      }else{
        alert({ content:"获取系统信息失败，请联系管理员！" });
      }
    } else {
      alert(resp.message)
    }
  }).catch(function (error) {
    alert(error);
  });
}
/**
 * string型拓展
 * @returns
 */
// 去除字符串首尾空格
String.prototype.trim = function(){
  return this.replace(/(^\s+)|(\s+$)/g, "");
};
/**
 * 数组转对象
 * @returns
 */
function toMap(arr, keyName){
  let newMap = {};
  for(let i = 0; i < arr.length; i++){
    let arrObj = arr[i];
    newMap[arrObj[keyName]] = arrObj;
  }
  return newMap;
}
/**
 * 绝对值
 * val：要格式化的数字
 */
function formatAbs(val){
  var myVal = Math.abs(val);
  return isNaN(myVal) ? "" : myVal;
}
/**
 * 金额格式化
 * number：要格式化的数字
 * decimals：保留几位小数
 */
function el_tableCurrency(row, col, val, idx) {
  return formatCurrency(val);
}
function formatCurrency(number, decimals) {
  /*
  　　 * number：要格式化的数字
  　　 * decimals：保留几位小数
  　　 * */
  if(number === "" || number == undefined){ return ""; }
  number = (number + '').replace(/\$|\,/g, '');
  let n = !isFinite(+number) ? 0 : +number,
    prec = !isFinite(+decimals) ? 2 : Math.abs(decimals),
    s = '',
    toFixedFix = function(n, prec) {
      let k = Math.pow(10, prec);
      return '' + Math.round(n * k) / k;
    };
  s = (prec ? toFixedFix(n, prec) : '' + Math.round(n)).split('.');
  let re = /(-?\d+)(\d{3})/;
  while(re.test(s[0])) {
    s[0] = s[0].replace(re, "$1,$2");
  }
  if((s[1] || '').length < prec) {
    s[1] = s[1] || '';
    s[1] += new Array(prec - s[1].length + 1).join('0');
  }
  return s.join(".");
}
/**
 * 金额数字化
 * val：要数字化的金额
 */
function formatDouble(val){
  if(val === "" || val == undefined){ return ""; }
  let myVal = val.toString().replace(/,/g, "");
  let parseVal = parseFloat(myVal);
  return isNaN(myVal) ? "" : parseFloat(Math.round(parseVal * 100) / 100);
}

function windowOpen(url) {
  let form = document.createElement('form');
  form.action = url;
  form.method = "post";
  form.target = "_blank";
  document.body.appendChild(form);
  form.submit();
  form.remove();
}
/**
 * 模型验证警告提示
 * @param errMsg:返回报错信息[string]
 * @param callback:回调函数[function]
 */
function verifyErr(errMsg, callback, _this) {
  var mdlStr = errMsg.split(".");
  var mdlTxt = mdlStr[0] || "";
  var stIdx, endIdx, mdlNoStr, mdlNo, mdlMode;
  for(var i in mdlStr){
    if(mdlStr[i].indexOf("[ignore=") >= 0){
      stIdx = mdlStr[i].indexOf("[");
      endIdx = mdlStr[i].indexOf("]");
      mdlNoStr = mdlStr[i].substring(stIdx + 1, endIdx);
      mdlNo = mdlNoStr.split("=")[1];
    }
    if(mdlStr[i].indexOf("[ignoreMode=") >= 0){
      stIdx = mdlStr[i].indexOf("[");
      endIdx = mdlStr[i].indexOf("]");
      mdlNoStr = mdlStr[i].substring(stIdx + 1, endIdx);
      mdlMode = mdlNoStr.split("=")[1];
    }
  }
  if(mdlTxt.indexOf("[") > -1){
    mdlTxt = mdlTxt.substring(0, mdlTxt.indexOf("["));
  }
  if(mdlNo){
    if(mdlMode == "2"){
      // $.jConfirm({
      //   content: "<p class='tc'>" + mdlTxt + "<br/>是否继续？</p>" +
      //     "<p class='tc mt10'><label class='pointer green1'><input type='checkbox' class='mdlIgnore'>我已确认</label></p>",
      //   callback: function(){
      //     $("input:checkbox").jChoose();
      //   },
      //   confirm:function () {
      //     if($("input.mdlIgnore").is(":checked")){
      //       // $.jClose();
      //       callback && callback(mdlNo);
      //     }else{
      //       $.jWarning({ type:"error", content:"请先忽略警告" });
      //       return false;
      //     }
      //   }
      // });
    }else{
      if(_this){
        _this.$confirm(mdlTxt+'<br/>确认继续?', '', {
          dangerouslyUseHTMLString: true,
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          callback && callback(mdlNo);
        }).catch(() => {

        });
      }else {
        Vue.prototype.$alert(mdlTxt+', 确认继续?', '确认', {
          callback: action => {
            callback && callback(mdlNo);
          }
        });
      }

    }
  }else{
    // 支持解析后端返回的标签元素
    Valert({msg: errMsg, dom:true});
    //Vue.prototype.$alert(errMsg);
  }
}
//alert弹窗
function Valert(obj) {
  let msg = obj.msg;                      //报错信息
  let title = obj.title || '';            //标题
  let callback = obj.callback;            //回调参数
  let confirmText = obj.confirmText || '确定';
  let useHtml = obj.dom || false;         //是否支持传入HTML片段
  console.log(obj.msg)
  Vue.prototype.$alert(msg, title, {
    confirmButtonText: confirmText,
    dangerouslyUseHTMLString: useHtml,
    callback: action =>{
      callback && callback(action)
    }
  });
}
//warning提示
function Vwarning(obj) {
  let type = obj.type || "error";         //类型
  let msg = obj.msg;                      //报错信息
  let duration = obj.duration || 5000;    //存在时间
  let offset = obj.offset || 150;         //距离顶部高度
  let showClose = obj.showClose || true;  //是否有关闭
  //
  Vue.prototype.$message({
    duration: duration,
    offset: offset,
    showClose: showClose,
    type: type,
    message: msg
  });
}
//confirm弹窗
function Vconfirm(obj) {
  let msg = obj.msg;                      //报错信息
  let title = obj.title || '';            //标题
  let type = obj.type || '';              //类型
  let callback = obj.callback;            //回调参数
  let confirmText = obj.confirmText || '确定';
  let cancelText = obj.cancelText || '取消';
  //
  Vue.prototype.$confirm(msg, title, {
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
    type: type
  }).then(() => {
    callback && callback();
  }).catch(() => {
    Vwarning({msg: '已取消', type: 'info'});
  });
}
//获取同步传输参数
function jRespParam(){
  var getUrl = location.search;
  var theRequest = new Object();
  if (getUrl.indexOf("?") != -1) {
    var strAttr = getUrl.substr(1).split("&");
    for(var i = 0, getLen = strAttr.length; i < getLen; i++){
      var strName = strAttr[i].split("=")[0];
      var strVal = strAttr[i].split("=")[1];
      theRequest[strName] = strVal;
    }
  }
  return theRequest;
}
function isEmptyObj(obj) {
  return JSON.stringify(obj) === '{}'
}
//证件号部分隐藏
function IDcardForHidden(card){
  return card === "" ? "" : card.substr(0, 6) + "*********" + card.substr(-3, 3);
}
// 银行卡号部分隐藏
function BankcardForHidden(card){
  return card === "" ? "" : card.substr(0, 4) + "**********" + card.substr(-4, 4);
}
//深拷贝对象
function deepclone(obj){
  if(typeof obj==="object"){
    let object={};
    object=JSON.parse(JSON.stringify(obj));
    return object
  }
}