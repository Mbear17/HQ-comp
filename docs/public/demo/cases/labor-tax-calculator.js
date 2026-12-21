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
    // 说明文案覆盖组件的全部交互分支：正算/倒算、两个口径勾选、增值税及附加分项展开、三档税率区间
    template: [
      '<div class="area_content mt10" style="position: relative; min-height: 520px;">',
      '  <div style="position: relative; height: 44px;">',
      '    <h3 class="disib area_title color333" style="font-size: 18px; line-height: 32px;">发放明细</h3>',
      '    <demo-case :left="props.left" :top="props.top"></demo-case>',
      '  </div>',
      '  <p style="color: #888; font-size: 13px; line-height: 1.9; margin-top: 28px;">',
      '    点击「劳酬税金计算器」按钮展开面板：输入金额后可正算 / 倒算，勾选「不含增值税及附加」「不含预扣个税」可切换输入金额口径。',
      '    面板结果区展示应发总额（含税）、增值税及附加（点击可展开增值税 / 城建税 / 教育费附加 / 地方教育附加四项分项）、个人收入金额、预扣个税税额与预计实发金额。',
      '    计算按三档规则：应发 1,010 元以下四项附加为 0；1,010 ~ 101,000 元按增值税 1%、城建 3.5%；超过 101,000 元再加教育费附加 1.5%、地方教育附加 1%。',
      '  </p>',
      '</div>'
    ].join('\n'),
    mock: {}
  };
})();
