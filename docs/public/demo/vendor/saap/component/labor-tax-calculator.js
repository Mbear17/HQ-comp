/* Vue 2 + Element UI；沿用 refFiles.js 已加载的主题，无独立 CSS。
 * <labor-tax-calculator :calculate="calculateLaborTax" @calculated="onCalculated" />
 * calculate({ amount, excludeVat, excludeIncomeTax }) 可返回对象或 Promise：
 * { gross, vat, urbanTax, educationTax, localEducationTax, income, incomeTax, net }
 * 未传 calculate 时，优先使用 calculate 事件；无监听时采用内置普通应税倒算。
 * 不含税选项定义输入金额口径，不控制税种免征。采用已确认的地方三档规则，不适用于工资、非居民、学生实习等。
 * 标题容器设置 position:relative；通过 left/top/right/bottom 配置按钮坐标（数字为 px）。
 * <app-area-title style="position:relative">发放明细<labor-tax-calculator :left="380" :top="-8" /></app-area-title>
 * 原生 Pointer Events 拖动，无第三方拖拽依赖。
 * 金额输入及结果在隐藏时保留；只有“重置”清空。
 */
(function (global) {
    'use strict';
    // 按用户2026-11-02确认的地方业务口径，含税应发gross即vatwithtax_should。
    // <1010：四项为0；1010至101000：增值税1%、城建3.5%、教育两项0；
    // >101000：增值税1%、城建3.5%、教育1.5%、地方教育1%。附加以增值税额为基数。
    // 个税按用户确认的业务口径：扣增值税及全部附加后的income，再减800元/20%费用。
    var MAX_CENTS = 99999999999;
    var BANDS = [[1, 100999], [101000, 10100000], [10100001, MAX_CENTS]];
    function roundRatio(numerator, denominator) {
        return Math.floor((2 * numerator + denominator) / (2 * denominator));
    }
    function forward(gross) {
        var vat = gross < 101000 ? 0 : roundRatio(gross, 101);
        var urbanTax = roundRatio(vat * 35, 1000);
        var educationTax = gross > 10100000 ? roundRatio(vat * 15, 1000) : 0;
        var localEducationTax = gross > 10100000 ? roundRatio(vat, 100) : 0;
        var revenue = gross - vat - urbanTax - educationTax - localEducationTax;
        var incomeTax;
        if (revenue <= 400000) incomeTax = roundRatio(Math.max(0, revenue - 80000), 5);
        else if (revenue <= 2500000) incomeTax = roundRatio(revenue * 4, 25);
        else if (revenue <= 6250000) incomeTax = roundRatio(revenue * 6, 25) - 200000;
        else incomeTax = roundRatio(revenue * 8, 25) - 700000;
        return { gross: gross, vat: vat, urbanTax: urbanTax, educationTax: educationTax,
            localEducationTax: localEducationTax, income: revenue,
            incomeTax: incomeTax, net: revenue - incomeTax };
    }
    function quote(result, input) {
        return result.gross - (input.excludeVat ? result.vat + result.urbanTax + result.educationTax + result.localEducationTax : 0)
            - (input.excludeIncomeTax ? result.incomeTax : 0);
    }
    function calculateStandard(input) {
        if (!input || typeof input.amount !== 'number' || !isFinite(input.amount) || input.amount <= 0 ||
            input.amount > MAX_CENTS / 100 || Math.abs(input.amount * 100 - Math.round(input.amount * 100)) > 0.0001) {
            throw new Error('请输入有效金额，最多两位小数');
        }
        var target = Math.round(input.amount * 100);
        var best = null, difference = Infinity;
        // 各政策区间内部连续定位；不能跨起征点跳变对整个金额域直接二分。
        BANDS.forEach(function (band, index) {
            function continuousQuote(gross) {
                var vat = index === 0 ? 0 : gross / 101;
                var surtaxRate = index === 2 ? 0.06 : 0.035;
                var revenue = gross - vat * (1 + surtaxRate);
                var taxable = revenue <= 400000 ? Math.max(0, revenue - 80000) : revenue * 0.8;
                var pit = taxable <= 2000000 ? taxable * 0.2 : taxable <= 5000000 ? taxable * 0.3 - 200000 : taxable * 0.4 - 700000;
                return gross - (input.excludeVat ? vat * (1 + surtaxRate) : 0) - (input.excludeIncomeTax ? pit : 0);
            }
            var low = band[0], high = band[1];
            for (var i = 0; i < 60; i++) {
                var middle = (low + high) / 2;
                if (continuousQuote(middle) < target) low = middle; else high = middle;
            }
            var center = Math.round((low + high) / 2);
            // 逐项整数分正算，覆盖取整误差；在所有区间中优先精确解，再取较小应发值。
            for (var gross = Math.max(band[0], center - 32); gross <= Math.min(band[1], center + 32); gross++) {
                var result = forward(gross), delta = quote(result, input) - target;
                if (delta >= 0 && (delta < difference || (delta === difference && (!best || gross < best.gross)))) {
                    best = result; difference = delta;
                }
            }
        });
        if (!best || difference > 1) throw new Error('所需应发金额超出支持范围');
        var output = {};
        Object.keys(best).forEach(function (key) { output[key] = best[key] / 100; });
        output.quoteAmount = (target + difference) / 100;
        output.roundingDifference = difference / 100;
        output.policy = 'local-2026-education-relief';
        return output;
    }
    global.LaborTaxMath = { calculate: calculateStandard };
    var component = {
        name: 'LaborTaxCalculator',
        props: {
            calculate: Function,
            // 默认与弹窗结果区共用theme.light，页面需要时可显式覆盖。
            buttonBackground: { type: String, default: '' },
            left: { type: [Number, String], default: null },
            top: { type: [Number, String], default: null },
            right: { type: [Number, String], default: null },
            bottom: { type: [Number, String], default: null }
        },
        data: function () {
            return { visible: false, amount: '', excludeVat: true, excludeIncomeTax: true,
                expanded: false, result: null, loading: false, error: '', position: null,
                requestId: 0, theme: { primary: '', light: '', paper: '', onPrimary: '', text: '', border: '', muted: '' } };
        },
        computed: {
            amountLabel: function () {
                if (this.excludeVat && this.excludeIncomeTax) return '预计实发金额';
                if (!this.excludeVat && !this.excludeIncomeTax) return '含税应发金额';
                return this.excludeVat ? '扣增值税及附加后金额（含个税）' : '扣个税后金额（含增值税及附加）';
            },
            anchorStyle: function () {
                var style = { position: 'absolute', display: 'inline-block', verticalAlign: 'middle',
                    fontFamily: '"PingFang SC", "Microsoft YaHei", Arial, sans-serif', fontSize: '14px', fontWeight: 'normal', lineHeight: 'normal', letterSpacing: 'normal' };
                var self = this;
                ['left', 'top', 'right', 'bottom'].forEach(function (key) {
                    if (self[key] != null) style[key] = typeof self[key] === 'number' ? self[key] + 'px' : self[key];
                });
                if (this.left == null && this.right == null) style.left = '0';
                if (this.top == null && this.bottom == null) style.top = '0';
                return style;
            },
            triggerStyle: function () {
                return { position: 'relative', width: '190px', height: '40px', padding: '0', border: '0', borderRadius: '39px',
                    background: this.buttonBackground || this.theme.light, color: this.theme.primary,
                    fontFamily: 'inherit',
                    boxShadow: '0px 4px 4px 0px rgba(0,0,0,0.25)' };
            },
            headerStyle: function () {
                return { background: this.theme.primary, color: this.theme.onPrimary, display: 'flex',
                    alignItems: 'center', width: '100%', height: '40px', boxSizing: 'border-box', padding: '0 20px', cursor: 'move', touchAction: 'none', userSelect: 'none' };
            },
            panelStyle: function () {
                return { position: 'fixed', left: '0',
                    top: '0', width: '340px', height: this.expanded ? '500px' : '384px', boxSizing: 'border-box',
                    border: '0', borderRadius: '4px', background: this.theme.paper, color: this.theme.text,
                    boxShadow: '0px 4px 4px 0px rgba(0,0,0,0.25)',
                    maxWidth: 'calc(100vw - 16px)', maxHeight: 'calc(100vh - 16px)',
                    overflow: 'auto', zIndex: 3000, transition: 'none', WebkitTransition: 'none' };
            },
            rows: function () {
                var r = this.result || {}, rows = [{ label: '应发总额（含税）', value: r.gross, primary: true },
                    { label: (this.expanded ? '▾' : '▸') + '增值税及附加（点击展开）',
                        value: this.sumVat(r), toggle: true }];
                if (this.expanded) {
                    [['增值税', 'vat'], ['城建税', 'urbanTax'], ['教育费附加', 'educationTax'],
                        ['地方教育附加', 'localEducationTax']].forEach(function (item) {
                        rows.push({ label: '　' + item[0], value: r[item[1]], detail: true });
                    });
                }
                return rows.concat([{ label: '个人收入金额', value: r.income },
                    { label: '预扣个税税额', value: r.incomeTax }, { label: '预计实发金额', value: r.net }]);
            }
        },
        mounted: function () {
            // 从页面现有组件和 CSS 类读取配色，不在组件内写死颜色。
            var primary = window.getComputedStyle(this.$refs.primaryTheme.$el);
            var paper = window.getComputedStyle(this.$refs.panel.$el);
            var input = window.getComputedStyle(this.$refs.amountInput.$el.querySelector('input'));
            var light = window.getComputedStyle(this.$refs.lightTheme).backgroundColor;
            this.theme = { primary: primary.backgroundColor, onPrimary: primary.color,
                paper: paper.backgroundColor, text: paper.color, border: input.borderColor,
                muted: window.getComputedStyle(this.$refs.mutedTheme).color,
                light: light };
            window.addEventListener('resize', this.constrain);
        },
        beforeDestroy: function () {
            this.requestId++;
            this.destroyDrag();
            window.removeEventListener('resize', this.constrain);
        },
        methods: {
            resultRowStyle: function (row, index) {
                return { display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    height: row.detail ? '29px' : '28px', boxSizing: 'border-box',
                    fontSize: row.detail ? '12px' : '14px', lineHeight: '26px',
                    paddingLeft: row.detail ? '10px' : '0',
                    borderBottom: index === this.rows.length - 1 ? '0' : '1px dashed ' + this.theme.border,
                    cursor: row.toggle ? 'pointer' : 'default' };
            },
            money: function (value) {
                return value == null ? '' : '￥' + Number(value).toLocaleString('zh-CN', {
                    minimumFractionDigits: 2, maximumFractionDigits: 2 });
            },
            sumVat: function (r) {
                return r.vat == null ? null : Math.round(((r.vat || 0) + (r.urbanTax || 0) +
                    (r.educationTax || 0) + (r.localEducationTax || 0)) * 100) / 100;
            },
            open: function () {
                this.visible = true;
                this.$nextTick(function () {
                    if (!this.visible) return;
                    if (!this.position) {
                        var rect = this.$refs.panel.$el.getBoundingClientRect();
                        this.position = { x: (window.innerWidth - rect.width) / 2,
                            y: (window.innerHeight - rect.height) / 2 };
                    }
                    this.constrain();
                });
            },
            hide: function () { this.destroyDrag(); this.visible = false; },
            paintPosition: function () {
                if (this.position && this.$refs.panel) {
                    this.$refs.panel.$el.style.transform = 'translate3d(' + this.position.x + 'px,' + this.position.y + 'px,0)';
                }
            },
            constrain: function () {
                if (!this.visible || !this.$refs.panel) return;
                var rect = this.$refs.panel.$el.getBoundingClientRect();
                this._bounds = { x: Math.max(8, window.innerWidth - rect.width - 8),
                    y: Math.max(8, window.innerHeight - rect.height - 8) };
                this.position.x = Math.max(8, Math.min(this.position.x, this._bounds.x));
                this.position.y = Math.max(8, Math.min(this.position.y, this._bounds.y));
                this.paintPosition();
            },
            startDrag: function (event) {
                if (event.button !== 0 || event.target.closest('button')) return;
                event.preventDefault();
                this.constrain();
                this._drag = { id: event.pointerId, target: event.currentTarget,
                    x: event.clientX - this.position.x, y: event.clientY - this.position.y };
                event.currentTarget.setPointerCapture(event.pointerId);
                window.addEventListener('blur', this.destroyDrag);
            },
            moveDrag: function (event) {
                if (!this._drag || event.pointerId !== this._drag.id) return;
                // 每帧只写 transform；尺寸已在拖动开始时缓存。
                this._nextPosition = {
                    x: Math.max(8, Math.min(event.clientX - this._drag.x, this._bounds.x)),
                    y: Math.max(8, Math.min(event.clientY - this._drag.y, this._bounds.y))
                };
                if (this._dragFrame) return;
                var self = this;
                this._dragFrame = window.requestAnimationFrame(function () {
                    self._dragFrame = null;
                    if (!self._nextPosition) return;
                    self.position = self._nextPosition;
                    self._nextPosition = null;
                    self.paintPosition();
                });
            },
            endDrag: function (event) {
                if (this._drag && event.pointerId === this._drag.id) this.destroyDrag();
            },
            destroyDrag: function () {
                if (this._dragFrame) window.cancelAnimationFrame(this._dragFrame);
                this._dragFrame = null;
                if (this._nextPosition) {
                    this.position = this._nextPosition; this._nextPosition = null; this.paintPosition();
                }
                var drag = this._drag;
                this._drag = null;
                if (drag && drag.target.hasPointerCapture(drag.id)) drag.target.releasePointerCapture(drag.id);
                window.removeEventListener('blur', this.destroyDrag);
            },
            changeExcludeVat: function (checked) {
                this.excludeVat = checked;
                if (!checked) this.excludeIncomeTax = false;
                this.clearCalculated();
            },
            changeExcludeIncomeTax: function (checked) {
                this.excludeIncomeTax = checked;
                if (checked) this.excludeVat = true;
                this.clearCalculated();
            },
            clearCalculated: function () {
                this.requestId++; this.loading = false; this.result = null; this.error = '';
            },
            reset: function () {
                this.requestId++; this.loading = false; this.amount = ''; this.result = null;
                this.excludeVat = true; this.excludeIncomeTax = true; this.expanded = false; this.error = '';
            },
            submit: function () {
                var self = this, value = String(this.amount).trim();
                if (!/^\d+(\.\d{1,2})?$/.test(value) || Number(value) <= 0 || Number(value) > 999999999.99) {
                    this.error = '请输入大于0的金额，最多两位小数，最大999999999.99元'; return;
                }
                var id = ++this.requestId;
                this.loading = true; this.error = ''; this.result = null;
                var input = { amount: Number(value), excludeVat: this.excludeVat, excludeIncomeTax: this.excludeIncomeTax };
                var task = this.calculate ? Promise.resolve().then(function () { return self.calculate(input); }) :
                    this.$listeners.calculate ? new Promise(function (resolve, reject) { self.$emit('calculate', input, resolve, reject); }) :
                    Promise.resolve().then(function () { return calculateStandard(input); });
                task.then(function (result) {
                    if (id !== self.requestId) return;
                    var fields = ['gross', 'vat', 'urbanTax', 'educationTax', 'localEducationTax', 'income', 'incomeTax', 'net'];
                    if (!result || fields.some(function (key) { return typeof result[key] !== 'number' || !isFinite(result[key]); })) {
                        throw new Error('计算结果缺少有效金额字段');
                    }
                    self.result = Object.assign({}, result); self.$emit('calculated', self.result);
                    if (result.roundingDifference && self.$message) self.$message.info('分项税额取整后，输入口径对应金额为' + self.money(result.quoteAmount));
                    self.$nextTick(self.constrain);
                }).catch(function (error) {
                    if (id === self.requestId) self.error = error.message || '计算失败，请重试';
                }).then(function () { if (id === self.requestId) self.loading = false; });
            },
            rowClick: function (row) {
                if (row.toggle) { this.expanded = !this.expanded; this.$nextTick(this.constrain); }
            }
        },
        template: `
        <span :style="anchorStyle">
            <span class="travel_card" style="display:none" aria-hidden="true"><span ref="lightTheme" class="el-card__header"></span><span ref="mutedTheme" class="txt_info"></span></span>
            <el-button ref="trigger" :style="triggerStyle" v-show="!visible" type="primary" plain round size="small" @click="open">
                <span style="position:absolute;left:0;right:0;top:3px;font-size:16px;font-weight:600;line-height:20px">劳酬税金计算器</span><span class="f12" :style="{color:theme.muted,fontFamily:anchorStyle.fontFamily,fontSize:'12px',fontWeight:'400',fontSynthesis:'none',letterSpacing:'0',lineHeight:'31px',textAlign:'left',position:'absolute',left:'50%',top:'14px',transform:'translateX(-50%)',width:'72px',height:'12px',whiteSpace:'nowrap',textShadow:'none'}">点击悬浮展示</span>
            </el-button>
            <el-card v-show="visible" ref="panel" :style="panelStyle" :body-style="{padding:'0'}" shadow="always">
                <div @pointerdown="startDrag" @pointermove="moveDrag" @pointerup="endDrag" @pointercancel="endDrag" @lostpointercapture="endDrag"
                    :style="headerStyle">
                    <span style="font-size:24px;font-weight:400;line-height:31px;cursor:move;flex:1;touch-action:none;user-select:none">劳酬税金计算器</span>
                    <button type="button" aria-label="隐藏计算器" title="隐藏，保留数据"
                        style="color:inherit;background:transparent;border:0;cursor:pointer;font-size:18px;padding:0 0 0 12px"
                        @click="hide"><svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true" style="display:block"><path d="M14 2 9 7M9 3v4h4M2 14l5-5M3 9h4v4" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"></path></svg></button>
                </div>
                <div style="padding:10px 20px 8px">
                    <label style="display:block;height:22px;line-height:22px;padding-left:10px;font-size:14px" :for="'labor-tax-amount-' + _uid">{{amountLabel}}</label>
                    <el-input ref="amountInput" :id="'labor-tax-amount-' + _uid" v-model="amount" @input="clearCalculated" size="small" :placeholder="'请输入' + amountLabel" maxlength="12" @keyup.enter.native="submit"></el-input>
                    <div style="height:26px;display:flex;align-items:center;gap:8px;padding-left:10px;white-space:nowrap">
                        <el-checkbox title="勾选：输入金额已扣除增值税及附加，倒算时补足；不代表免税" v-model="excludeVat" @change="changeExcludeVat" style="margin-right:0"><span class="f12" :style="{color:theme.text}">不含增值税及附加</span></el-checkbox>
                        <el-checkbox title="勾选：输入金额已扣除预扣个税，倒算时补足；不代表免税" v-model="excludeIncomeTax" @change="changeExcludeIncomeTax" style="margin-right:0"><span class="f12" :style="{color:theme.text}">不含预扣个税</span></el-checkbox>
                    </div>
                    <el-row :gutter="20" class="mb10">
                        <el-col :span="12"><el-button ref="primaryTheme" type="primary" round size="mini" style="width:100%;height:28px;padding:0" :loading="loading" @click="submit">开始计算</el-button></el-col>
                        <el-col :span="12"><el-button type="primary" plain round size="mini" style="width:100%;height:28px;padding:0" :style="{borderColor:theme.primary,color:theme.primary,background:theme.paper}" @click="reset">重置</el-button></el-col>
                    </el-row>
                    <p v-if="error" class="txt_danger f12 mb10" role="alert">{{error}}</p>
                    <div :style="{background:theme.light,padding:'5px 10px',boxSizing:'border-box'}">
                        <div style="height:28px;display:flex;align-items:center">
                            <b :style="{fontSize:'16px',lineHeight:'24px',borderLeft:'3px solid '+theme.primary,paddingLeft:'7px'}">计算结果</b>
                        </div>
                        <div v-for="(row,index) in rows" :key="row.label" :style="resultRowStyle(row,index)"
                            :role="row.toggle ? 'button' : null" :tabindex="row.toggle ? 0 : null"
                            :aria-expanded="row.toggle ? String(expanded) : null"
                            @click="rowClick(row)" @keydown.enter.prevent="rowClick(row)" @keydown.space.prevent="rowClick(row)">
                            <span style="white-space:nowrap">{{row.label}}<template v-if="!row.detail">：</template></span>
                            <span :style="{color:row.primary ? theme.primary : 'inherit',fontWeight:row.detail ? '400' : '600',whiteSpace:'nowrap'}">{{money(row.value)}}</span>
                        </div>
                    </div>
                    <p class="txt_primary f12" style="margin-top:6px;line-height:16px;text-align:center;white-space:nowrap">以上税额均为本次发放预估数，最终金额以申报为准。</p>
                </div>
            </el-card>
        </span>`
    };
    global.LaborTaxCalculator = component;
    if (global.Vue) global.Vue.component('labor-tax-calculator', component);
})(window);
