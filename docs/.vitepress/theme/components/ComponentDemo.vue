<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useData, withBase } from 'vitepress'
import { HelpFilled, View } from '@element-plus/icons-vue'

// 在组件文档里嵌一个 iframe 演示：src 指向 docs/public/demo/shell.html，
// shell 里跑的是原版 Vue2 + Element UI + 组件源码（见 scripts/sync-demo.mjs）。
const props = defineProps<{
    name?: string
    height?: number
}>()

const { page } = useData()

// 文档：comp/block/ins-def-3001.md → ins-def-3001
const compName = computed(() => {
    if (props.name) return props.name
    const m = page.value.relativePath.match(/([a-z0-9-]+)\.md$/)
    return m ? m[1] : ''
})

const THEMES = [
    { key: 'CUP', name: 'CUP 石油' },
    { key: 'USTB', name: 'USTB 北科大' },
    { key: 'HEUET', name: 'HEUET 经贸' },
    { key: 'CQJTU', name: 'CQJTU 重庆交通' },
]

// 默认 CUP（tokens.css 的 :root 默认主题）
const theme = ref('CUP')

// 查看模式（detail 只读）：仅对声明了 detail prop 的组件显示切换按钮
const detailMode = ref(false)
const supportsDetail = ref(false)

// 版本选择：标准版始终显示；unitVersions 来自 shell 对组件源码里 unitCode 比较的提取
const unitVersion = ref('STD')
const unitVersions = ref<string[]>([])
const UNIT_NAMES: Record<string, string> = {
    USTB: 'USTB 北科大',
    CUP: 'CUP 石油',
    HEUET: 'HEUET 经贸',
    CQJTU: 'CQJTU 重庆交通',
}

function versionName(code: string) {
    return UNIT_NAMES[code] || code
}

// 部分学校的 logo.svg 是白色/透明版（如 CUP），白底按钮上不可见，改用黑色版校徽位图
const UNIT_ICON_OVERRIDES: Record<string, string> = {
    CUP: '/demo/vendor/images1/CUP/logo.png',
}

function versionIcon(code: string) {
    if (UNIT_ICON_OVERRIDES[code]) return withBase(UNIT_ICON_OVERRIDES[code])
    // 学校首选源码仓库的矢量 logo（images1/<U>/logo.svg），加载失败时 onVersionIconError 降级 logoi.png
    return withBase('/demo/vendor/images1/' + code + '/logo.svg')
}

function onVersionIconError(e: Event) {
    const img = e.target as HTMLImageElement
    const unit = img.dataset.unit || ''
    if (unit && !img.dataset.triedPng) {
        img.dataset.triedPng = '1'
        img.src = withBase('/demo/vendor/images/' + unit + '/logoi.png')
        return
    }
    img.style.display = 'none'
}

const src = computed(() => withBase('/demo/shell.html?c=' + compName.value))
const openHref = computed(
    () =>
        src.value +
        '&theme=' +
        theme.value +
        '&unit=' +
        unitVersion.value +
        (detailMode.value ? '&detail=1' : '')
)

const frameHeight = ref(props.height || 360)
const frameRef = ref<HTMLIFrameElement | null>(null)
// 是否已拿到 shell 的能力上报；收到 height 心跳但还没能力时补要一次（覆盖初次加载的时序）
const capsReceived = ref(false)

// 切主题不重载 iframe，直接 postMessage 让 shell 改 <html data-theme>，演示状态不丢
function postTheme() {
    const win = frameRef.value && frameRef.value.contentWindow
    if (win) win.postMessage({ type: 'hq-demo-theme', theme: theme.value }, '*')
}

// 切换 detail 只读模式：shell 会改 props.detail 并用 key 重建组件实例
function postDetail() {
    const win = frameRef.value && frameRef.value.contentWindow
    if (win) win.postMessage({ type: 'hq-demo-detail', detail: detailMode.value }, '*')
}

function toggleDetail() {
    detailMode.value = !detailMode.value
    postDetail()
}

