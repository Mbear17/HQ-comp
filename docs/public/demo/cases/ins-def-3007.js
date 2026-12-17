// ins-def-3007 国际差旅报销 —— 假数据（含国外城市间交通费 2011 → 差旅明细；币种汇率表）
(function () {
  var V_APPLY_ID = 'BT20261201001';

  // 国际差旅的外币/汇率（接口 load 返回 fctype）
  var FCTYPE = [
    { fc_code: 'USD', fc_name: '美元' },
    { fc_code: 'EUR', fc_name: '欧元' },
    { fc_code: 'JPY', fc_name: '日元' },
    { fc_code: 'HKD', fc_name: '港币' }
  ];

  // 业务单上的外币金额（接口 load 返回 expendfc）
  var EXPENDFC = [
    { expend_code: '25-0087', fc_code: 'USD', fc_amt: '1200', fc_rate: '712.35' }
  ];

  // 费用项目（busiDefs）：amt_dealtype 2512=总金额（页面只展示合计行），2011=国外城市间交通费（展示差旅明细）
  var BUSI_DEFS = [
    { expend_code: '25-0099', expend_name: '国际旅费', amt_dealtype: '2512', e_desc: '国际差旅报销总金额' },
    { expend_code: '25-0087', expend_name: '国外城市间交通费', amt_dealtype: '2011', e_desc: '出国（境）城市间交通费' }
  ];

  var SITE_DTLS = [
    {
      apply_id: V_APPLY_ID,
      date_departure: '2026-11-10',
      date_arrive: '2026-11-20',
      site_departure: '北京',
      site_destination: '波士顿',
      transport_no: '飞机',
      traveller_cnt: '1'
    }
  ];

  window.__CASE = {
    component: 'InsDef3007',
    props: { divider: true, datacheck_msg: '' },
    deps: [
      'saap/component/datacheck-alert.js',
      'saap/js/expense_apply_car21.js', // InputMoney
      'saap/js/expense_apply_car25.js'  // ExpenseApplyTravelStaffOld / ExpenseApplyTravelCar25
    ],
    mock: {
      // traInit: 业务定义
      busi_load: { success: true, objectMap: { busiDefs: BUSI_DEFS } },
      // traInit: 业务单当前状态（附件数、已选人员、vApplyId）
      car_init: {
        success: true,
        objectMap: {
          apply: {
            invoice_cnt: '2',
            app_params01: '[(2015900030/左洁#副高),(2025216783/郝一帆#讲师)]'
          },
          vApplyId: V_APPLY_ID
        }
      },
      // 加载外币定义 + 已填外币金额（组件和差旅明细子组件共用同一接口）
      load: {
        success: true,
        objectMap: {
          fctype: FCTYPE,
          expendfc: EXPENDFC,
          siteDtls: SITE_DTLS
        }
      },
      // 差旅明细子组件：职级备选
      TravelRank: {
        success: true,
        objectMap: {
          rank: [
            { grid_code: '1', grid_name: '副高' },
            { grid_code: '2', grid_name: '中级' }
          ]
        }
      },
      // 出差人员选择弹窗
      tra_staffSearch: {
        success: true,
        list: [
          { uni_no: '2015900030', name: '左洁', dpt_name: '财务处' },
          { uni_no: '2025216783', name: '郝一帆', dpt_name: '计算机学院' },
          { uni_no: '2023108345', name: '王云金', dpt_name: '科研院' }
        ]
      },
      saveTravel: { success: true },
      saveCurrencys: { success: true },
      car_save: { success: true },
      busi_save: { success: true }
    }
  };
})();
