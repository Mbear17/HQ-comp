<script setup>
import { onMounted, watch } from 'vue'
import DefaultTheme from 'vitepress/theme'
import { useData, useRoute } from 'vitepress'
import LastUpdatedAuthor from './components/LastUpdatedAuthor.vue'
import { isAuthed, touchAuth, loginUrl } from './auth'

const { Layout } = DefaultTheme
const { page } = useData()
const route = useRoute()

// 访问验证守卫：未登录（无合法 cookie）强制跳转登录页；已登录则滑动续期 cookie
function guard() {
  if (typeof window === 'undefined') return
  if (page.value.relativePath === 'login.md') return
  if (isAuthed()) {
    touchAuth()
    return
  }
  window.location.replace(loginUrl(location.pathname + location.search + location.hash))
}

onMounted(guard)
watch(() => route.path, guard)
</script>

<template>
  <Layout>
    <template #doc-footer-before>
      <LastUpdatedAuthor />
    </template>
  </Layout>
</template>
