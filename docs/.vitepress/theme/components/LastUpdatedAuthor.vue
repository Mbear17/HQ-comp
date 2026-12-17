<script setup>
import { nextTick, onMounted, watch } from 'vue'
import { useData } from 'vitepress'

const { page } = useData()

// 默认主题页脚的 .last-updated 没有插槽，这里由布局的 doc-footer-before 插槽挂载，
// 在客户端把作者插到 .last-updated 里「最后更新于」前面（不参与 SSR，避免 hydration 不一致）。
function syncAuthor() {
  const target = document.querySelector('.VPDocFooter .last-updated')
  if (!target) return
  let el = target.querySelector('.hq-last-updated-author')
  const author = page.value.lastUpdatedAuthor
  if (!author) {
    if (el) el.remove()
    return
  }
  if (!el) {
    el = document.createElement('span')
    el.className = 'hq-last-updated-author'
    target.insertBefore(el, target.firstChild)
  }
  const text = `作者：${author}`
  if (el.textContent !== text) el.textContent = text
}

onMounted(syncAuthor)
watch(
  () => [page.value.relativePath, page.value.lastUpdated, page.value.lastUpdatedAuthor],
  () => nextTick(syncAuthor),
  { flush: 'post' }
)
</script>

<template>
  <span hidden class="hq-last-updated-author-slot" />
</template>
