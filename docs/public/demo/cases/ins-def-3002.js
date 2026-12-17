// ins-def-3002 城市间交通 —— 假数据（内存态：编辑保存/删除/新增行会反映到列表）
(function () {
  // 3002 里用的是 axios.post(url, data)（其余组件多为 axios({...})）；
  // 演示壳的 mock.js 只提供了 axios(cfg) 函数，这里补上 .post 适配
  if (window.axios && !window.axios.post) {
    window.axios.post = function (url, data) {
      return window.axios({ method: 'post', url: url, data: data });
    };
  }

  var stdlevels = [
    { level_no: '1', level_name: '部级' },
    { level_no: '2', level_name: '司局级' },
    { level_no: '3', level_name: '其他人员' }
  ];

  var teams = [
    { traveller_uid: '2015900030', traveller_name: '左洁', seat_stdlevel: '2' },
    { traveller_uid: '2025216783', traveller_name: '郝一帆', seat_stdlevel: '3' },
    { traveller_uid: '2023108345', traveller_name: '王云金', seat_stdlevel: '3' }
  ];

  var seats = [
    { traffic_type: '飞机', seat_level: '经济舱' },
    { traffic_type: '飞机', seat_level: '公务舱' },
    { traffic_type: '火车', seat_level: '二等座' },
    { traffic_type: '火车', seat_level: '一等座' },
    { traffic_type: '轮船', seat_level: '普通舱' }
  ];

  var state = {
    nextOrd: 400,
    travels: [
      {
        ord: 100,
        traveller_uid: '2015900030',
        traveller_name: '左洁',
        traveller_std: '2',
        traveller_std_CN: '司局级',
        riding_date: '2026-11-10',
        station_from: '北京南',
        station_to: '济南西',
        traffic_type: '火车',
        seat_grade: '二等座',
        transport_ticket: 184.5,
        transport_amt: 184.5,
        data_src: '1',
        _prop: {}
      },
      {
        ord: 200,
        traveller_uid: '2015900030',
        traveller_name: '左洁',
        traveller_std: '2',
        traveller_std_CN: '司局级',
        riding_date: '2026-11-13',
        station_from: '济南西',
        station_to: '北京南',
        traffic_type: '火车',
        seat_grade: '二等座',
        transport_ticket: 184.5,
        transport_amt: 184.5,
        data_src: '1',
        _prop: {}
      },
      {
        ord: 300,
        traveller_uid: '2025216783',
        traveller_name: '郝一帆',
        traveller_std: '3',
        traveller_std_CN: '其他人员',
        riding_date: '2026-11-11',
        station_from: '北京首都',
        station_to: '成都天府',
        traffic_type: '飞机',
        seat_grade: '经济舱',
        transport_ticket: 780,
        transport_amt: 780,
        data_src: '1',
        _prop: {}
      }
    ]
  };

  function ok() {
    return { success: true };
  }

  window.__CASE = {
    component: 'InsDef3002',
    props: { datacheck_msg: '', detail: false, divider: true },
    deps: ['saap/component/datacheck-alert.js'],
    mock: {
      traffic_load: function () {
        return { success: true, objectMap: { travels: state.travels } };
      },
      TravelRank: { success: true, objectMap: { rank: [] } },
      traffic_editinit: function () {
        return {
          success: true,
          objectMap: {
            teams: teams,
            seats: seats,
            stdlevels: stdlevels,
            showOverFlag: 'F',
            overFlag: 'F'
          }
        };
      },
      traffic_editsave: function (cfg) {
        var raw = cfg.data && cfg.data.formDatas;
        var parsed = null;
        try {
          parsed = JSON.parse(raw);
        } catch (e) {
          parsed = null;
        }
        if (Array.isArray(parsed)) {
          state.travels = parsed;
        } else if (parsed && typeof parsed === 'object') {
          var idx = -1;
          for (var i = 0; i < state.travels.length; i++) {
            if (String(state.travels[i].ord) === String(parsed.ord)) {
              idx = i;
              break;
            }
          }
          if (idx >= 0) {
            state.travels[idx] = parsed;
          } else {
            if (!parsed.ord) {
              state.nextOrd += 100;
              parsed.ord = state.nextOrd;
            }
            state.travels.push(parsed);
          }
        }
        return ok();
      },
      traffic_delete: function (cfg) {
        var ord = String(cfg.data && cfg.data.ord);
        state.travels = state.travels.filter(function (t) { return String(t.ord) !== ord; });
        return ok();
      },
      traffic_datacheck: ok(),
      travel_overstd: ok(),
      // 以下为保留未调用接口，顺手 mock 成功避免漏网警告
      expend_load: { success: true, objectMap: { expendDefs: [] } },
      busi_save: ok(),
      car_save: ok()
    }
  };
})();
