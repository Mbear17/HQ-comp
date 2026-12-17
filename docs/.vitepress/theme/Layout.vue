<script setup>
import DefaultTheme from 'vitepress/theme'
import LastUpdatedAuthor from './components/LastUpdatedAuthor.vue'

const { Layout } = DefaultTheme
</script>

<template>
  <Layout>
    <template #doc-footer-before>
      <LastUpdatedAuthor />
    </template>
  </Layout>
</template>
