// ins-def-2001 选择结算单 —— 假数据（内存态：选择 / 作废退回 / 搜索筛选都会即时反映）
(function () {
  var CHARGE_UID = '2015900030';

  function row(o) {
    return Object.assign({
      request_id: '',
      contract_name: '',
      pay_period: '按进度结算',
      charge_uid: CHARGE_UID,
      pay_amt: '0.00',
      apply_id: '',
      user_id: '',
      user_name: '',
      mobile_number: '',
      apply_abst: '',
      _prop: {}
    }, o);
  }

  var state = {
    // 8 条覆盖：本人/他人经办、未申请/已申请（本人与他人）、5 种结算类型、2 条已选中
    allRows: [
      row({
        request_id: 'JSD2026110001',
        contract_name: '2026年度办公设备采购合同',
        pay_period: '按进度结算',
        pay_amt: '128000.00',
        _prop: { prj_code: 'CG2026001', prj_name: '办公设备购置经费' }
      }),
      row({
        request_id: 'JSD2026110002',
        contract_name: '校园网核心交换机采购合同',
        pay_period: '分期结算',
        pay_amt: '45600.00',
        _prop: { prj_code: 'XX2026003', prj_name: '校园网升级经费' }
      }),
      row({
        request_id: 'JSD2026110003',
        contract_name: '图书馆纸质图书采购合同',
        pay_period: '一次性结算',
        pay_amt: '8800.00',
        charge_uid: '2022085641',
        _prop: { prj_code: 'TS2026001', prj_name: '图书资料费' }
      }),
      row({
        request_id: 'JSD2026110004',
        contract_name: '实验室通风改造工程合同',
        pay_period: '按进度结算',
        pay_amt: '236000.00',
        apply_id: 'BT20261201999',
        user_id: '2015900030',
        user_name: '左洁',
        mobile_number: '13800000001',
        apply_abst: '实验室通风改造工程结算',
        _prop: { prj_code: 'JG2026002', prj_name: '基础设施改造经费' }
      }),
      row({
        request_id: 'JSD2026110005',
        contract_name: '学生宿舍空调维保服务合同',
        pay_period: '季度结算',
        pay_amt: '36000.00',
        _prop: { prj_code: 'HQ2026004', prj_name: '后勤保障经费' }
      }),
      row({
        request_id: 'JSD2026110006',
        contract_name: '教学实验耗材年度采购合同',
        pay_period: '按进度结算',
        pay_amt: '12450.50',
        _prop: { prj_code: 'JY2026005', prj_name: '实践教学经费' }
      }),
      row({
        request_id: 'JSD2026110007',
        contract_name: '校园安防监控升级改造合同',
        pay_period: '按月结算',
        pay_amt: '78900.00',
        _prop: { prj_code: 'AQ2026006', prj_name: '平安校园经费' }
      }),
      row({
        request_id: 'JSD2026110008',
        contract_name: '教材出版服务合同',
        pay_period: '一次性结算',
        pay_amt: '25600.00',
        charge_uid: '2023011207',
        apply_id: 'BT20261128015',
        user_id: '2023011207',
        user_name: '王芳',
        mobile_number: '13800000002',
        apply_abst: '教材出版服务费结算',
        _prop: { prj_code: 'JC2026007', prj_name: '教材建设经费' }
      })
    ],
    selectedIds: ['JSD2026110002', 'JSD2026110007'],
    filtered: null,
    lastContract: ''
  };

  function applyFilter() {
    var kw = (state.lastContract || '').trim();
    if (!kw) {
      state.filtered = state.allRows.slice();
      return;
    }
    state.filtered = state.allRows.filter(function (r) {
      return String(r.request_id).indexOf(kw) >= 0 || String(r.contract_name).indexOf(kw) >= 0;
    });
  }

  applyFilter();

  window.__CASE = {
    component: 'InsDef2001',
    props: { divider: true },
    deps: [],
    mock: {
      confirm_init: function () {
        return {
          success: true,
          objectMap: {
            charge_uid: CHARGE_UID,
            insappList: state.allRows.filter(function (r) {
              return state.selectedIds.indexOf(r.request_id) >= 0;
            })
          }
        };
      },
      confirm_load: function (cfg) {
        state.lastContract = (cfg.data && cfg.data.contract) || '';
        applyFilter();
        return { success: true };
      },
      confirm_pagging: function (cfg) {
        var page = Number(cfg.data && cfg.data.page) || 1;
        var size = 10;
        // 已选中的结算单由 confirm_init 作为 insappList 置顶展示，列表需排除，否则选中态（minus 图标/高亮）会丢失
        var list = (state.filtered || state.allRows).filter(function (r) {
          return state.selectedIds.indexOf(r.request_id) < 0;
        });
        return {
          success: true,
          list: list.slice((page - 1) * size, page * size),
          pagging: [size, page, list.length]
        };
      },
      confirm_save: function (cfg) {
        var raw = String((cfg.data && cfg.data.request_id) || '');
        state.selectedIds = raw.split(',').filter(Boolean);
        return { success: true };
      },
      confirm_cancel: function (cfg) {
        var id = cfg.data && cfg.data.request_id;
        state.allRows = state.allRows.filter(function (r) { return r.request_id !== id; });
        state.selectedIds = state.selectedIds.filter(function (s) { return s !== id; });
        applyFilter();
        return { success: true };
      },
      confirm_refresh: { success: true }
    }
  };
})();
