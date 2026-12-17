// ins-def-3005 选择订单（携程）—— 假数据（内存态：选行程/选订单/取消/紧急行程/火车票线下开票都可交互）
(function () {
  // 差旅行程卡片（仅 CUP 展示 trip-tab-grid）
  var TRIPS = [
    { apply_id: '202610836131', apply_abst: '报郝一帆成都差旅费' },
    { apply_id: '202611841033', apply_abst: '报顾天浩2026.10.18克拉玛依' },
    { apply_id: '202611841056', apply_abst: '报闫炜2026.11.11-11.14项目调研' },
    { apply_id: '202611843462', apply_abst: '报周乾龙董恩佳闻吉鹏湛江会议' },
    { apply_id: '202611848331', apply_abst: '报张建隆IGS会议' },
    { apply_id: '202611851583', apply_abst: '报王云金2026.11.19-11.22' }
  ];

  function o(trip_id, order_no, order_abst, extra) {
    var row = {
      plat_id: 'ctrip',
      trip_id: trip_id,
      order_no: order_no,
      request_id: order_no,
      order_type: '1',
      app_unino: '2015900030',
      app_uniname: '左洁',
      push_unino: '2015900030',
      push_uniname: '左洁',
      order_abst: order_abst,
      order_date: '2026-10-31',
      settle_amtc: '0.00',
      settle_amtp: '0.00',
      prj_actstatus: '0',
      ticket_status: '8'
    };
    for (var k in (extra || {})) row[k] = extra[k];
    return row;
  }

  // 订单池：trip_id === '' 的为「紧急行程」
  var pool = [
    o('202610836131', '1132550246741858', '机票:北京-成都', { takeoff_date: '2026-11-02', settle_amtc: '970.00' }),
    o('202610836131', '1132549863025803', '酒店:全季酒店(成都东郊记忆店)', {
      arrival_date: '2026-11-02', departure_date: '2026-11-12', settle_amtc: '3365.00'
    }),
    o('202610836131', '1132550831705378', '机票:成都-北京', { takeoff_date: '2026-11-27', settle_amtc: '840.00' }),

    o('202611841033', '1132550246781220', '机票:北京-克拉玛依', { takeoff_date: '2026-10-18', settle_amtc: '1280.00' }),
    o('202611841033', '1132549863026120', '酒店:克拉玛依宾馆', {
      arrival_date: '2026-10-18', departure_date: '2026-10-22', settle_amtc: '1680.00'
    }),

    o('202611841056', '1132550246785656', '火车票:北京南-济南西', {
      order_type: '32', takeoff_date: '2026-11-11', settle_amtc: '184.50', ticket_status: '0'
    }),

    o('202611843462', '1132550287363625', '酒店:湛江银湾国际大酒店', {
      arrival_date: '2026-11-10', departure_date: '2026-11-11', settle_amtc: '393.00'
    }),
    o('202611843462', '1132550307432145', '酒店:湛江银湾国际大酒店', {
      arrival_date: '2026-11-11', departure_date: '2026-11-15', settle_amtc: '1615.00'
    }),

    o('202611848331', '1132550597165090', '机票:北京-成都', { takeoff_date: '2026-11-06', settle_amtc: '1060.00' }),
    o('202611848331', '1132550496455950', '火车票:天府机场-成都东', {
      order_type: '32', takeoff_date: '2026-11-07', settle_amtc: '34.00', ticket_status: '2'
    }),

    o('202611851583', '1132550831709001', '机票:北京-上海', { takeoff_date: '2026-11-19', settle_amtc: '1120.00' }),

    // 紧急行程
    o('', '1132550900010001', '酒店:北京首都机场希尔顿', {
      arrival_date: '2026-11-03', departure_date: '2026-11-04', settle_amtc: '680.00'
    }),
    o('', '1132550900010002', '机票:北京-广州', { takeoff_date: '2026-11-04', settle_amtc: '1560.00' })
  ];

  var state = {
    selected: [],   // 已选订单（对应 orders_init 返回的 orders）
    lastQuery: null // 最近一次 settle_load 的查询条件
  };

  function clone(x) {
    return JSON.parse(JSON.stringify(x));
  }

  function isSelected(order_no) {
    return state.selected.some(function (s) { return s.order_no === order_no; });
  }

  window.__CASE = {
    component: 'InsDef3005',
    props: { divider: true, datacheck_msg: '' },
    deps: ['saap/component/datacheck-alert.js'],
    mock: {
      // CUP 才展示差旅行程选项卡（真实页面按单位切换）
      loadCommon: {
        success: true,
        objectMap: { comJo: { unit_code: 'CUP', unit_name: '中国石油大学（北京）' } }
      },
      orders_loadFilter: function () {
        return { success: true, isOvertime: false, objectMap: { applys: TRIPS } };
      },
      orders_init: function () {
        return { success: true, isOvertime: false, objectMap: { orders: clone(state.selected) } };
      },
      settle_load: function (cfg) {
        var d = cfg.data || {};
        state.lastQuery = { trip_id: d.trip_id, includeSFlag: d.includeSFlag };
        return { success: true, isOvertime: false };
      },
      settle_pagging: function () {
        var q = state.lastQuery || {};
        var tid = String(q.trip_id === undefined || q.trip_id === null ? '' : q.trip_id);
        var includeS = q.includeSFlag === 'T';
        var page = 1;
        var list = pool.filter(function (row) {
          if (isSelected(row.order_no)) return false;
          var t = row.trip_id || '';
          if (tid === 'S') return t === '';
          if (t === tid) return true;
          return includeS && t === '';
        });
        return {
          success: true,
          isOvertime: false,
          pagging: [10, page, list.length],
          list: clone(list)
        };
      },
      orders_add: function (cfg) {
        var d = cfg.data || {};
        if (d.trip_id !== undefined && d.trip_id !== null && d.trip_id !== '') {
          var tid = String(d.trip_id);
          pool.forEach(function (row) {
            var hit = tid === 'S' ? row.trip_id === '' : row.trip_id === tid;
            if (hit && !isSelected(row.order_no)) state.selected.push(clone(row));
          });
        } else if (d.order_no) {
          var it = pool.filter(function (row) { return row.order_no === d.order_no; })[0];
          if (it && !isSelected(it.order_no)) state.selected.push(clone(it));
        }
        return { success: true, isOvertime: false };
      },
      orders_cancel: function (cfg) {
        var d = cfg.data || {};
        if (d.trip_id !== undefined && d.trip_id !== null && d.trip_id !== '') {
          var tid = String(d.trip_id);
          state.selected = state.selected.filter(function (row) {
            if (tid === 'S') return !!row.trip_id;
            return row.trip_id !== tid;
          });
        } else if (d.order_no) {
          state.selected = state.selected.filter(function (row) { return row.order_no !== d.order_no; });
        }
        return { success: true, isOvertime: false };
      },
      orders_ticket_offline: function (cfg) {
        var d = cfg.data || {};
        pool.forEach(function (row) {
          if (row.order_no === d.order_no) row.ticket_status = String(d.ticket_status);
        });
        state.selected.forEach(function (row) {
          if (row.order_no === d.order_no) row.ticket_status = String(d.ticket_status);
        });
        return { success: true, isOvertime: false };
      },
      orders_datacheck: { success: true, isOvertime: false }
    }
  };
})();
