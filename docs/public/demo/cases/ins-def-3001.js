// ins-def-3001 出差人员列表 —— 假数据（内存态：添加/删除/保存/切行程状态都会即时反映）
(function () {
  var APPLY_ID = 'BT20261201001';
  var NOTE_ID = '202611100001';

  var state = {
    nextOrd: 700,
    // 出差人员：覆盖 职级/类别（校领导/一般在职人员/学生/退休人员/外单位人员）、
    // 职称（二级教授及以上/三、四级教授/其他/讲师）、审批单号（正常单号 / 未出行）等显示分支
    teamdtls: [
      {
        apply_id: APPLY_ID,
        ord: 100,
        traveller_uid: '2015900030',
        traveller_name: '左洁',
        traveller_type: '一般在职人员',
        traveller_title: '讲师',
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
        traveller_type: '校领导',
        traveller_title: '二级教授及以上',
        date_departure: '2026-11-10',
        date_return: '2026-11-15',
        std_ord: '430100',
        request_appid: NOTE_ID
      },
      {
        apply_id: APPLY_ID,
        ord: 300,
        traveller_uid: '2023108345',
        traveller_name: '王云金',
        traveller_type: '学生',
        traveller_title: '其他',
        date_departure: '2026-11-10',
        date_return: '2026-11-15',
        std_ord: '430100',
        request_appid: NOTE_ID
      },
      {
        apply_id: APPLY_ID,
        ord: 400,
        traveller_uid: '2022085641',
        traveller_name: '张建隆',
        traveller_type: '退休人员',
        traveller_title: '三、四级教授',
        date_departure: '2026-11-10',
        date_return: '2026-11-15',
        std_ord: '430100',
        request_appid: NOTE_ID
      },
      {
        apply_id: APPLY_ID,
        ord: 500,
        traveller_uid: '2024123456',
        traveller_name: '李思远',
        traveller_type: '外单位人员',
        traveller_title: '其他',
        date_departure: '2026-11-10',
        date_return: '2026-11-15',
        std_ord: '430100',
        request_appid: NOTE_ID
      },
      {
        // 校外临时人员：工号为 *ord（添加人员弹窗校外分支的产物），未出行状态
        apply_id: APPLY_ID,
        ord: 600,
        traveller_uid: '*600',
        traveller_name: '陈访',
        traveller_type: '外单位人员',
        traveller_title: '三、四级教授',
        date_departure: '2026-11-10',
        date_return: '2026-11-15',
        std_ord: '430100',
        request_appid: '未出行'
      }
    ],
    // 人员选择弹窗（ExpenseApplyTravelStaffNew）：12 条，可翻页（每页 10 条）
    staffLib: [
      { uni_no: '2015900030', name: '左洁', dpt_name: '财务处' },
      { uni_no: '2025216783', name: '郝一帆', dpt_name: '计算机学院' },
      { uni_no: '2023108345', name: '王云金', dpt_name: '科研院' },
      { uni_no: '2022085641', name: '张建隆', dpt_name: '审计处' },
      { uni_no: '2024123456', name: '李思远', dpt_name: '教务处' },
      { uni_no: '2019034521', name: '顾天浩', dpt_name: '地球与海洋科学学院' },
      { uni_no: '2021045678', name: '闫炜', dpt_name: '化学与生物工程学院' },
      { uni_no: '2020078912', name: '周乾龙', dpt_name: '机械工程学院' },
      { uni_no: '2018065432', name: '董恩佳', dpt_name: '能源与环境学院' },
      { uni_no: '2017091234', name: '闻吉鹏', dpt_name: '文法学院' },
      { uni_no: '2016012345', name: '赵敏行', dpt_name: '数学与统计学院' },
      { uni_no: '2014098765', name: '孙立诚', dpt_name: '物理学院' }
    ]
  };

  function ok() {
    return { success: true };
  }

  // USTB 定制的「差标等级」列按 room_stdlevel 匹配 hotel_loadFilter 返回的 stdlevels，初始数据补上
  state.teamdtls.forEach(function (r, i) {
    r.room_stdlevel = String((i % 3) + 1);
  });

  function pageList(list, page, size) {
    var p = Number(page) > 0 ? Number(page) : 1;
    var s = Number(size) > 0 ? Number(size) : 10;
    return {
      list: list.slice((p - 1) * s, p * s),
      page: p,
      total: list.length
    };
  }

  function matchVague(row, vague) {
    if (!vague) return true;
    var v = String(vague);
    return String(row.uni_no).indexOf(v) >= 0 ||
      String(row.name).indexOf(v) >= 0 ||
      String(row.dpt_name).indexOf(v) >= 0;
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
      // USTB 定制：差标等级下拉选项（hotel_filter 无条件请求）
      hotel_loadFilter: {
        success: true,
        objectMap: {
          stdlevels: [
            { level_no: '1', level_name: '部级' },
            { level_no: '2', level_name: '司局级' },
            { level_no: '3', level_name: '其他人员' }
          ]
        }
      },
      // unit_code 走 mock.js 动态 loadCommon（版本选择：标准版 / USTB 定制）
      staff_load: function () {
        return { success: true, objectMap: { teamdtls: state.teamdtls } };
      },
      // 查看模式（detail）：与 staff_load 同构，回填行程起止日 / 目的地 / 行程状态
      query_load_TravelV2Staff: function () {
        return { success: true, objectMap: { teamdtls: state.teamdtls } };
      },
      tra_init: {
        success: true,
        objectMap: {
          provMap: {
            '湖南省': [
              { std_ord: '430100', city: '长沙市', prov: '湖南省' },
              { std_ord: '430200', city: '株洲市', prov: '湖南省' }
            ],
            '北京市': [{ std_ord: '110100', city: '北京市', prov: '北京市' }],
            '上海市': [{ std_ord: '310100', city: '上海市', prov: '上海市' }],
            '广东省': [
              { std_ord: '440100', city: '广州市', prov: '广东省' },
              { std_ord: '440300', city: '深圳市', prov: '广东省' }
            ],
            '浙江省': [{ std_ord: '330100', city: '杭州市', prov: '浙江省' }],
            '四川省': [{ std_ord: '510100', city: '成都市', prov: '四川省' }]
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
      // 出差人员选择弹窗（ExpenseApplyTravelStaffNew）：支持按工号/姓名/部门模糊查询
      tra_staffSearch: function (cfg) {
        var vague = String((cfg.data && cfg.data.vague) || '').trim();
        var filtered = state.staffLib.filter(function (r) { return matchVague(r, vague); });
        var p = pageList(filtered, 1, 10);
        return { success: true, list: p.list, pagging: [10, 1, p.total] };
      },
      pagging: function (cfg) {
        var vague = String((cfg.data && cfg.data.vague) || '').trim();
        var filtered = state.staffLib.filter(function (r) { return matchVague(r, vague); });
        var p = pageList(filtered, cfg.data && cfg.data.page, 10);
        return { success: true, list: p.list, pagging: [10, p.page, p.total] };
      }
    }
  };
})();
