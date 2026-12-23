import DefaultTheme from 'vitepress/theme';
import imageViewer from 'vitepress-plugin-image-viewer';
import vImageViewer from 'vitepress-plugin-image-viewer/lib/vImageViewer.vue';
import { ElTooltip } from 'element-plus';
// 只引 tooltip 自己的样式（含 base / popper 依赖），不整包引入 element-plus
import 'element-plus/es/components/tooltip/style/css';
import HomeIndex from './components/HomeIndex.vue';
import ThemeCards from './components/ThemeCards.vue';
import ComponentDemo from './components/ComponentDemo.vue';
import LoginForm from './components/LoginForm.vue';
import Layout from './Layout.vue';
import { EnhanceAppContext, useRoute, inBrowser } from 'vitepress';
// @ts-ignore
import './custom.css';

export default {
    ...DefaultTheme,
    Layout,
    enhanceApp(ctx: EnhanceAppContext) {
        DefaultTheme.enhanceApp(ctx);
        // 注册全局组件（可选）
        ctx.app.component('vImageViewer', vImageViewer);
        ctx.app.component('HomeIndex', HomeIndex);
        ctx.app.component('ThemeCards', ThemeCards);
        ctx.app.component('ElTooltip', ElTooltip);
        ctx.app.component('ComponentDemo', ComponentDemo);
        ctx.app.component('LoginForm', LoginForm);
    },
    setup() {
        const route = useRoute();
        // VitePress 默认主题在 prefers-reduced-motion 下会把 * 的 transition-duration 置为 0s!important，
        // 而 viewerjs 的 show/hide/zoom 状态机是靠 transitionend 事件推进的：
        // 时长为 0 时该事件永不触发，弹窗就停在“只出遮罩、不出图”。
        // 这里跟随系统偏好关闭过渡，让 viewerjs 走同步分支（直接 shown()/render()）。
        const reducedMotion = inBrowser
            && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        imageViewer(route, '.vp-doc', { transition: !reducedMotion });
    }
};
