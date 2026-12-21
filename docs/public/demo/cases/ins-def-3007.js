// ins-def-3007 国际差旅报销 —— 假数据（含国外城市间交通费 2011 → 差旅明细；币种汇率表）
(function () {
  var V_APPLY_ID = 'BT20261201001';

  // 国际差旅的外币/汇率（接口 load 返回 fctype）
  var FCTYPE = [
    { fc_code: 'USD', fc_name: '美元' },
    { fc_code: 'EUR', fc_name: '欧元' },
    { fc_code: 'JPY', fc_name: '日元' },
    { fc_code: 'HKD', fc_name: '港币' },
    { fc_code: 'GBP', fc_name: '英镑' }
  ];

  // 业务单上的外币金额（接口 load 返回 expendfc）：
  // 每条 push 进对应 expend_code 的金额行，fc_code/fc_rate 会回填到币种表并参与汇率表（fc_money>0 才展示）
  var EXPENDFC = [
    { expend_code: '25-0087', fc_code: 'USD', fc_amt: '1200', fc_rate: '712.35' },
    { expend_code: '25-0087', fc_code: 'EUR', fc_amt: '860', fc_rate: '780.50' },
    { expend_code: '25-0088', fc_code: 'JPY', fc_amt: '185000', fc_rate: '4.85' },
    { expend_code: '25-0089', fc_code: 'USD', fc_amt: '400', fc_rate: '712.35' }
  ];

  // 费用项目（busiDefs）：
  // 2512=总金额（页面只展示合计行输入框），2011/2012/2013=明细费用（每项渲染一组外币金额输入）
  var BUSI_DEFS = [
    { expend_code: '25-0099', expend_name: '国际旅费', amt_dealtype: '2512', e_desc: '国际差旅报销总金额' },
    { expend_code: '25-0087', expend_name: '国外城市间交通费', amt_dealtype: '2011', e_desc: '出国（境）城市间交通费' },
    { expend_code: '25-0088', expend_name: '国外住宿费', amt_dealtype: '2012', e_desc: '出国（境）住宿费' },
    { expend_code: '25-0089', expend_name: '国外伙食费', amt_dealtype: '2013', e_desc: '出国（境）伙食费' }
  ];

  // 差旅明细（car25 子组件）：transport_no 取值需在 铁路客运/飞机/轮船/客车/其他工具 之内
  var SITE_DTLS = [
    {
      apply_id: V_APPLY_ID,
      date_departure: '2026-11-10',
      date_arrive: '2026-11-20',
      site_departure: '北京',
      site_destination: '波士顿',
      transport_no: '飞机',
      traveller_cnt: '2'
    },
    {
      apply_id: V_APPLY_ID,
      date_departure: '2026-11-13',
      date_arrive: '2026-11-15',
      site_departure: '波士顿',
      site_destination: '纽约',
      transport_no: '铁路客运',
      traveller_cnt: '2'
    },
    {
      apply_id: V_APPLY_ID,
      date_departure: '2026-11-20',
      date_arrive: '2026-11-22',
      site_departure: '纽约',
      site_destination: '北京',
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
            invoice_cnt: '5',
            app_params01: '[(2015900030/左洁#副高),(2025216783/郝一帆#讲师),(2023108345/王云金#正高)]'
          },
          vApplyId: V_APPLY_ID
        }
      },
      // 加载外币定义 + 已填外币金额 + 差旅明细（组件和差旅明细子组件共用同一接口）
      load: {
        success: true,
        objectMap: {
          fctype: FCTYPE,
          expendfc: EXPENDFC,
          siteDtls: SITE_DTLS
        }
      },
      // 职级备选（car25 人员标签下拉按 grid_name 取值，grid_code 需非空）
      TravelRank: {
        success: true,
        objectMap: {
          rank: [
            { grid_code: '1', grid_name: '正高' },
            { grid_code: '2', grid_name: '副高' },
            { grid_code: '3', grid_name: '中级' },
            { grid_code: '4', grid_name: '初级' },
            { grid_code: '5', grid_name: '讲师' },
            { grid_code: '6', grid_name: '其他' }
          ]
        }
      },
      // 出差人员选择弹窗（ExpenseApplyTravelStaffOld）
      tra_staffSearch: {
        success: true,
        list: [
          { uni_no: '2015900030', name: '左洁', dpt_name: '财务处' },
          { uni_no: '2025216783', name: '郝一帆', dpt_name: '计算机学院' },
          { uni_no: '2023108345', name: '王云金', dpt_name: '科研院' },
          { uni_no: '2022085641', name: '张建隆', dpt_name: '审计处' },
          { uni_no: '2024123456', name: '李思远', dpt_name: '教务处' },
          { uni_no: '2019034521', name: '顾天浩', dpt_name: '地球与海洋科学学院' },
          { uni_no: '2021045678', name: '闫炜', dpt_name: '化学与生物工程学院' },
          { uni_no: '2020078912', name: '周乾龙', dpt_name: '机械工程学院' },
          { uni_no: '2018065432', name: '董恩佳', dpt_name: '能源与环境学院' },
          { uni_no: '2017091234', name: '闻吉鹏', dpt_name: '文法学院' }
        ],
        pagging: [10, 1, 10]
      },
      saveTravel: { success: true },
      saveCurrencys: { success: true },
      car_save: { success: true },
      busi_save: { success: true }
    }
  };
})();
