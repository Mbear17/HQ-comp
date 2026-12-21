// ins-def-2002 选择资产明细 —— 假数据（内存态：添加/删除/清空后 aset_appload 反映最新已选批次）
(function () {
  function detail(name, ord, cnt, price, amt, change) {
    return {
      item_name: name,
      item_ord: ord,
      item_cnt: cnt,
      item_price: price,
      item_amt: amt,
      change_amt: change
    };
  }

  // 8 个批次覆盖：新增/变动两类业务、多明细批次、未申请可选、已申请禁选（待审核/已审核两种状态）
  var POOL = [
    {
      request_id: 'ZC2026110001',
      request_type: '1',
      request_typeCN: '新增资产',
      apply_id: '',
      _prop: {
        dtls: [
          detail('台式计算机', '1', 2, '5000.00', '10000.00', '0.00'),
          detail('液晶显示器', '2', 2, '1200.00', '2400.00', '0.00'),
          detail('激光打印机', '3', 1, '2300.00', '2300.00', '0.00')
        ]
      }
    },
    {
      request_id: 'ZC2026110002',
      request_type: '2',
      request_typeCN: '资产变动',
      apply_id: '',
      _prop: {
        dtls: [
          detail('便携式计算机', '1', 1, '8000.00', '8000.00', '-1500.00'),
          detail('移动硬盘', '2', 2, '600.00', '1200.00', '-200.00')
        ]
      }
    },
    {
      request_id: 'ZC2026110003',
      request_type: '1',
      request_typeCN: '新增资产',
      apply_id: 'BT20261201999',
      _prop: {
        status: '待审核',
        user_id: '2015900030',
        user_name: '左洁',
        mobile_number: '13800000001',
        dtls: [
          detail('投影仪', '1', 1, '12000.00', '12000.00', '0.00'),
          detail('电动幕布', '2', 1, '800.00', '800.00', '0.00')
        ]
      }
    },
    {
      request_id: 'ZC2026110004',
      request_type: '1',
      request_typeCN: '新增资产',
      apply_id: '',
      _prop: {
        dtls: [
          detail('实验台', '1', 4, '1500.00', '6000.00', '0.00'),
          detail('通风橱', '2', 1, '8500.00', '8500.00', '0.00')
        ]
      }
    },
    {
      request_id: 'ZC2026110005',
      request_type: '2',
      request_typeCN: '资产变动',
      apply_id: '',
      _prop: {
        dtls: [
          detail('服务器机柜', '1', 1, '9000.00', '9000.00', '-800.00'),
          detail('KVM切换器', '2', 2, '450.00', '900.00', '0.00')
        ]
      }
    },
    {
      request_id: 'ZC2026110006',
      request_type: '1',
      request_typeCN: '新增资产',
      apply_id: 'BT20261128015',
      _prop: {
        status: '已审核',
        user_id: '2023011207',
        user_name: '王芳',
        mobile_number: '13800000002',
        dtls: [
          detail('多媒体教学一体机', '1', 3, '6800.00', '20400.00', '0.00')
        ]
      }
    },
    {
      request_id: 'ZC2026110007',
      request_type: '2',
      request_typeCN: '资产变动',
      apply_id: '',
      _prop: {
        dtls: [
          detail('核心交换机', '1', 1, '26000.00', '26000.00', '1200.00'),
          detail('光模块', '2', 8, '320.00', '2560.00', '0.00')
        ]
      }
    },
    {
      request_id: 'ZC2026110008',
      request_type: '1',
      request_typeCN: '新增资产',
      apply_id: '',
      _prop: {
        dtls: [
          detail('图书借阅闸机', '1', 5, '3200.00', '16000.00', '0.00'),
          detail('自助借还机', '2', 1, '14500.00', '14500.00', '0.00')
        ]
      }
    }
  ];

  var state = {
    selectedIds: ['ZC2026110001', 'ZC2026110002']
  };

  function loadSelected() {
    return POOL.filter(function (r) { return state.selectedIds.indexOf(r.request_id) >= 0; });
  }

  window.__CASE = {
    component: 'InsDef2002',
    // 与真实页面 expense_apply_Inspect.html 传入的 props 对齐（editable 为字符串 'T' 才显示添加/删除）
    props: {
      editable: 'T',
      divider: true
    },
    deps: [],
    mock: {
      aset_appload: function () {
        return {
          success: true,
          objectMap: {
            asetReqs: loadSelected(),
            vApplyId: 'V20261201001'
          }
        };
      },
      aset_save: function (cfg) {
        var raw = String((cfg.data && cfg.data.reqIds) || '');
        state.selectedIds = raw.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
        return { success: true };
      },
      aset_search: function () {
        return { success: true, list: POOL.slice(), pagging: [10, 1, POOL.length] };
      },
      aset_pagging: function (cfg) {
        var size = Number(cfg.data && cfg.data.page_size) || 10;
        var page = Number(cfg.data && cfg.data.page_now) || 1;
        return {
          success: true,
          list: POOL.slice((page - 1) * size, page * size),
          pagging: [size, page, POOL.length]
        };
      },
      busi_save: { success: true },
      car_save: { success: true }
    }
  };
})();
