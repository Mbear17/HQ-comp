// ins-def-3005 选择订单（携程）—— 假数据（内存态：选行程/选订单/取消/紧急行程/火车票线下开票都可交互）
(function () {
  // 演示壳未加载 saap/js/components.js：酒店行「共X晚」渲染用到的全局函数在这里补齐
  if (typeof window.dateDiffDays !== 'function') {
    window.dateDiffDays = function (startDate, endDate) {
      function parseDay(val) {
        if (val === undefined || val === null || val === '') return null;
        var matched = String(val).match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
        if (matched) return new Date(Number(matched[1]), Number(matched[2]) - 1, Number(matched[3]));
        var date = new Date(val);
        if (isNaN(date.getTime())) return null;
        date.setHours(0, 0, 0, 0);
        return date;
      }
      var start = parseDay(startDate);
      var end = parseDay(endDate);
      if (start === null || end === null) return null;
      return Math.round((end - start) / 86400000);
    };
  }

  // 差旅行程卡片（仅 CUP 展示 trip-tab-grid）
  var TRIPS = [
    { apply_id: '202610836131', apply_abst: '报郝一帆成都差旅费' },
    { apply_id: '202611841033', apply_abst: '报顾天浩2026.10.18克拉玛依' },
    { apply_id: '202611841056', apply_abst: '报闫炜2026.11.11-11.14项目调研' },
    { apply_id: '202611843462', apply_abst: '报周乾龙董恩佳闻吉鹏湛江会议' },
    { apply_id: '202611848331', apply_abst: '报张建隆IGS会议' },
    { apply_id: '202611851583', apply_abst: '报王云金2026.11.19-11.22' },
    { apply_id: '202611855021', apply_abst: '报李思远广州调研' },
    { apply_id: '202611860112', apply_abst: '报赵敏行杭州学术会议' }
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

  // 订单池：trip_id === '' 的为「紧急行程」（可选中列表，含分页）；
  // prj_actstatus 覆盖 待报账0/无效订单4/状态异常6/已报销8/无需报销9，
  // ticket_status 覆盖 未申请0/线下开票2/已申请7/已完成8/状态异常6，
  // order_type 覆盖 机票1/酒店2/火车票32（可改开票状态）/用车4
  var pool = [
    // —— 202610836131 成都 ——
    o('202610836131', '1132550246741858', '机票:北京-成都', { takeoff_date: '2026-11-02', settle_amtc: '970.00' }),
    o('202610836131', '1132549863025803', '酒店:全季酒店(成都东郊记忆店)', {
      order_type: '2', arrival_date: '2026-11-02', departure_date: '2026-11-12', settle_amtc: '3365.00'
    }),
    o('202610836131', '1132550831705378', '机票:成都-北京', { takeoff_date: '2026-11-27', settle_amtc: '840.00' }),

    // —— 202611841033 克拉玛依 ——
    o('202611841033', '1132550246781220', '机票:北京-克拉玛依', {
      takeoff_date: '2026-10-18', settle_amtc: '1280.00', prj_actstatus: '8', ticket_status: '8'
    }),
    o('202611841033', '1132549863026120', '酒店:克拉玛依宾馆', {
      order_type: '2', arrival_date: '2026-10-18', departure_date: '2026-10-22', settle_amtc: '1680.00',
      prj_actstatus: '8', ticket_status: '8'
    }),

    // —— 202611841056 项目调研（火车票待开票）——
    o('202611841056', '1132550246785656', '火车票:北京南-济南西', {
      order_type: '32', takeoff_date: '2026-11-11', settle_amtc: '184.50', ticket_status: '0'
    }),

    // —— 202611843462 湛江会议 ——
    o('202611843462', '1132550287363625', '酒店:湛江银湾国际大酒店', {
      order_type: '2', arrival_date: '2026-11-10', departure_date: '2026-11-11', settle_amtc: '393.00',
      prj_actstatus: '4'
    }),
    o('202611843462', '1132550307432145', '酒店:湛江银湾国际大酒店', {
      order_type: '2', arrival_date: '2026-11-11', departure_date: '2026-11-15', settle_amtc: '1615.00'
    }),
    o('202611843462', '1132550307432146', '机票:北京-湛江', { takeoff_date: '2026-11-10', settle_amtc: '1460.00', ticket_status: '7' }),

    // —— 202611848331 IGS会议 ——
    o('202611848331', '1132550597165090', '机票:北京-成都', { takeoff_date: '2026-11-06', settle_amtc: '1060.00' }),
    o('202611848331', '1132550496455950', '火车票:天府机场-成都东', {
      order_type: '32', takeoff_date: '2026-11-07', settle_amtc: '34.00', ticket_status: '2'
    }),

    // —— 202611851583 ——
    o('202611851583', '1132550831709001', '机票:北京-上海', {
      takeoff_date: '2026-11-19', settle_amtc: '950.00', settle_amtp: '170.00', prj_actstatus: '6', ticket_status: '6'
    }),

    // —— 202611855021 广州调研 ——
    o('202611855021', '1132550831709101', '机票:北京-广州', { takeoff_date: '2026-12-03', settle_amtc: '1680.00', prj_actstatus: '9' }),
    o('202611855021', '1132549863026201', '酒店:广州珠江宾馆', {
      order_type: '2', arrival_date: '2026-12-03', departure_date: '2026-12-06', settle_amtc: '1260.00', ticket_status: '7'
    }),

    // —— 202611860112 杭州学术会议 ——
    o('202611860112', '1132550246785701', '火车票:北京南-杭州东', {
      order_type: '32', takeoff_date: '2026-12-08', settle_amtc: '662.00', ticket_status: '7', prj_actstatus: '0'
    }),
    o('202611860112', '1132549863026301', '酒店:杭州西溪宾馆', {
      order_type: '2', arrival_date: '2026-12-08', departure_date: '2026-12-11', settle_amtc: '1590.00', prj_actstatus: '8'
    }),

    // —— 紧急行程（trip_id === ''）：12 条，超过 10 条可翻页 ——
    o('', '1132550900010001', '酒店:北京首都机场希尔顿', {
      order_type: '2', arrival_date: '2026-11-03', departure_date: '2026-11-04', settle_amtc: '680.00', prj_actstatus: '0', ticket_status: '8'
    }),
    o('', '1132550900010002', '机票:北京-广州', { takeoff_date: '2026-11-04', settle_amtc: '1560.00', prj_actstatus: '8', ticket_status: '8' }),
    o('', '1132550900010003', '火车票:北京西-郑州东', {
      order_type: '32', takeoff_date: '2026-11-05', settle_amtc: '309.00', prj_actstatus: '0', ticket_status: '0'
    }),
    o('', '1132550900010004', '机票:上海虹桥-北京首都', { takeoff_date: '2026-11-07', settle_amtc: '825.00', prj_actstatus: '6', ticket_status: '2' }),
    o('', '1132550900010005', '酒店:济南西站亚朵', {
      order_type: '2', arrival_date: '2026-11-12', departure_date: '2026-11-14', settle_amtc: '756.00', prj_actstatus: '4', ticket_status: '7'
    }),
    o('', '1132550900010006', '机票:成都天府-北京大兴', { takeoff_date: '2026-11-16', settle_amtc: '980.00', prj_actstatus: '9', ticket_status: '8' }),
    o('', '1132550900010007', '用车:首都机场-中关村', { order_type: '4', takeoff_date: '2026-11-17', settle_amtc: '126.50', prj_actstatus: '0', ticket_status: '8' }),
    o('', '1132550900010008', '火车票:天津南-北京南', {
      order_type: '32', takeoff_date: '2026-11-20', settle_amtc: '54.50', prj_actstatus: '0', ticket_status: '2'
    }),
    o('', '1132550900010009', '机票:北京-乌鲁木齐', { takeoff_date: '2026-11-22', settle_amtc: '1880.00', prj_actstatus: '0', ticket_status: '6' }),
    o('', '1132550900010010', '酒店:乌鲁木齐锦江国际', {
      order_type: '2', arrival_date: '2026-11-22', departure_date: '2026-11-25', settle_amtc: '1440.00', prj_actstatus: '0', ticket_status: '8'
    }),
    o('', '1132550900010011', '机票:杭州萧山-北京首都', { takeoff_date: '2026-12-11', settle_amtc: '1120.00', prj_actstatus: '4', ticket_status: '8' }),
    o('', '1132550900010012', '火车票:北京南-天津', {
      order_type: '32', takeoff_date: '2026-12-14', settle_amtc: '28.50', prj_actstatus: '0', ticket_status: '7'
    })
  ];

  var state = {
    selected: [],   // 已选订单（对应 orders_init 返回的 orders）：初始无选中，由用户自行添加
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
      // unit_code 走 mock.js 动态 loadCommon（版本选择：标准版 / CUP 差旅行程选项卡）
      orders_loadFilter: function () {
        return { success: true, isOvertime: false, objectMap: { applys: TRIPS } };
      },
      orders_init: function () {
        return { success: true, isOvertime: false, objectMap: { orders: clone(state.selected) } };
      },
      // 查看模式（detail）：后端每条订单带 _prop 展示字段，组件里 {...item, ...item._prop} 展开；
      // 覆盖 经费入账状态 5 种标签、申请开票状态 5 种标签、机票/酒店/火车票/紧急行程 等显示分支
      query_load_TravelV2Orders: function () {
        var rows = [
          o('202610836131', '1132550246741858', '机票:北京-成都', { takeoff_date: '2026-11-02', settle_amtc: '970.00', prj_actstatus: '0', ticket_status: '8' }),
          o('202610836131', '1132549863025803', '酒店:全季酒店(成都东郊记忆店)', {
            order_type: '2', arrival_date: '2026-11-02', departure_date: '2026-11-12', settle_amtc: '3365.00',
            prj_actstatus: '4', ticket_status: '7'
          }),
          o('202611841056', '1132550246785656', '火车票:北京南-济南西', {
            order_type: '32', takeoff_date: '2026-11-11', settle_amtc: '184.50', prj_actstatus: '6', ticket_status: '0'
          }),
          o('202611848331', '1132550496455950', '火车票:天府机场-成都东', {
            order_type: '32', takeoff_date: '2026-11-07', settle_amtc: '34.00', prj_actstatus: '8', ticket_status: '2'
          }),
          o('202611851583', '1132550831709001', '机票:北京-上海', {
            takeoff_date: '2026-11-19', settle_amtc: '950.00', settle_amtp: '170.00', prj_actstatus: '9', ticket_status: '6'
          }),
          o('', '1132550900010002', '机票:北京-广州', { takeoff_date: '2026-11-04', settle_amtc: '1560.00', prj_actstatus: '0', ticket_status: '8' })
        ];
        return {
          success: true,
          isOvertime: false,
          objectMap: {
            orders: rows.map(function (r) { return { order_no: r.order_no, _prop: r }; })
          }
        };
      },
      settle_load: function (cfg) {
        var d = cfg.data || {};
        state.lastQuery = { trip_id: d.trip_id, includeSFlag: d.includeSFlag };
        return { success: true, isOvertime: false };
      },
      settle_pagging: function (cfg) {
        var q = state.lastQuery || {};
        var tid = String(q.trip_id === undefined || q.trip_id === null ? '' : q.trip_id);
        var includeS = q.includeSFlag === 'T';
        var list = pool.filter(function (row) {
          if (isSelected(row.order_no)) return false;
          var t = row.trip_id || '';
          // 标准版（trip_id 为空）：不按行程过滤，返回全部未选订单供用户自行添加
          if (!tid) return true;
          if (tid === 'S') return t === '';
          if (t === tid) return true;
          return includeS && t === '';
        });
        // 分页：page_size 固定 10，pagging = [size, page, total]
        var size = 10;
        var page = Number(cfg.data && cfg.data.page) > 0 ? Number(cfg.data.page) : 1;
        var start = (page - 1) * size;
        return {
          success: true,
          isOvertime: false,
          pagging: [size, page, list.length],
          list: clone(list.slice(start, start + size))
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
