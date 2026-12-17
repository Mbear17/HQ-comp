// datacheck-alert —— 纯展示组件，无接口。
// 生产里 msg 由服务端 runtime_alertinfo 生成（段落间以 ## 分隔，页面转成 <br>）。
window.__CASE = {
  component: 'DatacheckAlert',
  props: {
    msg: '请添加出差人员，并保存!<br>请选择行程起始日期，并保存!<br>行程结束日期不能早于行程起始日期!'
  },
  deps: [],
  mock: {}
};
