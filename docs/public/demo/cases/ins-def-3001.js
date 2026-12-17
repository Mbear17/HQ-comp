// ins-def-3001 出差人员列表 —— 假数据（内存态：添加/删除/保存/切行程状态都会即时反映）
(function () {
  var APPLY_ID = 'BT20261201001';
  var NOTE_ID = '202611100001';

  var state = {
    nextOrd: 300,
    teamdtls: [
      {
        apply_id: APPLY_ID,
        ord: 100,
        traveller_uid: '2015900030',
        traveller_name: '左洁',
        traveller_type: '一般在职人员',
        traveller_title: '其他',
        date_departure: '2026-11-10',
        date_return: '2026-11-15',
        std_ord: '430100',
        request_appid: NOTE_ID
      },
      {
        apply_id: APPLY_ID,
        ord: 200,
        traveller_uid: '2025216783',
        traveller_name: '郝一帆',
        traveller_type: '副处级',
        traveller_title: '副高',
        date_departure: '2026-11-10',
        date_return: '2026-11-15',
        std_ord: '430100',
        request_appid: NOTE_ID
      }
    ],
    staffLib: [
      { uni_no: '2015900030', name: '左洁', dpt_name: '财务处' },
      { uni_no: '2025216783', name: '郝一帆', dpt_name: '计算机学院' },
      { uni_no: '2023108345', name: '王云金', dpt_name: '科研院' },
      { uni_no: '2022085641', name: '张建隆', dpt_name: '审计处' },
      { uni_no: '2024123456', name: '李思远', dpt_name: '教务处' }
    ]
  };

  function ok() {
    return { success: true };
  }

  window.__CASE = {
    component: 'InsDef3001',
    // 与真实页面 expense_apply_travel.html 传入的 props 对齐
    props: {
      divider: true,
      datacheck_msg: '',
      abroad: 'F'
    },
    deps: [
      'saap/component/datacheck-alert.js',
      'saap/js/expense_apply_car21.js' // ExpenseApplyTravelStaffNew：添加人员弹窗
    ],
    mock: {
      staff_load: function () {
        return { success: true, objectMap: { teamdtls: state.teamdtls } };
      },
      tra_init: {
        success: true,
        objectMap: {
          provMap: {
            '湖南省': [
              { std_ord: '430100', city: '长沙市' },
              { std_ord: '430200', city: '株洲市' }
            ],
            '北京市': [{ std_ord: '110100', city: '北京市' }],
            '上海市': [{ std_ord: '310100', city: '上海市' }],
            '广东省': [{ std_ord: '440100', city: '广州市' }]
          }
        }
      },
      staff_save: function (cfg) {
        var rows = JSON.parse((cfg.data && cfg.data.formDatas) || '[]');
        if (rows.length) state.teamdtls = rows;
        return ok();
      },
      staff_add: function (cfg) {
        var list = JSON.parse((cfg.data && cfg.data.formDatas) || '[]');
        list.forEach(function (it) {
          state.nextOrd += 100;
          state.teamdtls.push({
            apply_id: APPLY_ID,
            ord: it.ord && !isNaN(it.ord) ? it.ord : state.nextOrd,
            traveller_uid: it.uni_no || '',
            traveller_name: it.name || '',
            traveller_type: '',
            traveller_title: '',
            date_departure: '',
            date_return: '',
            std_ord: '',
            request_appid: ''
          });
        });
        return ok();
      },
      staff_del: function (cfg) {
        var ord = Number(cfg.data && cfg.data.ord);
        state.teamdtls = state.teamdtls.filter(function (r) { return r.ord !== ord; });
        return ok();
      },
      staff_datacheck: ok(),
      staff_travel_status: function (cfg) {
        var status = String(cfg.data && cfg.data.status);
        state.teamdtls.forEach(function (r) {
          r.request_appid = status === '0' ? '未出行' : NOTE_ID;
        });
        return ok();
      },
      // 出差人员选择弹窗（ExpenseApplyTravelStaffNew）
      tra_staffSearch: {
        success: true,
        list: state.staffLib,
        pagging: [10, 1, state.staffLib.length]
      },
      pagging: {
        success: true,
        list: state.staffLib,
        pagging: [10, 1, state.staffLib.length]
      }
    }
  };
})();
