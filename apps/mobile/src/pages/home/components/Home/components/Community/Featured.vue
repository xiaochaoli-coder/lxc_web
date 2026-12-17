<script setup lang="ts">
import FeedPage from './FeedPage.vue'

defineProps<{
  active: boolean
}>()
</script>

<template>
  <FeedPage feed-type="featured" :active="active" />
</template>
