// ins-def-4001 选择到款信息 —— 假数据（内存态：搜索、选择/取消到款、金额拆分都可交互）
(function () {
  // 到款池（_prop 是后端拼好的展示字段）
  var POOL = [
    {
      bank_arrivno: '20261201001',
      dtlno: '1',
      request_id: 'BK-20261201001-1',
      in_amt: 0,
      _prop: {
        from_name: '北京星河科技有限公司',
        sdate: '2026-11-28',
        remark: '技术开发合同款（首款）',
        in_amt_total: 50000,
        alloc_amt: 0
      }
    },
    {
      bank_arrivno: '20261201002',
      dtlno: '1',
      request_id: 'BK-20261201002-1',
      in_amt: 0,
      _prop: {
        from_name: '上海远航教育咨询有限公司',
        sdate: '2026-11-25',
        remark: '培训费尾款',
        in_amt_total: 32000,
        alloc_amt: 12000
      }
    },
    {
      bank_arrivno: '20261201003',
      dtlno: '1',
      request_id: 'BK-20261201003-1',
      in_amt: 0,
      _prop: {
        from_name: '中国石油化工股份有限公司北京燕山分公司',
        sdate: '2026-11-20',
        remark: '横向课题经费',
        in_amt_total: 120000,
        alloc_amt: 0
      }
    },
    {
      bank_arrivno: '20261201004',
      dtlno: '1',
      request_id: 'BK-20261201004-1',
      in_amt: 0,
      _prop: {
        from_name: '河北省教育厅',
        sdate: '2026-11-18',
        remark: '2026年专项经费',
        in_amt_total: 80000,
        alloc_amt: 30000
      }
    },
    {
      bank_arrivno: '20261201005',
      dtlno: '1',
      request_id: 'BK-20261201005-1',
      in_amt: 0,
      _prop: {
        from_name: '个人',
        sdate: '2026-11-15',
        remark: '会议注册费退款',
        in_amt_total: 600,
        alloc_amt: 0
      }
    },
    {
      bank_arrivno: '20261201006',
      dtlno: '1',
      request_id: 'BK-20261201006-1',
      in_amt: 0,
      _prop: {
        from_name: '中国科学院自动化研究所',
        sdate: '2026-12-02',
        remark: '设备横向合作款',
        in_amt_total: 66000.5,
        alloc_amt: 0
      }
    },
    {
      bank_arrivno: '20261201006',
      dtlno: '2',
      request_id: 'BK-20261201006-2',
      in_amt: 0,
      _prop: {
        from_name: '中国科学院自动化研究所',
        sdate: '2026-12-02',
        remark: '测试服务费',
        in_amt_total: 8800.8,
        alloc_amt: 0
      }
    },
    {
      bank_arrivno: '20261201007',
      dtlno: '1',
      request_id: 'BK-20261201007-1',
      in_amt: 0,
      _prop: {
        from_name: '天津恒远仪器有限公司',
        sdate: '2026-12-10',
        remark: '仪器采购尾款（已全额认领）',
        in_amt_total: 45000,
        alloc_amt: 45000
      }
    }
  ];

  function clone(x) {
    return JSON.parse(JSON.stringify(x));
  }

  function findRow(bank_arrivno, dtlno) {
    return POOL.filter(function (r) {
      return r.bank_arrivno === bank_arrivno && String(r.dtlno) === String(dtlno);
    })[0];
  }

  // 初始已认领 2 笔：编辑态置顶展示 + detail 只读模式（query_load_BankArrV2Bank）共用
  function seedSelected() {
    var a = clone(findRow('20261201001', '1'));
    a.in_amt = 50000;
    a._prop.alloc_amt = 50000; // 已认领（含本次）= 到款金额，未认领 0.00

    var b = clone(findRow('20261201002', '1'));
    b.in_amt = 20000;          // 本次认领剩余 20000（此前已认领 12000）
    b._prop.alloc_amt = 32000;

    return [a, b];
  }

  var state = {
    selected: seedSelected(),  // 已认领到款（bankarr_init / query_load 返回 banks）
    lastLoad: null             // 最近一次 bankarr_load 的筛选条件
  };

  function inSelected(bank_arrivno, dtlno) {
    return state.selected.some(function (r) {
      return r.bank_arrivno === bank_arrivno && String(r.dtlno) === String(dtlno);
    });
  }

  function sumSelected() {
    return state.selected.reduce(function (sum, r) { return sum + Number(r.in_amt || 0); }, 0);
  }

  function matchFilter(row, q) {
    if (!q) return true;
    var p = row._prop || {};
    if (q.vague) {
      var v = q.vague;
      if (String(p.from_name || '').indexOf(v) < 0 && String(row.bank_arrivno || '').indexOf(v) < 0) return false;
    }
    if (q.remark && String(p.remark || '').indexOf(q.remark) < 0) return false;
    if (q.in_amtFrom !== '' && q.in_amtFrom !== undefined && q.in_amtFrom !== null) {
      if (Number(p.in_amt_total) < Number(q.in_amtFrom)) return false;
    }
    if (q.in_amtTo !== '' && q.in_amtTo !== undefined && q.in_amtTo !== null) {
      if (Number(p.in_amt_total) > Number(q.in_amtTo)) return false;
    }
    if (q.amtFrom !== '' && q.amtFrom !== undefined && q.amtFrom !== null) {
      if (Number(p.in_amt_total) - Number(p.alloc_amt) < Number(q.amtFrom)) return false;
    }
    if (q.amtTo !== '' && q.amtTo !== undefined && q.amtTo !== null) {
      if (Number(p.in_amt_total) - Number(p.alloc_amt) > Number(q.amtTo)) return false;
    }
    if (q.dateFrom && String(p.sdate || '') < q.dateFrom) return false;
    if (q.dateTo && String(p.sdate || '') > q.dateTo) return false;
    return true;
  }

  window.__CASE = {
    component: 'InsDef4001',
    props: {
      divider: true,
      tip: '到款拆分时只拆分本人需认领金额，无需拆分其他认领人认领金额',
      datacheck_msg: ''
    },
    deps: ['saap/component/datacheck-alert.js'],
    mock: {
      // CUP：展示「当前可认领金额」区间搜索（下方 matchFilter 的 amtFrom/amtTo 分支随之生效）
      loadCommon: {
        success: true,
        objectMap: { comJo: { unit_code: 'CUP', unit_name: '中国石油大学' } }
      },
      bankarr_init: function () {
        return {
          success: true,
          isOvertime: false,
          objectMap: {
            totalAmt: sumSelected(),
            charge_uid: '左洁',
            banks: clone(state.selected)
          }
        };
      },
      bankarr_load: function (cfg) {
        state.lastLoad = clone(cfg.data || {});
        return { success: true, isOvertime: false };
      },
      bankarr_pagging: function () {
        var list = POOL.filter(function (row) {
          return !inSelected(row.bank_arrivno, row.dtlno) && matchFilter(row, state.lastLoad);
        });
        return {
          success: true,
          isOvertime: false,
          pagging: [10, 1, list.length],
          list: clone(list)
        };
      },
      bankarr_save: function (cfg) {
        var d = cfg.data || {};
        var row = findRow(d.bank_arrivno, d.dtlno);
        if (row && !inSelected(row.bank_arrivno, row.dtlno)) {
          var copy = clone(row);
          copy.in_amt = Number(row._prop.in_amt_total) - Number(row._prop.alloc_amt);
          state.selected.push(copy);
        }
        return { success: true, isOvertime: false };
      },
      bankarr_del: function (cfg) {
        var d = cfg.data || {};
        state.selected = state.selected.filter(function (row) {
          return !(row.bank_arrivno === d.bank_arrivno && String(row.dtlno) === String(d.dtlno));
        });
        return { success: true, isOvertime: false };
      },
      bankarr_datacheck: { success: true, isOvertime: false },
      // 到款拆分：演示里先只返回成功（确认后关闭弹窗并重新加载）
      bankarr_div: { success: true, isOvertime: false },
      // detail 模式：返回已认领的 2 笔代表性到款，避免只读表格为空
      query_load_BankArrV2Bank: function () {
        return { success: true, objectMap: { banks: clone(state.selected) } };
      }
    }
  };
})();
