// ins-def-1001 票据信息 —— 假数据（内存态：按票号添加 / 删除 / 纸质金额都会即时反映）
(function () {
  var SELLER = '上海携程宏睿国际旅行社有限公司';
  var CONTENTS = '*生产生活服务*经纪代理服务*代订住宿费';

  function inv(docId, type, no, date, amt, extra) {
    var o = {
      doc_id: docId,
      inv_type: type,
      contents: CONTENTS,
      seller_name: SELLER,
      invoice_no: no,
      invoice_date: date,
      total_taxamount: amt,
      vatInvoices: {},
      _prop: {}
    };
    if (extra) Object.assign(o, extra);
    return o;
  }

  var state = {
    // 纸质发票报销金额：编辑模式回填勾选框，detail 模式渲染「纸质发票金额合计」与大写合计
    paperinv_amt: '100.00',
    invoices: [
      inv('D1001', '01', '26317000004222060654', '2026-11-20', '393.00'),
      inv('D1002', '01', '26317000004222060669', '2026-11-20', '393.00'),
      inv('D1003', '01', '26317000004222060684', '2026-11-20', '415.00'),
      inv('D1004', '01', '26317000004222060688', '2026-11-20', '1615.00'),
      inv('D1005', '01', '26317000004222060720', '2026-11-20', '398.00'),
      inv('D1006', '01', '26317000004222060722', '2026-11-20', '1255.00'),
      inv('D1007', '01', '26317000004222060731', '2026-11-20', '393.00'),
      {
        doc_id: 'D1008',
        inv_type: '36',
        contents: '*非税收入*高速公路通行费',
        seller_name: '湖南省交通运输厅',
        invoice_no: '36002300001123456789',
        invoice_date: '2026-11-18',
        total_taxamount: '120.00',
        vatInvoices: {},
        _prop: {}
      }
    ],
    // 发票池：按票号查验时可命中的候选
    pool: [
      inv('P2001', '01', '26317000004222060801', '2026-11-21', '236.50', {
        contents: '*生产生活服务*经纪代理服务*代订机票费'
      }),
      inv('P2002', '01', '26317000004222060802', '2026-11-21', '88.00', {
        contents: '*餐饮服务*餐饮费',
        seller_name: '北京某某餐饮有限公司'
      })
    ],
    nextId: 3000,
    // 上传票据后待确认的票据：inv_search(空票号) 返回，inv_save 落进 invoices
    pendingUploads: []
  };

  function findPool(no) {
    for (var i = 0; i < state.pool.length; i++) {
      if (state.pool[i].invoice_no === no) return state.pool[i];
    }
    return null;
  }

  function findPending(no) {
    for (var i = 0; i < state.pendingUploads.length; i++) {
      if (state.pendingUploads[i].invoice_no === no) return state.pendingUploads[i];
    }
    return null;
  }

  window.__CASE = {
    component: 'InsDef1001',
    // 与真实页面 expense_apply_travel.html 传入的 props 对齐
    props: {
      title: '票据信息',
      apply_id: 'BT20261201001',
      divider: true
    },
    deps: ['saap/js/components.js'],
    // 假上传：inv_upload 直传（XHR）成功 → 生成一张待确认票据；组件随后 inv_search → inv_select 走 mock 落库
    onFakeUpload: function (info) {
      state.nextId += 1;
      var base = String(info.filename || '新上传票据').replace(/\.[^.]+$/, '');
      var tail = ('00000' + (state.nextId % 100000)).slice(-5);
      var invDoc = inv('U' + state.nextId, '01', '263170000042220' + tail, '2026-12-17', '100.00', { contents: base });
      state.pendingUploads = [invDoc];
      return { success: true, objectMap: { invoice_no: invDoc.invoice_no } };
    },
    mock: {
      inv_upload: { success: true },
      // detail 只读模式：确认页表格数据（纸质金额与编辑模式同一份内存态）
      query_load_UIV2Inv: function () {
        return {
          success: true,
          objectMap: { invreceive: state.invoices, paperinv_amt: state.paperinv_amt }
        };
      },
      inv_appLoad: function () {
        return {
          success: true,
          list: state.invoices,
          pagging: [12, 1, state.invoices.length],
          objectMap: { paperinv_amt: state.paperinv_amt }
        };
      },
      inv_appPagging: function (cfg) {
        var page = Number(cfg.data && cfg.data.page_now_inv) || 1;
        var size = Number(cfg.data && cfg.data.page_size_inv) || 12;
        return {
          success: true,
          list: state.invoices.slice((page - 1) * size, page * size),
          pagging: [size, page, state.invoices.length]
        };
      },
      inv_search: function (cfg) {
        var raw = String((cfg.data && cfg.data.invoice_no) || '').trim();
        // 票号为空：上传票据后的刷新，返回刚上传生成的票据
        if (!raw) return { success: true, objectMap: { inv_docs: state.pendingUploads, not_founds: '', sel_inv_nos: '' } };
        var nos = raw.split(/[,，\s]+/).filter(Boolean);
        var docs = [];
        var notFounds = [];
        var dup = [];
        nos.forEach(function (no) {
          var exists = state.invoices.some(function (iv) { return iv.invoice_no === no; });
          if (exists) { dup.push(no); return; }
          var p = findPool(no);
          if (p) {
            docs.push(p);
          } else {
            notFounds.push(no);
          }
        });
        return {
          success: true,
          objectMap: {
            inv_docs: docs,
            not_founds: notFounds.join(','),
            sel_inv_nos: dup.join(',')
          }
        };
      },
      inv_save: function (cfg) {
        var data = cfg.data || {};
        // 纸质金额分支：invoice_no 为空串且带 paperinv_amt
        if (Object.prototype.hasOwnProperty.call(data, 'paperinv_amt') && !data.invoice_no) {
          state.paperinv_amt = data.paperinv_amt || '';
          return { success: true, objectMap: { errorMsgs: [] } };
        }
        // 保存已选票据分支
        var nos = String(data.invoice_no || '').split(/[,，\s]+/).filter(Boolean);
        nos.forEach(function (no) {
          var exists = state.invoices.some(function (iv) { return iv.invoice_no === no; });
          if (exists) return;
          var p = findPending(no) || findPool(no);
          if (p) {
            state.invoices.push(p);
          } else {
            state.nextId += 1;
            state.invoices.push(inv('N' + state.nextId, '01', no, '2026-11-21', '0.00'));
          }
        });
        state.pendingUploads = [];
        return { success: true, objectMap: { errorMsgs: [] } };
      },
      inv_delete: function (cfg) {
        var no = cfg.data && cfg.data.invoice_no;
        state.invoices = state.invoices.filter(function (iv) { return iv.invoice_no !== no; });
        return { success: true };
      }
    }
  };
})();
