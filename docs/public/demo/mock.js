// demo 通用 axios 拦截：
// 不看真实后端，按请求里的 act 查 window.__CASE.mock 返回假数据。
// mock 值可以是对象（静态响应），也可以是 function (cfg, state) → 响应对象（用于增删改等有状态场景）。
(function () {
  // 所有组件都会走到的公共接口，各 case 不用重复写。
  // unit_code 由 shell 的 window.__demoUnitCode 控制（版本选择按钮），默认标准版 STD
  var UNIT_NAMES = {
    STD: '标准版',
    USTB: '北京科技大学',
    CUP: '中国石油大学',
    HEUET: '对外经济贸易大学',
    CQJTU: '重庆交通大学',
  };
  var DEFAULTS = {
    // loadSysInfo() 取单位信息（3005/4001/4002/expense-apply-fund 会读 comJo.unit_code）
    loadCommon: function () {
      var code = window.__demoUnitCode || 'STD';
      return {
        success: true,
        objectMap: { comJo: { unit_code: code, unit_name: UNIT_NAMES[code] || code } },
      };
    },
  };

  function parseAct(cfg) {
    var data = (cfg && cfg.data) || {};
    if (data.act) return String(data.act);
    var url = (cfg && cfg.url) || '';
    var i = url.indexOf('?');
    if (i >= 0) {
      var m = url.slice(i + 1).match(/(?:^|&)act=([^&]+)/);
      if (m) return decodeURIComponent(m[1]);
    }
    return '';
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  window.__demoLog = [];
  // 未命中的 act 记录在这里，验证脚本用它找漏配的 mock
  window.__demoUnmocked = [];

  window.axios = function (cfg) {
    cfg = cfg || {};
    var act = parseAct(cfg);
    window.__demoLog.push({ act: act, url: cfg.url, data: cfg.data });

    var table = (window.__CASE && window.__CASE.mock) || {};
    var handler = Object.prototype.hasOwnProperty.call(table, act) ? table[act] : DEFAULTS[act];
    var resp;

    if (typeof handler === 'function') {
      try {
        resp = handler(cfg, window.__CASE.state || {});
      } catch (e) {
        console.error('[demo] mock handler 出错:', act, e);
        resp = { success: true, objectMap: {} };
      }
    } else if (handler) {
      resp = handler;
    } else {
      window.__demoUnmocked.push(act || String(cfg.url || ''));
      console.warn('[demo] 未 mock 的 act:', act || cfg.url);
      resp = { success: true, objectMap: {} };
    }

    if (resp === undefined) resp = { success: true, objectMap: {} };

    return new Promise(function (resolve) {
      setTimeout(function () {
        resolve({ data: clone(resp) });
      }, 50);
    });
  };

  // 有些组件用 axios.post(url, data) / axios.get(url, { params })，同样走上面的拦截
  window.axios.post = function (url, data) {
    return window.axios({ method: 'post', url: url, data: data });
  };
  window.axios.get = function (url, cfg) {
    cfg = cfg || {};
    return window.axios({ method: 'get', url: url, data: cfg.data || cfg.params || {} });
  };
})();
