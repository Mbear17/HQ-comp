<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'

const { theme } = useData()

type SideItem = { text?: string; link?: string }
type SideGroup = { text?: string; items?: SideItem[] }

// 直接读侧边栏配置生成索引：新增 / 更名 / 删除组件时首页自动同步，不需要二次维护
const groups = computed(() => {
    const sidebar = (theme.value as any)?.sidebar
    const sections: SideGroup[] = Array.isArray(sidebar?.['/comp/']) ? sidebar['/comp/'] : []

    return sections
        .map((group) => ({
            text: group.text || '',
            items: (group.items || [])
                // 按链接路径取组件页，而不是按分组名匹配：分组改名时索引不会失效
                .filter((item) => (item.link || '').startsWith('/comp/block/'))
                .map((item) => {
                    const raw = (item.text || '').trim()
                    const splitAt = raw.indexOf(' ')
                    return {
                        id: splitAt === -1 ? raw : raw.slice(0, splitAt),
                        name: splitAt === -1 ? '' : raw.slice(splitAt + 1),
                        link: item.link || '',
                    }
                })
                .filter((item) => item.link && item.id),
        }))
        .filter((group) => group.items.length > 0)
})

const total = computed(() => groups.value.reduce((sum, group) => sum + group.items.length, 0))
</script>

<template>
    <section class="hq-index" id="components">
        <div class="hq-index-bar">
            <span class="hq-index-count">共 {{ total }} 个组件</span>
        </div>

        <div v-for="group in groups" :key="group.text" class="hq-index-group">
            <h3>{{ group.text }}</h3>
            <ul>
                <li v-for="item in group.items" :key="item.link">
                    <a :href="withBase(item.link)">
                        <span class="hq-index-name">{{ item.name }}</span>
                        <code>{{ item.id }}</code>
                    </a>
                </li>
            </ul>
        </div>
    </section>
</template>
