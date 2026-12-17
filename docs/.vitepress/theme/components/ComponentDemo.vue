<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useData, withBase } from 'vitepress'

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

const src = computed(() => withBase('/demo/shell.html?c=' + compName.value))
const openHref = computed(() => src.value + '&theme=' + theme.value)

const frameHeight = ref(props.height || 360)
const frameRef = ref<HTMLIFrameElement | null>(null)

// 切主题不重载 iframe，直接 postMessage 让 shell 改 <html data-theme>，演示状态不丢
function postTheme() {
    const win = frameRef.value && frameRef.value.contentWindow
    if (win) win.postMessage({ type: 'hq-demo-theme', theme: theme.value }, '*')
}

function switchTheme(key: string) {
    theme.value = key
    postTheme()
}

function onFrameLoad() {
    postTheme()
}

function onMessage(e: MessageEvent) {
    if (!frameRef.value || e.source !== frameRef.value.contentWindow) return
    const data = e.data
    if (data && data.type === 'hq-demo-height') {
        const h = Number(data.height)
        if (h > 0) frameHeight.value = Math.min(Math.max(h, 80), 3000)
    }
}

onMounted(() => window.addEventListener('message', onMessage))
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
            <a class="hq-demo-open" :href="openHref" target="_blank" rel="noopener">新窗口打开 ↗</a>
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
            <span>演示使用假数据，可直接操作</span>
        </div>
    </div>
</template>
