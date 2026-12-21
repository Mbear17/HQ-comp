// expense-apply-fund 报账-选经费卡 —— 假数据（内存态：选/取消经费、搜索过滤都会即时反映）
(function () {
  var state = {
    vApplyId: 'APPLY20260001',
    // 每个项目同时带顶层字段（fundDataDiff 用的 subitem_mode/balance_val/_prop）与 prjGrant0 结构
    // 8 个项目覆盖：状态 正常/已封存/已结题、余额为零、无查看权限(grantAuth=F)、无分项预算(subitem_mode≠N)、选择前提示(grant06)
    all: [
      {
        prj_code: 'PRJ2026001',
        prj_name: '国家自然科学基金（面上项目）',
        statusCN: '正常',
        subitem_mode: 'N',
        balance_val: '128000.00',
        _prop: { fzr: '张伟', close_date: '2027-12-31', grantAuth: true }
      },
      {
        prj_code: 'PRJ2026002',
        prj_name: '横向课题-智慧校园平台研发',
        statusCN: '正常',
        subitem_mode: 'N',
        balance_val: '56800.50',
        _prop: { fzr: '李娜', close_date: '2026-12-31', grantAuth: true }
      },
      {
        prj_code: 'PRJ2026003',
        prj_name: '教学改革专项经费',
        statusCN: '正常',
        subitem_mode: 'N',
        balance_val: '0.00',
        _prop: { fzr: '王强', close_date: '2026-06-30', grantAuth: true }
      },
      {
        prj_code: 'PRJ2026004',
        prj_name: '实验室建设与设备维护',
        statusCN: '正常',
        subitem_mode: 'N',
        balance_val: '3200.00',
        _prop: { fzr: '赵敏', close_date: '2028-03-31', grantAuth: false }
      },
      {
        prj_code: 'PRJ2026005',
        prj_name: '人才引进专项经费',
        statusCN: '已封存',
        subitem_mode: 'F',
        balance_val: '15000.00',
        _prop: { fzr: '陈晨', close_date: '2026-09-30', grantAuth: true }
      },
      {
        prj_code: 'PRJ2026006',
        prj_name: '校企合作联合实验室',
        statusCN: '已结题',
        subitem_mode: 'N',
        balance_val: '8600.00',
        _prop: { fzr: '刘洋', close_date: '2026-05-31', grantAuth: true }
      },
      {
        prj_code: 'PRJ2026007',
        prj_name: '大型仪器共享基金',
        statusCN: '正常',
        subitem_mode: 'F',
        balance_val: '45000.00',
        _prop: { fzr: '孙浩', close_date: '2027-06-30', grantAuth: true }
      },
      {
        prj_code: 'PRJ2026008',
        prj_name: '重点教改项目培育',
        statusCN: '正常',
        subitem_mode: 'N',
        balance_val: '23456.78',
        grant06: '该项目为重点培育专项，选择前请确认已列入年度教改计划！',
        _prop: { fzr: '周琳', close_date: '2027-09-30', grantAuth: true }
      }
    ],
    checkedCodes: ['PRJ2026001', 'PRJ2026002']
  };

  function ok() {
    return { success: true };
  }

  function toInitPrj(p) {
    return {
      prj_code: p.prj_code,
      prj_name: p.prj_name,
      prj_charge: (p._prop && p._prop.fzr) || '-',
      prjGrant0: {
        statusCN: p.statusCN,
        subitem_mode: p.subitem_mode,
        balance_val: p.balance_val,
        _prop: {
          close_date: p._prop && p._prop.close_date,
          grantAuth: p._prop && p._prop.grantAuth
        }
      }
    };
  }

  function listResp(cfg) {
    var d = (cfg && cfg.data) || {};
    var kw = String(d.vague || '').trim();
    var bal = d.bal || 'F';
    var susp = d.susp || 'F';
    var list = state.all.filter(function (p) {
      if (kw && (p.prj_code + p.prj_name).indexOf(kw) < 0) return false;
      if (bal !== 'T' && Number(p.balance_val) === 0) return false;
      return true;
    });
    return { success: true, pagging: [10, 1, list.length], list: list };
  }

  window.__CASE = {
    component: 'CptExpenseApplyFund',
    props: {},
    deps: [],
    mock: {
      // CUP：展示「包含已结题项目」与「结题日期」列
      loadCommon: {
        success: true,
        objectMap: { comJo: { unit_code: 'CUP', unit_name: '中国石油大学' } }
      },
      fund_init: function () {
        var checked = state.all.filter(function (p) {
          return state.checkedCodes.indexOf(p.prj_code) >= 0;
        });
        return {
          success: true,
          objectMap: {
            vApplyId: state.vApplyId,
            prjDtls: checked.map(toInitPrj)
          }
        };
      },
      fund_load: listResp,
      fund_pagging: listResp,
      fund_save: function (cfg) {
        var codes = String((cfg.data && cfg.data.prjCodes) || '');
        state.checkedCodes = codes ? codes.split(',').filter(Boolean) : [];
        return ok();
      },
      fund_next: { success: true, objectMap: { czfiList: [] } },
      fund_budget: function () {
        // 明细 5 行 + 合计：bgt_amt=a1+a2+a3，余额=bgt_amt-执行数-预扣数，各行与合计自洽
        return {
          success: true,
          objectMap: {
            bgtamts: [
              { dm: '01', dmm: '设备费', a1: '100000', a2: '5000', a3: '0', bm0a: '45000', zzzc0a: '2000', balance_val: '58000' },
              { dm: '02', dmm: '材料费', a1: '28000', a2: '0', a3: '2000', bm0a: '12000', zzzc0a: '500', balance_val: '17500' },
              { dm: '03', dmm: '差旅费', a1: '15000', a2: '0', a3: '0', bm0a: '6800', zzzc0a: '300', balance_val: '7900' },
              { dm: '04', dmm: '会议费', a1: '8000', a2: '0', a3: '0', bm0a: '3200', zzzc0a: '0', balance_val: '4800' },
              { dm: '05', dmm: '劳务费', a1: '35000', a2: '0', a3: '0', bm0a: '18000', zzzc0a: '1000', balance_val: '16000' }
            ],
            bgtTotal: { dm: '合计', dmm: '', a1: '186000', a2: '5000', a3: '2000', bm0a: '85000', zzzc0a: '3800', balance_val: '104200' },
            flder: {
              flds: [
                { field_name: '项目类别', value: '纵向' },
                { field_name: '项目负责人', value: '张伟' },
                { field_name: '依托单位', value: 'XX大学' },
                { field_name: '资金来源', value: '国家自然科学基金委员会' },
                { field_name: '执行期限', value: '2026-01-01 至 2027-12-31' }
              ]
            }
          }
        };
      },
      // 导出：返回成功让组件走到 location.href 下载跳转，由 shell 统一下载拦截提示
      fund_budget_export: { success: true, objectMap: { OutfileName: '经费预算明细.xlsx' } },
      // 新增经费项目弹窗（apply_type=60 才会出现，预置 mock 以防触发）
      vs_depart: {
        success: true,
        objectMap: {
          vs_dpt: [
            { dpt_code: 'D001', dpt_name: '科研处' },
            { dpt_code: 'D002', dpt_name: '财务处' },
            { dpt_code: 'D003', dpt_name: '教务处' },
            { dpt_code: 'D004', dpt_name: '研究生院' },
            { dpt_code: 'D005', dpt_name: '实验室与设备管理处' },
            { dpt_code: 'D006', dpt_name: '国际交流与合作处' }
          ]
        }
      },
      staffSearch: {
        success: true,
        objectMap: {
          staffs: [
            { uni_no: 'U001', name: '张三', dpt_name: '科研处' },
            { uni_no: 'U002', name: '李四', dpt_name: '财务处' },
            { uni_no: 'U003', name: '王五', dpt_name: '教务处' },
            { uni_no: 'U004', name: '赵六', dpt_name: '研究生院' },
            { uni_no: 'U005', name: '钱七', dpt_name: '实验室与设备管理处' }
          ]
        }
      }
    }
  };
})();
