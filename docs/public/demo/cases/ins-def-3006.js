// ins-def-3006 选择订单（高德）—— 假数据（内存态：按预定人搜索、选择/取消订单都可交互）
(function () {
  // 订单池：覆盖 申请开票状态 5 种标签（未申请0/线下开票2/状态异常6/已申请7/已完成8）、
  // 预定人与报销人相同/不同、多个预定人、2026-10 ~ 2026-12 的多样订单日期；
  // 共 12 条，超过 10 条可翻页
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
    },
    {
      plat_id: 'AMAP',
      order_no: '1132550246742007',
      request_id: '1132550246742007',
      app_unino: '2019034521',
      app_uniname: '顾天浩',
      push_unino: '2019034521',
      push_uniname: '顾天浩',
      order_abst: '高德打车:克拉玛依机场-克拉玛依宾馆',
      order_date: '2026-10-18',
      order_amt: '54.00',
      ticket_status: '8'
    },
    {
      plat_id: 'AMAP',
      order_no: '1132550246742008',
      request_id: '1132550246742008',
      app_unino: '2021045678',
      app_uniname: '闫炜',
      push_unino: '2021045678',
      push_uniname: '闫炜',
      order_abst: '高德打车:济南西站-高新区管委会',
      order_date: '2026-11-11',
      order_amt: '41.50',
      ticket_status: '2'
    },
    {
      plat_id: 'AMAP',
      order_no: '1132550246742009',
      request_id: '1132550246742009',
      app_unino: '2015900030',
      app_uniname: '左洁',
      push_unino: '2020078912',
      push_uniname: '周乾龙',
      order_abst: '高德打车:北京西站-金融街威斯汀',
      order_date: '2026-11-12',
      order_amt: '68.00',
      ticket_status: '7'
    },
    {
      plat_id: 'AMAP',
      order_no: '1132550246742010',
      request_id: '1132550246742010',
      app_unino: '2018065432',
      app_uniname: '董恩佳',
      push_unino: '2018065432',
      push_uniname: '董恩佳',
      order_abst: '高德打车:湛江银湾酒店-鼎龙湾',
      order_date: '2026-11-13',
      order_amt: '88.50',
      ticket_status: '8'
    },
    {
      plat_id: 'AMAP',
      order_no: '1132550246742011',
      request_id: '1132550246742011',
      app_unino: '2017091234',
      app_uniname: '闻吉鹏',
      push_unino: '2017091234',
      push_uniname: '闻吉鹏',
      order_abst: '高德打车:杭州东站-浙江大学玉泉校区',
      order_date: '2026-12-08',
      order_amt: '73.00',
      ticket_status: '0'
    },
    {
      plat_id: 'AMAP',
      order_no: '1132550246742012',
      request_id: '1132550246742012',
      app_unino: '2016012345',
      app_uniname: '赵敏行',
      push_unino: '2015900030',
      push_uniname: '左洁',
      order_abst: '高德打车:北京首都机场-望京SOHO',
      order_date: '2026-12-15',
      order_amt: '112.00',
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
      // 查看模式（detail）：订单明细直出（无 _prop 包装），字段与 orders_init 一致；
      // 覆盖 5 种开票状态标签
      query_load_TravelV2Orders: function () {
        return {
          success: true,
          isOvertime: false,
          objectMap: { orders: clone([pool[0], pool[1], pool[3], pool[4], pool[5], pool[10]]) }
        };
      },
      settle_load: function (cfg) {
        var d = cfg.data || {};
        state.vague = (d.vague || '').toString().trim();
        return { success: true, isOvertime: false };
      },
      settle_pagging: function (cfg) {
        var list = pool.filter(function (row) {
          return !isSelected(row.order_no) && matchVague(row, state.vague);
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
