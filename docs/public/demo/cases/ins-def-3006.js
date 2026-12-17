// ins-def-3006 选择订单（高德）—— 假数据（内存态：按预定人搜索、选择/取消订单都可交互）
(function () {
  var pool = [
    {
      plat_id: 'AMAP',
      order_no: '1132550246742001',
      request_id: '1132550246742001',
      app_unino: '2015900030',
      app_uniname: '左洁',
      push_unino: '2015900030',
      push_uniname: '左洁',
      order_abst: '高德打车:北京南站-北京西站',
      order_date: '2026-10-31',
      order_amt: '38.50',
      ticket_status: '8'
    },
    {
      plat_id: 'AMAP',
      order_no: '1132550246742002',
      request_id: '1132550246742002',
      app_unino: '2015900030',
      app_uniname: '左洁',
      push_unino: '2025216783',
      push_uniname: '郝一帆',
      order_abst: '高德打车:首都机场-海淀区中关村',
      order_date: '2026-11-02',
      order_amt: '96.00',
      ticket_status: '2'
    },
    {
      plat_id: 'AMAP',
      order_no: '1132550246742003',
      request_id: '1132550246742003',
      app_unino: '2025216783',
      app_uniname: '郝一帆',
      push_unino: '2025216783',
      push_uniname: '郝一帆',
      order_abst: '高德打车:成都东站-全季酒店(成都东郊记忆店)',
      order_date: '2026-11-02',
      order_amt: '45.00',
      ticket_status: '8'
    },
    {
      plat_id: 'AMAP',
      order_no: '1132550246742004',
      request_id: '1132550246742004',
      app_unino: '2023108345',
      app_uniname: '王云金',
      push_unino: '2015900030',
      push_uniname: '左洁',
      order_abst: '高德打车:湛江吴川机场-湛江银湾国际大酒店',
      order_date: '2026-11-10',
      order_amt: '128.00',
      ticket_status: '0'
    },
    {
      plat_id: 'AMAP',
      order_no: '1132550246742005',
      request_id: '1132550246742005',
      app_unino: '2022085641',
      app_uniname: '张建隆',
      push_unino: '2022085641',
      push_uniname: '张建隆',
      order_abst: '高德打车:北京站-IGS会议中心',
      order_date: '2026-11-06',
      order_amt: '62.00',
      ticket_status: '7'
    },
    {
      plat_id: 'AMAP',
      order_no: '1132550246742006',
      request_id: '1132550246742006',
      app_unino: '2024123456',
      app_uniname: '李思远',
      push_unino: '2024123456',
      push_uniname: '李思远',
      order_abst: '高德打车:上海虹桥站-浦东张江',
      order_date: '2026-11-19',
      order_amt: '135.00',
      ticket_status: '6'
    }
  ];

  var state = {
    selected: [],  // 已选订单（orders_init 返回）
    vague: ''      // 预定人员搜索关键字（settle_load 时记录）
  };

  function clone(x) {
    return JSON.parse(JSON.stringify(x));
  }

  function isSelected(order_no) {
    return state.selected.some(function (s) { return s.order_no === order_no; });
  }

  function matchVague(row, vague) {
    if (!vague) return true;
    return String(row.app_unino).indexOf(vague) >= 0 || String(row.app_uniname).indexOf(vague) >= 0;
  }

  window.__CASE = {
    component: 'InsDef3006',
    props: { divider: true, datacheck_msg: '' },
    deps: ['saap/component/datacheck-alert.js'],
    mock: {
      orders_loadFilter: { success: true, isOvertime: false, objectMap: { applys: [] } },
      orders_init: function () {
        return { success: true, isOvertime: false, objectMap: { orders: clone(state.selected) } };
      },
      settle_load: function (cfg) {
        var d = cfg.data || {};
        state.vague = (d.vague || '').toString().trim();
        return { success: true, isOvertime: false };
      },
      settle_pagging: function () {
        var list = pool.filter(function (row) {
          return !isSelected(row.order_no) && matchVague(row, state.vague);
        });
        return {
          success: true,
          isOvertime: false,
          pagging: [10, 1, list.length],
          list: clone(list)
        };
      },
      orders_add: function (cfg) {
        var d = cfg.data || {};
        if (d.order_no) {
          var it = pool.filter(function (row) { return row.order_no === d.order_no; })[0];
          if (it && !isSelected(it.order_no)) state.selected.push(clone(it));
        } else if (d.pre_appid) {
          // 兼容旧的按行程添加分支（当前页面未用）
          pool.forEach(function (row) {
            if (row.pre_appid === d.pre_appid && !isSelected(row.order_no)) state.selected.push(clone(row));
          });
        }
        return { success: true, isOvertime: false };
      },
      orders_cancel: function (cfg) {
        var d = cfg.data || {};
        if (d.order_no) {
          state.selected = state.selected.filter(function (row) { return row.order_no !== d.order_no; });
        } else if (d.pre_appid) {
          state.selected = state.selected.filter(function (row) { return row.pre_appid !== d.pre_appid; });
        }
        return { success: true, isOvertime: false };
      }
    }
  };
})();
