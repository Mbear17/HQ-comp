// ins-def-1012 报销要件 —— 假数据（内存态：上传/删除附件即时生效）
// 上传是 el-upload 的 action 直传（XHR），由 shell 拦截后调 onFakeUpload 落进 state，随后 ins_edocinit 刷新出来。
(function () {
  var state = {
    nextId: 900,
    filesByOrd: {
      // 1=必传(T)：pdf/jpg/png/xlsx/docx 混合，覆盖 getFileIcon 各图标分支
      '1': [
        { doc_id: 'F101', ord: '1', doc_name: '合同扫描件.pdf', doc_create_date: '2026-11-20 10:00:00' },
        { doc_id: 'F102', ord: '2', doc_name: '合同补充协议.jpg', doc_create_date: '2026-11-20 10:05:00' },
        { doc_id: 'F103', ord: '3', doc_name: '营业执照副本.png', doc_create_date: '2026-11-21 09:12:00' },
        { doc_id: 'F104', ord: '4', doc_name: '采购明细清单.xlsx', doc_create_date: '2026-11-25 14:30:00' },
        { doc_id: 'F105', ord: '5', doc_name: '授权委托书.docx', doc_create_date: '2026-12-02 16:45:00' }
      ],
      // 2=选传(F)：带「下载范例」入口
      '2': [
        { doc_id: 'F201', ord: '1', doc_name: '增值税专用发票.pdf', doc_create_date: '2026-11-22 11:20:00' },
        { doc_id: 'F202', ord: '2', doc_name: '电子发票版式文件.pdf', doc_create_date: '2026-12-05 09:48:00' }
      ],
      // 3=条件传(C，默认选「需要」→ 显示必传标签与上传按钮)
      '3': [
        { doc_id: 'F301', ord: '1', doc_name: '情况说明.pdf', doc_create_date: '2026-11-21 09:30:00' },
        { doc_id: 'F302', ord: '2', doc_name: '部门审批单.jpg', doc_create_date: '2026-11-28 15:10:00' }
      ],
      // 4=无需上传(N)：仅展示系统已挂接的文件
      '4': [
        { doc_id: 'F401', ord: '1', doc_name: '系统对账单.pdf', doc_create_date: '2026-12-01 08:00:00' }
      ],
      // 5=条件传(C，默认选「不需要」→ 无标签、无上传按钮，暂无附件)
      '5': [],
      // 6=必传(T) 且 opt1_visible=0（配置了单选项但对用户隐藏）
      '6': [
        { doc_id: 'F601', ord: '1', doc_name: '中标通知书扫描件.pdf', doc_create_date: '2026-12-16 17:05:00' }
      ]
    }
  };

  window.__CASE = {
    component: 'InsDef1012',
    // 与真实页面 expense_apply_Inspect.html 传入的 props 对齐；6 类要件覆盖 T/F/C/N、范例下载、单选显隐分支
    props: {
      title: '报销要件',
      apply_id: 'BT20261201001',
      matter_code: 'M20261201001',
      component_id: '1012',
      datacheck_msg: '检测提示：第5类要件当前选择「不需要」，提交前请确认该选择符合报销要求！<br>第1类为必传要件，如需更换请先删除原文件后再上传。',
      attachtypes: 'png,jpg,jpeg,pdf',
      divider: true,
      doc_items: [
        { doc_ord: '1', doc_desc: '合同扫描件（含签字盖章页）', up_require: 'T', component_id: '1012', demo_docid: '', demo_docord: '' },
        { doc_ord: '2', doc_desc: '发票扫描件', up_require: 'F', component_id: '1012', demo_docid: 'DEMO_DOC_2', demo_docord: '1' },
        { doc_ord: '3', doc_desc: '其他补充材料（如情况说明、审批单等）', up_require: 'C', component_id: '1012',
          opt1_content: '[{"1":"需要"},{"0":"不需要"}]',
          up_viscond: '[{"1":"T"},{"0":"F"}]' },
        { doc_ord: '4', doc_desc: '无需上传的类别（示例：由系统自动获取）', up_require: 'N', component_id: '1012' },
        { doc_ord: '5', doc_desc: '审计报告（选择「不需要」时不需上传）', up_require: 'C', component_id: '1012',
          opt1_content: '[{"1":"需要"},{"0":"不需要"}]',
          up_viscond: '[{"1":"T"},{"0":"F"}]',
          runtime_data01: '0' },
        { doc_ord: '6', doc_desc: '中标通知书（原件已核对）', up_require: 'T', component_id: '1012',
          opt1_content: '[{"1":"原件已核"},{"0":"原件待核"}]',
          opt1_visible: '0' }
      ]
    },
    deps: ['saap/component/datacheck-alert.js'],
    // 假上传：URL 里带着 doc_ord / filename，把它塞进对应类别的假文件列表
    onFakeUpload: function (info) {
      var url = String(info.url || '');
      var m = url.match(/[?&]doc_ord=([^&]*)/);
      var ord = m ? decodeURIComponent(m[1]) : '';
      if (!ord) ord = '1';
      var list = state.filesByOrd[ord] || (state.filesByOrd[ord] = []);
      var name = info.filename || '新上传文件.pdf';
      state.nextId += 1;
      list.push({
        doc_id: 'F' + state.nextId,
        ord: String(list.length + 1),
        doc_name: name,
        doc_create_date: '2026-12-17 12:00:00'
      });
      return { success: true };
    },
    mock: {
      ins_edocinit: function (cfg) {
        var ord = String((cfg.data && cfg.data.doc_ord) || '');
        return { success: true, files: state.filesByOrd[ord] || [] };
      },
      ins_edocdelete: function (cfg) {
        var d = cfg.data || {};
        var ord = String(d.ins_doc_ord || '');
        var list = state.filesByOrd[ord] || [];
        state.filesByOrd[ord] = list.filter(function (f) {
          return !(String(f.doc_id) === String(d.docId) && String(f.ord) === String(d.docOrd));
        });
        return { success: true };
      },
      ins_datasave: { success: true }
    }
  };
})();
