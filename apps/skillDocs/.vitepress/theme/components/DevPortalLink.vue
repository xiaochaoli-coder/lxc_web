<script setup lang="ts">
const portalUrl = import.meta.env.VITE_DEV_PORTAL_URL
</script>

<template>
  <a v-if="portalUrl" :href="portalUrl" target="_blank" rel="noopener noreferrer" class="dev-portal-link">
    <slot />
  </a>
  <span v-else>
    <slot />
  </span>
</template>

<style scoped>
.dev-portal-link {
  color: var(--vp-c-brand-1);
  text-decoration: none;
}
.dev-portal-link:hover {
  text-decoration: underline;
}
</style>
