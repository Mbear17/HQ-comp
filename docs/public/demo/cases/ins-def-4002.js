// ins-def-4002 合同与待核销发票 —— 假数据（内存态：选/取消发票、改合同都会即时反映）
(function () {
  var state = {
    vApplyId: 'APPLY20260001',
    total_amt: 500,
    contract_no: 'HT-2026-0012',
    contract_name: '实验室设备采购合同',
    due_flag: 'F',
    from_name: '',
    selected: ['DUE2026001', 'DUE2026004'],
    // 7 张发票覆盖：全部未回款 / 部分回款 / 已回款完（dtldue_amt=0）、不同项目与应收单位
    all: [
      {
        duerec_id: 'DUE2026001',
        request_id: 'REQ001',
        dtldue_amt: 200,
        _prop: {
          inacc_prjcode: 'A2026-01',
          rp_name: '国家自然科学基金项目',
          inv_date: '2026-11-02',
          due_payname: '北京华夏科技有限公司',
          abst: '技术服务费',
          digital_invno: '26110000123456789',
          due_amt: 500
        }
      },
      {
        duerec_id: 'DUE2026002',
        request_id: 'REQ002',
        dtldue_amt: 300,
        _prop: {
          inacc_prjcode: 'A2026-02',
          rp_name: '横向课题-智慧校园平台研发',
          inv_date: '2026-11-08',
          due_payname: '上海启明信息技术有限公司',
          abst: '软件开发费',
          digital_invno: '26110000123456790',
          due_amt: 800
        }
      },
      {
        duerec_id: 'DUE2026003',
        request_id: 'REQ003',
        dtldue_amt: 1200,
        _prop: {
          inacc_prjcode: 'B2026-07',
          rp_name: '教学改革专项经费',
          inv_date: '2026-10-21',
          due_payname: '北京华夏科技有限公司',
          abst: '培训服务费',
          digital_invno: '26110000123456791',
          due_amt: 1200
        }
      },
      {
        duerec_id: 'DUE2026004',
        request_id: 'REQ004',
        dtldue_amt: 650,
        _prop: {
          inacc_prjcode: 'B2026-09',
          rp_name: '实验室建设与设备维护',
          inv_date: '2026-11-12',
          due_payname: '天津恒远仪器有限公司',
          abst: '仪器维保费',
          digital_invno: '26110000123456792',
          due_amt: 650
        }
      },
      {
        duerec_id: 'DUE2026005',
        request_id: 'REQ005',
        dtldue_amt: 0,
        _prop: {
          inacc_prjcode: 'C2026-15',
          rp_name: '大型仪器共享服务',
          inv_date: '2026-11-18',
          due_payname: '中国科学院自动化研究所',
          abst: '测试加工费',
          digital_invno: '26110000123456794',
          due_amt: 1800
        }
      },
      {
        duerec_id: 'DUE2026006',
        request_id: 'REQ006',
        dtldue_amt: 4500,
        _prop: {
          inacc_prjcode: 'C2026-21',
          rp_name: '国际学术会议资助',
          inv_date: '2026-10-30',
          due_payname: '美国加州大学洛杉矶分校',
          abst: '会议资助款',
          digital_invno: '26110000123456793',
          due_amt: 4500
        }
      },
      {
        duerec_id: 'DUE2026007',
        request_id: 'REQ007',
        dtldue_amt: 1250.5,
        _prop: {
          inacc_prjcode: 'D2026-03',
          rp_name: '校企联合培养专项',
          inv_date: '2026-12-05',
          due_payname: '广州启航信息技术有限公司',
          abst: '人才培训费',
          digital_invno: '26110000123456795',
          due_amt: 5000.5
        }
      }
    ]
  };

  function selectedRows() {
    return state.all.filter(function (r) {
      return state.selected.indexOf(r.duerec_id) >= 0;
    });
  }

  function recomputeTotal() {
    state.total_amt = selectedRows().reduce(function (sum, r) {
      return sum + Number((r._prop && r._prop.due_amt) || 0);
    }, 0);
  }

  function ok() {
    return { success: true };
  }

  window.__CASE = {
    component: 'InsDef4002',
    props: {
      datacheck_msg: '',
      divider: true
    },
    deps: ['saap/component/datacheck-alert.js'],
    mock: {
      // unit_code 走 mock.js 动态 loadCommon（版本选择：标准版显示「对方单位无需开票」等）
      due_init: function () {
        recomputeTotal();
        return {
          success: true,
          objectMap: {
            total_amt: state.total_amt,
            contract_no: state.contract_no,
            contract_name: state.contract_name,
            due_flag: state.due_flag,
            from_name: state.from_name,
            duearrivals: selectedRows()
          }
        };
      },
      due_load: function (cfg) {
        var kw = String((cfg.data && cfg.data.from_name) || '').trim();
        state.dueList = state.all.filter(function (r) {
          if (state.selected.indexOf(r.duerec_id) >= 0) return false;
          if (kw && (r._prop.due_payname || '').indexOf(kw) < 0) return false;
          return true;
        });
        return ok();
      },
      due_pagging: function (cfg) {
        var arr = state.dueList || [];
        var pageSize = 10;
        var pageNow = Number((cfg.data && cfg.data.page) || 1) || 1;
        var start = pageSize * (pageNow - 1);
        return { success: true, pagging: [pageSize, pageNow, arr.length], list: arr.slice(start, start + pageSize) };
      },
      due_save: function (cfg) {
        var id = cfg.data && cfg.data.duerec_id;
        if (id && state.selected.indexOf(id) < 0) state.selected.push(id);
        return ok();
      },
      due_del: function (cfg) {
        var id = cfg.data && cfg.data.duerec_id;
        state.selected = state.selected.filter(function (x) { return x !== id; });
        return ok();
      },
      contract_save: function (cfg) {
        var d = cfg.data || {};
        if (d.contract_no !== undefined) state.contract_no = d.contract_no;
        if (d.contract_name !== undefined) state.contract_name = d.contract_name;
        if (d.due_flag !== undefined) state.due_flag = d.due_flag;
        return ok();
      },
      due_datacheck: ok(),
      // detail 只读模式：返回已核销的 2 张发票 + 合同信息，避免表格为空
      query_load_BankArrV2Due: function () {
        recomputeTotal();
        return {
          success: true,
          objectMap: {
            total_amt: state.total_amt,
            duearrivals: selectedRows(),
            contract_no: state.contract_no,
            contract_name: state.contract_name
          }
        };
      }
    }
  };
})();