// 切换学校版本：shell 改 window.__demoUnitCode 后用 key 重建，组件 loadSysInfo 拿到新 unit_code
function switchVersion(code: string) {
    if (unitVersion.value === code) return
    unitVersion.value = code
    const win = frameRef.value && frameRef.value.contentWindow
    if (win) win.postMessage({ type: 'hq-demo-version', unitCode: code }, '*')
}

// iframe 重新加载后组件能力可能变化（如换页），主动问一次
function requestCapabilities() {
    const win = frameRef.value && frameRef.value.contentWindow
    if (win) win.postMessage({ type: 'hq-demo-request-capabilities' }, '*')
}

function switchTheme(key: string) {
    theme.value = key
    postTheme()
}

function onFrameLoad() {
    postTheme()
    requestCapabilities()
}

function onMessage(e: MessageEvent) {
    if (!frameRef.value || e.source !== frameRef.value.contentWindow) return
    const data = e.data
    if (data && data.type === 'hq-demo-height') {
        const h = Number(data.height)
        if (h > 0) frameHeight.value = Math.min(Math.max(h, 80), 3000)
        if (!capsReceived.value) requestCapabilities()
    } else if (data && data.type === 'hq-demo-capabilities') {
        capsReceived.value = true
        supportsDetail.value = !!data.detail
        unitVersions.value = Array.isArray(data.unitVersions) ? data.unitVersions : []
    }
}

onMounted(() => {
    window.addEventListener('message', onMessage)
    // iframe 可能已加载完（shell 的能力上报先于本监听发出），主动请求一次
    requestCapabilities()
})
onBeforeUnmount(() => window.removeEventListener('message', onMessage))
</script>

<template>
    <div v-if="compName" class="hq-demo">
        <div class="hq-demo-toolbar">
            <span class="hq-demo-toolbar-label">主题</span>
            <button
                v-for="t in THEMES"
                :key="t.key"
                type="button"
                class="hq-demo-theme-btn"
                :class="{ active: theme === t.key }"
                @click="switchTheme(t.key)"
            >
                <i class="swatch" :class="'sw-' + t.key.toLowerCase() + '-primary'"></i>{{ t.name }}
            </button>
            <div class="hq-demo-toolbar-end">
                <button
                    v-if="supportsDetail"
                    type="button"
                    class="hq-demo-theme-btn"
                    :class="{ active: detailMode }"
                    title="切换组件的 detail 只读查看模式"
                    @click="toggleDetail"
                ><View class="hq-demo-detail-icon" />查看模式</button>
                <a class="hq-demo-open" :href="openHref" target="_blank" rel="noopener">新窗口打开 ↗</a>
            </div>
        </div>
        <div class="hq-demo-toolbar">
            <span class="hq-demo-toolbar-label">版本</span>
            <button
                type="button"
                class="hq-demo-theme-btn"
                :class="{ active: unitVersion === 'STD' }"
                title="通用版（标准版）"
                @click="switchVersion('STD')"
            >
                <HelpFilled class="hq-demo-version-icon" />标准版
            </button>
            <button
                v-for="u in unitVersions"
                :key="u"
                type="button"
                class="hq-demo-theme-btn"
                :class="{ active: unitVersion === u }"
                :title="versionName(u) + ' 定制版'"
                @click="switchVersion(u)"
            >
                <img class="hq-demo-version-icon" :src="versionIcon(u)" :data-unit="u" alt="" @error="onVersionIconError" />{{ versionName(u) }}
            </button>
        </div>
        <iframe
            ref="frameRef"
            class="hq-demo-frame"
            :src="src"
            :style="{ height: frameHeight + 'px' }"
            loading="lazy"
            title="组件演示"
            @load="onFrameLoad"
        ></iframe>
        <div class="hq-demo-bar">
            <span>演示使用模拟数据，数据可能非真实需求，非上线效果，仅在此处演示生效</span>
        </div>
    </div>
</template>
