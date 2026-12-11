<script setup lang="ts">
import { onMounted, ref } from 'vue'

// 四套主题的名称与代号。色值不写在这里：
// 色块用 theme/custom.css 里的 .sw-* 色板类，tooltip 里的色值在挂载后
// 从 computed style 读回来，改 tokens.css 时不用第二处同步。
const themes = [
    { key: 'cup', code: 'CUP', name: '石油' },
    { key: 'ustb', code: 'USTB', name: '北科大' },
    { key: 'heuet', code: 'HEUET', name: '经贸 · 老版报账 · 小客户' },
    { key: 'cqjtu', code: 'CQJTU', name: '重庆交通' },
]

// 主色下方的色阶条：底色 → 边框 → 选中 → 交互 → 深按压
const ramp = [
    { suffix: 'bg', label: '浅背景' },
    { suffix: 'tint', label: '着色底' },
    { suffix: 'border-l', label: '浅边框' },
    { suffix: 'border', label: '强边框' },
    { suffix: 'selected', label: '选中行' },
    { suffix: 'hover', label: 'hover' },
    { suffix: 'dark', label: '深按压' },
]

const root = ref<HTMLElement | null>(null)
const primaryHex = ref<string[]>([])
const rampHex = ref<string[]>([])

function toHex(color: string): string {
    const nums = color.match(/\d+/g)
    if (!nums || nums.length < 3) return color
    return (
        '#' +
        nums
            .slice(0, 3)
            .map((n) => Number(n).toString(16).padStart(2, '0'))
            .join('')
            .toUpperCase()
    )
}

// onMounted 在首次绘制前执行，所以首屏不会看到空的色值
onMounted(() => {
    const host = root.value
    if (!host) return
    primaryHex.value = themes.map((theme) => {
        const el = host.querySelector(`.sw-${theme.key}-primary`)
        return el ? toHex(getComputedStyle(el).backgroundColor) : ''
    })
    rampHex.value = Array.from(host.querySelectorAll('.hq-theme-ramp i')).map((el) =>
        toHex(getComputedStyle(el).backgroundColor)
    )
})

function hexAt(themeIndex: number, toneIndex: number): string {
    return rampHex.value[themeIndex * ramp.length + toneIndex] || ''
}
</script>

<template>
    <div ref="root" class="hq-themes">
        <article v-for="(theme, ti) in themes" :key="theme.key" class="hq-theme">
            <!-- 主色大块不放 tooltip，直接把色值写在块上 -->
            <div class="hq-theme-head" :class="`sw-${theme.key}-primary`">
                <span class="hq-theme-label">{{ theme.code }} {{ theme.name }}</span>
                <span class="hq-theme-value">{{ primaryHex[ti] }}</span>
            </div>

            <div class="hq-theme-ramp">
                <el-tooltip
                    v-for="(tone, to) in ramp"
                    :key="tone.suffix"
                    :content="`${tone.label} ${hexAt(ti, to)}`"
                    placement="top"
                    :show-after="80"
                >
                    <i :class="`sw-${theme.key}-${tone.suffix}`"></i>
                </el-tooltip>
            </div>
        </article>
    </div>
</template>
