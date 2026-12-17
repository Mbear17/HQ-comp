// labor-tax-calculator 劳酬税金计算器 —— 纯前端悬浮计算器，无接口
// 组件用 position:absolute 相对最近定位祖先摆放触发按钮，这里给一个 relative 容器模拟真实用法
(function () {
  window.__CASE = {
    component: 'LaborTaxCalculator',
    props: {
      left: 220,
      top: -4
    },
    deps: [],
    // 用带定位的容器包一层：呼应文档里的 <app-area-title style="position:relative">发放明细<labor-tax-calculator/></app-area-title>
    template: [
      '<div class="area_content mt10" style="position: relative; min-height: 520px;">',
      '  <div style="position: relative; height: 44px;">',
      '    <h3 class="disib area_title color333" style="font-size: 18px; line-height: 32px;">发放明细</h3>',
      '    <demo-case :left="props.left" :top="props.top"></demo-case>',
      '  </div>',
      '  <p style="color: #888; font-size: 13px; line-height: 1.9; margin-top: 28px;">',
      '    点击「劳酬税金计算器」按钮展开面板：输入金额后可正算 / 倒算，勾选「不含增值税及附加」「不含预扣个税」可切换输入金额口径。',
      '  </p>',
      '</div>'
    ].join('\n'),
    mock: {}
  };
})();
