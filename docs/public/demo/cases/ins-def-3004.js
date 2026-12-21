// ins-def-3004 其他差旅杂费 —— 假数据（内存态：改金额失焦会保存并回显）
(function () {
  // 真实页面通过 saap/js/components.js 提供；演示壳没加载它，这里补一个同名实现
  if (typeof window.toNum !== 'function') {
    window.toNum = function (value) {
      var arr = String(value == null ? '' : value).split('');
      for (var i = 0; i < arr.length; i++) {
        if (arr[i] === ',') { arr.splice(i, 1); i = -1; }
      }
      return arr.join('');
    };
  }

  var state = {
    nextOrd: 8,
    // 卡片列表：覆盖 expdefs 命中显示、以及 expend_code 不在 expdefs 中回退 item._prop.expend_name 的分支
    othercosts: [
      { ord: '1', expend_code: 'JC01', expend_name: '市内交通费', cost_other: 86.5, _prop: { expend_name: '市内交通费' } },
      { ord: '2', expend_code: 'JC02', expend_name: '行李托运费', cost_other: 120, _prop: { expend_name: '行李托运费' } },
      { ord: '3', expend_code: 'JC03', expend_name: '退票改签费', cost_other: 45.8, _prop: { expend_name: '退票改签费' } },
      { ord: '4', expend_code: 'JC04', expend_name: '订票手续费', cost_other: 35, _prop: { expend_name: '订票手续费' } },
      { ord: '5', expend_code: 'JC05', expend_name: '市内停车费', cost_other: 60, _prop: { expend_name: '市内停车费' } },
      { ord: '6', expend_code: 'JC06', expend_name: '通讯费', cost_other: 28.5, _prop: { expend_name: '通讯费' } },
      // 历史费用项目：已不在 expdefs 中，费用名称走 _prop.expend_name 兜底
      { ord: '7', expend_code: 'JC99', expend_name: '旧版差旅杂费', cost_other: 15.2, _prop: { expend_name: '旧版差旅杂费' } }
    ]
  };

  var expdefs = [
    { expend_code: 'JC01', expend_name: '市内交通费', _prop: { expend_name: '市内交通费' } },
    { expend_code: 'JC02', expend_name: '行李托运费', _prop: { expend_name: '行李托运费' } },
    { expend_code: 'JC03', expend_name: '退票改签费', _prop: { expend_name: '退票改签费' } },
    { expend_code: 'JC04', expend_name: '订票手续费', _prop: { expend_name: '订票手续费' } },
    { expend_code: 'JC05', expend_name: '市内停车费', _prop: { expend_name: '市内停车费' } },
    { expend_code: 'JC06', expend_name: '通讯费', _prop: { expend_name: '通讯费' } }
  ];

  function ok() {
    return { success: true, isOvertime: false };
  }

  window.__CASE = {
    component: 'InsDef3004',
    props: { detail: false, apply_id: '', datacheck_msg: '', divider: true },
    deps: ['saap/component/datacheck-alert.js'],
    mock: {
      othercost_loadFilter: { success: true, isOvertime: false, objectMap: { expdefs: expdefs } },
      othercost_load: function () {
        return { success: true, isOvertime: false, objectMap: { othercosts: state.othercosts } };
      },
      othercost_save: function (cfg) {
        var key = String(cfg.data && cfg.data.ord);
        var val = String((cfg.data && cfg.data.cost_other) || '').replace(/,/g, '');
        state.othercosts.forEach(function (it) {
          if (String(it.ord) === key) it.cost_other = val === '' ? '' : Number(val);
        });
        return ok();
      },
      othercost_add: function (cfg) {
        var code = cfg.data && cfg.data.expend_code;
        var def = expdefs.filter(function (e) { return e.expend_code === code; })[0];
        var val = String((cfg.data && cfg.data.cost_other) || '').replace(/,/g, '');
        state.othercosts.push({
          ord: String(state.nextOrd++),
          expend_code: code,
          expend_name: def ? def.expend_name : '',
          cost_other: val === '' ? '' : Number(val),
          _prop: { expend_name: def ? def.expend_name : '' }
        });
        return ok();
      },
      othercost_del: function (cfg) {
        var key = String(cfg.data && cfg.data.ord);
        state.othercosts = state.othercosts.filter(function (it) { return String(it.ord) !== key; });
        return ok();
      },
      busi_save: ok(),
      car_save: ok()
    }
  };
})();
