// expense-apply-fund 报账-选经费卡 —— 假数据（内存态：选/取消经费、搜索过滤都会即时反映）
(function () {
  var state = {
    vApplyId: 'APPLY20260001',
    // 每个项目同时带顶层字段（fundDataDiff 用的 subitem_mode/balance_val/_prop）与 prjGrant0 结构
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
      }
    ],
    checkedCodes: ['PRJ2026001']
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
        return {
          success: true,
          objectMap: {
            bgtamts: [
              { dm: '01', dmm: '设备费', a1: '100000', a2: '0', a3: '0', bm0a: '20000', zzzc0a: '0', balance_val: '80000' },
              { dm: '02', dmm: '材料费', a1: '28000', a2: '0', a3: '0', bm0a: '12000', zzzc0a: '0', balance_val: '16000' }
            ],
            bgtTotal: { dm: '合计', dmm: '', a1: '128000', a2: '0', a3: '0', bm0a: '32000', zzzc0a: '0', balance_val: '96000' },
            flder: {
              flds: [
                { field_name: '项目类别', value: '纵向' },
                { field_name: '项目负责人', value: '张伟' }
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
            { dpt_code: 'D003', dpt_name: '教务处' }
          ]
        }
      },
      staffSearch: {
        success: true,
        objectMap: {
          staffs: [
            { uni_no: 'U001', name: '张三', dpt_name: '科研处' },
            { uni_no: 'U002', name: '李四', dpt_name: '财务处' }
          ]
        }
      }
    }
  };
})();
