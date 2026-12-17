// ins-def-3003 住宿及补助 —— 假数据（内存态：添加 / 保存 / 统一安排 / 删除都会反映到列表）
(function () {
  var provMap = {
    '湖南省': [
      { std_ord: '430100', city: '长沙市' },
      { std_ord: '430200', city: '株洲市' }
    ],
    '北京市': [{ std_ord: '110100', city: '北京市' }],
    '上海市': [{ std_ord: '310100', city: '上海市' }],
    '广东省': [{ std_ord: '440100', city: '广州市' }]
  };

  var travelStds = [
    { std_ord: '430100', hotel_std1: 500, hotel_std2: 350, hotel_std3: 300, hotel_hotdays: '7-8月', hotel_hot1: 600, hotel_hot2: 420, hotel_hot3: 360, meals_std: 100, transport_std: 80 },
    { std_ord: '430200', hotel_std1: 450, hotel_std2: 320, hotel_std3: 280, hotel_hotdays: '7-8月', hotel_hot1: 540, hotel_hot2: 380, hotel_hot3: 340, meals_std: 100, transport_std: 80 },
    { std_ord: '110100', hotel_std1: 650, hotel_std2: 450, hotel_std3: 400, hotel_hotdays: '', hotel_hot1: 0, hotel_hot2: 0, hotel_hot3: 0, meals_std: 100, transport_std: 80 },
    { std_ord: '310100', hotel_std1: 600, hotel_std2: 420, hotel_std3: 360, hotel_hotdays: '', hotel_hot1: 0, hotel_hot2: 0, hotel_hot3: 0, meals_std: 100, transport_std: 80 },
    { std_ord: '440100', hotel_std1: 580, hotel_std2: 400, hotel_std3: 340, hotel_hotdays: '', hotel_hot1: 0, hotel_hot2: 0, hotel_hot3: 0, meals_std: 100, transport_std: 80 }
  ];

  var teamdtls = [
    { traveller_uid: '2015900030', traveller_name: '左洁' },
    { traveller_uid: '2025216783', traveller_name: '郝一帆' },
    { traveller_uid: '2023108345', traveller_name: '王云金' }
  ];

  var stdlevels = [
    { level_no: '1', level_name: '部级' },
    { level_no: '2', level_name: '司局级' },
    { level_no: '3', level_name: '其他人员' }
  ];

  var state = {
    nextOrd: 300,
    hotels: [
      {
        ord: '100',
        grp_ord: '100',
        grp_id: '1',
        traveller_uid: '2015900030',
        traveller_name: '左洁',
        traveller_cnt: '0',
        partner_uid: JSON.stringify([{ traveller_uid: '2025216783', traveller_name: '郝一帆' }]),
        room_stdlevel: '2',
        std_ord: '430100',
        stay_date: '2026-11-10',
        stay_days: '3',
        travel_days: '5',
        hot_period: '',
        std_hotel: 350,
        std_hotelsum: 1050,
        cost_hotel: 980,
        std_meals: 100,
        cost_meals: 300,
        std_traffic: 80,
        cost_traffic: 240,
        arrang_flag: '0',
        stustd_flag: '0',
        children: []
      },
      {
        ord: '200',
        grp_ord: '200',
        grp_id: '2',
        traveller_uid: '2023108345',
        traveller_name: '王云金',
        traveller_cnt: '0',
        partner_uid: '[]',
        room_stdlevel: '3',
        std_ord: '430100',
        stay_date: '2026-11-10',
        stay_days: '3',
        travel_days: '5',
        hot_period: '',
        std_hotel: 300,
        std_hotelsum: 900,
        cost_hotel: 900,
        std_meals: 100,
        cost_meals: 300,
        std_traffic: 80,
        cost_traffic: 240,
        arrang_flag: '0',
        stustd_flag: '0',
        children: []
      }
    ]
  };

  function ok() {
    return { success: true };
  }

  function findStd(stdOrd) {
    for (var i = 0; i < travelStds.length; i++) {
      if (travelStds[i].std_ord === stdOrd) return travelStds[i];
    }
    return null;
  }

  window.__CASE = {
    component: 'InsDef3003',
    props: { detail: false, apply_id: '', datacheck_msg: '', divider: true },
    deps: [
      'saap/component/datacheck-alert.js',
      'saap/js/expense_apply_car21.js' // ExpenseApplyTravelStandard21：住宿及补贴标准弹窗
    ],
    mock: {
      hotel_loadFilter: {
        success: true,
        objectMap: {
          teamdtls: teamdtls,
          stdlevels: stdlevels,
          showOverFlag: 'F',
          overFlag: 'F'
        }
      },
      tra_init: {
        success: true,
        objectMap: { provMap: provMap, travelStds: travelStds }
      },
      hotel_load: function () {
        return { success: true, objectMap: { hoteldtls: state.hotels } };
      },
      query_load_TravelV2Hotel: function () {
        return { success: true, objectMap: { hoteldtls: state.hotels } };
      },
      hotel_add: function (cfg) {
        var d = cfg.data || {};
        var uids = String(d.traveller_uids || '').split(',').filter(function (x) { return !!x; });
        var std = findStd(d.std_ord);
        uids.forEach(function (uid) {
          var person = teamdtls.filter(function (p) { return p.traveller_uid === uid; })[0] || { traveller_name: uid };
          state.nextOrd += 100;
          var ord = String(state.nextOrd);
          var stayDays = Number(d.stay_days) || 0;
          var stdHotel = std ? std.hotel_std3 : 0;
          state.hotels.push({
            ord: ord,
            grp_ord: ord,
            grp_id: ord,
            traveller_uid: uid,
            traveller_name: person.traveller_name || '',
            traveller_cnt: '0',
            partner_uid: '[]',
            room_stdlevel: '3',
            std_ord: d.std_ord || '',
            stay_date: d.stay_date || '',
            stay_days: String(stayDays),
            travel_days: String(d.travel_days || ''),
            hot_period: std ? (std.hotel_hotdays || '') : '',
            std_hotel: stdHotel,
            std_hotelsum: stdHotel * stayDays,
            cost_hotel: 0,
            std_meals: std ? std.meals_std : 0,
            cost_meals: 0,
            std_traffic: std ? std.transport_std : 0,
            cost_traffic: 0,
            arrang_flag: '0',
            stustd_flag: '0',
            children: []
          });
        });
        return ok();
      },
      hotel_save: function (cfg) {
        var parsed = null;
        try {
          parsed = JSON.parse((cfg.data && cfg.data.formDatas) || '[]');
        } catch (e) {
          parsed = null;
        }
        if (Array.isArray(parsed)) {
          state.hotels = parsed;
        }
        return ok();
      },
      hotel_arrang: function (cfg) {
        var flag = String((cfg.data && cfg.data.arrang_flag) || '0');
        state.hotels.forEach(function (h) { h.arrang_flag = flag; });
        return ok();
      },
      hotel_overstd: ok(),
      hotel_datacheck: ok(),
      // 以下为保留未调用接口
      expend_load: { success: true, objectMap: { expendDefs: [] } },
      busi_save: ok(),
      car_save: ok()
    }
  };
})();
