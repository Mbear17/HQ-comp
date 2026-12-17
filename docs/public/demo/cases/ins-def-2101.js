// ins-def-2101 选择合同 —— 假数据（内存态：选中/取消/金额拆分都会反映到列表）
(function () {
  var state = {
    chargeUid: 'zhangsan',
    selectedIds: [],
    contracts: [
      {
        request_id: '1001',
        contract_no: 'HT2026-0001',
        contract_name: '2026年度实验室设备采购合同',
        prj_code: 'KJ2026001',
        prj_name: '教学科研经费',
        contract_amt: 120000,
        pay_amt: 88000,
        apply_id: '',
        _prop: {}
      },
      {
        request_id: '1002',
        contract_no: 'HT2026-0002',
        contract_name: '教学楼维修改造工程合同',
        prj_code: 'JJ2026001',
        prj_name: '基本建设经费',
        contract_amt: 356000,
        pay_amt: 210000,
        apply_id: '',
        _prop: {}
      },
      {
        request_id: '1003',
        contract_no: 'HT2026-0003',
        contract_name: '图书资料采购合同',
        prj_code: 'TS2026001',
        prj_name: '图书资料费',
        contract_amt: 46000,
        pay_amt: 46000,
        apply_id: '',
        _prop: {}
      },
      {
        request_id: '1004',
        contract_no: 'HT2026-0004',
        contract_name: '测试化验加工服务合同',
        prj_code: 'KY2026004',
        prj_name: '横向科研经费',
        contract_amt: 80000,
        pay_amt: 50000,
        apply_id: 'BT20261120008',
        _prop: {}
      }
    ]
  };

  function selectedList() {
    return state.contracts.filter(function (c) {
      return state.selectedIds.indexOf(c.request_id) >= 0;
    });
  }

  window.__CASE = {
    component: 'InsDef2101',
    props: { divider: true },
    deps: [],
    mock: {
      confirm_init: function () {
        return {
          success: true,
          objectMap: { charge_uid: state.chargeUid, insappList: selectedList() }
        };
      },
      confirm_load: { success: true },
      confirm_pagging: function () {
        var list = state.contracts.filter(function (c) {
          return state.selectedIds.indexOf(c.request_id) < 0;
        });
        return { success: true, pagging: [10, 1, list.length], list: list };
      },
      confirm_save: function (cfg) {
        var raw = String((cfg.data && cfg.data.request_id) || '');
        state.selectedIds = raw ? raw.split(',') : [];
        return { success: true };
      },
      div_save: { success: true }
    }
  };
})();
