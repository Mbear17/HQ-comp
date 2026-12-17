// cpt-upload 附件上传组件 —— 假数据（内存态：上传/删除后列表即时变化）
// 上传是 el-upload 的 action 直传（XHR），由 shell 拦截后调 onFakeUpload 落进 state，随后 edoc_load 刷新出来。
(function () {
  var state = {
    files: [
      { doc_id: 'DOC001', ord: '1', ori_filename: '差旅审批单.pdf', ori_fileext: '.pdf' },
      { doc_id: 'DOC002', ord: '2', ori_filename: '会议通知.png', ori_fileext: '.png' },
      { doc_id: 'DOC003', ord: '3', ori_filename: '行程单.jpg', ori_fileext: '.jpg' }
    ],
    nextOrd: 4
  };

  function extOf(name) {
    var i = String(name || '').lastIndexOf('.');
    return i > 0 ? String(name).slice(i).toLowerCase() : '';
  }

  window.__CASE = {
    component: 'CptUpload',
    props: {
      tip: '请上传相关证明材料',
      divider: true
    },
    deps: [],
    // 假上传：把新附件塞进 state，组件 onSuccess 会再调 edoc_load 刷新列表
    onFakeUpload: function (info) {
      var ord = String(state.nextOrd++);
      var name = info.filename || '新附件.pdf';
      state.files.push({
        doc_id: 'DOC' + ('00' + ord).slice(-3),
        ord: ord,
        ori_filename: name,
        ori_fileext: extOf(name)
      });
      return { success: true };
    },
    mock: {
      edoc_load: function () {
        return { success: true, objectMap: { files: state.files } };
      },
      edoc_delete: function (cfg) {
        var docId = cfg.data && cfg.data.docId;
        state.files = state.files.filter(function (f) { return f.doc_id !== docId; });
        return { success: true };
      }
    }
  };
})();
