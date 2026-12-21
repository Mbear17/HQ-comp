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

  // 出差人员（编辑态下拉）：seat_stdlevel 决定选人后回填的差标等级
  var teams = [
    { traveller_uid: '2015900030', traveller_name: '左洁', seat_stdlevel: '2' },
    { traveller_uid: '2025216783', traveller_name: '郝一帆', seat_stdlevel: '3' },
    { traveller_uid: '2023108345', traveller_name: '王云金', seat_stdlevel: '1' },
    { traveller_uid: '2022085641', traveller_name: '张建隆', seat_stdlevel: '3' },
    { traveller_uid: '2024123456', traveller_name: '李思远', seat_stdlevel: '2' }
  ];

  // 交通工具 / 舱位等级备选：交通工具下拉由 seats 去重得出
  var seats = [
    { traffic_type: '飞机', seat_level: '经济舱' },
    { traffic_type: '飞机', seat_level: '公务舱' },
    { traffic_type: '飞机', seat_level: '头等舱' },
    { traffic_type: '火车', seat_level: '二等座' },
    { traffic_type: '火车', seat_level: '一等座' },
    { traffic_type: '火车', seat_level: '商务座' },
    { traffic_type: '轮船', seat_level: '普通舱' },
    { traffic_type: '轮船', seat_level: '一等舱' },
    { traffic_type: '汽车', seat_level: '大巴' },
    { traffic_type: '汽车', seat_level: '商务车' }
  ];

  // 职级备选（TravelRank，组件暂存于 rankOptions）
  var rank = [
    { grid_code: '1', grid_name: '正高' },
    { grid_code: '2', grid_name: '副高' },
    { grid_code: '3', grid_name: '中级' },
    { grid_code: '4', grid_name: '初级' }
  ];

  var state = {
    nextOrd: 700,
    showOverFlag: 'F',
    overFlag: 'F',
    // 按人员分组（相邻同 uid 行在只读态会做行合并），覆盖 部级/司局级/其他人员 三种差标、
    // 火车/飞机/轮船/汽车 四种交通工具、多种舱位，以及 traveller_std_CN 有值 / 回退 getStdLevelName 两种显示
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
        seat_grade: '一等座',
        transport_ticket: 312.0,
        transport_amt: 312.0,
        data_src: '1',
        _prop: {}
      },
      {
        ord: 300,
        traveller_uid: '2025216783',
        traveller_name: '郝一帆',
        traveller_std: '3',
        // 无 traveller_std_CN：只读态回退 getStdLevelName(traveller_std) 显示
        riding_date: '2026-11-11',
        station_from: '北京首都',
        station_to: '成都天府',
        traffic_type: '飞机',
        seat_grade: '经济舱',
        transport_ticket: 780.0,
        transport_amt: 780.0,
        data_src: '1',
        _prop: {}
      },
      {
        ord: 400,
        traveller_uid: '2025216783',
        traveller_name: '郝一帆',
        traveller_std: '3',
        riding_date: '2026-11-14',
        station_from: '成都天府',
        station_to: '北京首都',
        traffic_type: '飞机',
        seat_grade: '公务舱',
        transport_ticket: 2360.0,
        transport_amt: 2160.0,
        data_src: '1',
        _prop: {}
      },
      {
        ord: 500,
        traveller_uid: '2023108345',
        traveller_name: '王云金',
        traveller_std: '1',
        traveller_std_CN: '部级',
        riding_date: '2026-11-18',
        station_from: '上海吴淞',
        station_to: '舟山普陀',
        traffic_type: '轮船',
        seat_grade: '一等舱',
        transport_ticket: 260.0,
        transport_amt: 260.0,
        data_src: '1',
        _prop: {}
      },
      {
        ord: 600,
        traveller_uid: '2023108345',
        traveller_name: '王云金',
        traveller_std: '1',
        traveller_std_CN: '部级',
        riding_date: '2026-11-19',
        station_from: '湛江吴川机场',
        station_to: '湛江银湾国际大酒店',
        traffic_type: '汽车',
        seat_grade: '商务车',
        transport_ticket: 380.0,
        transport_amt: 380.0,
        data_src: '2',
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
      TravelRank: { success: true, objectMap: { rank: rank } },
      traffic_editinit: function () {
        return {
          success: true,
          objectMap: {
            teams: teams,
            seats: seats,
            stdlevels: stdlevels,
            showOverFlag: state.showOverFlag,
            overFlag: state.overFlag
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
      travel_overstd: function (cfg) {
        state.overFlag = String((cfg.data && cfg.data.overFlag) || 'F');
        return ok();
      },
      // 以下为保留未调用接口，顺手 mock 成功避免漏网警告
      expend_load: { success: true, objectMap: { expendDefs: [] } },
      busi_save: ok(),
      car_save: ok()
    }
  };
})();
