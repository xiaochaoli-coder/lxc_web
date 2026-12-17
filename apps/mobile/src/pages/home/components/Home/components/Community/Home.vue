<script setup lang="ts">
import FeedPage from './FeedPage.vue'

defineProps<{
  active: boolean
}>()
</script>

<template>
  <FeedPage feed-type="home" :active="active" />
</template>
