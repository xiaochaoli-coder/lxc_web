<script setup lang="ts">
import type { RouteRecordRaw } from 'vue-router'
import { translateRouteTitle } from '@/plugins/i18n'
import { useAppStore } from '@/stores/app'

interface Props {
  route: RouteRecordRaw
}

defineProps<Props>()

const appStore = useAppStore()
</script>

<template>
  <t-submenu v-if="route?.children?.length" :value="route.path">
    <template v-if="route.meta?.icon" #icon>
      <v-svg-icon :icon="route.meta.icon" size="20" :color="appStore.semanticColor.icon['950']" />
    </template>
    <template #title>
      <span>{{ translateRouteTitle(route.meta?.title || '') }}</span>
    </template>

    <MenuItem v-for="item in route.children" :key="item.path" :route="item" />
  </t-submenu>
  <t-menu-item v-else :value="route.path">
    <template v-if="route.meta?.icon" #icon>
      <v-svg-icon :icon="route.meta.icon" size="20" :color="appStore.semanticColor.icon['950']" />
    </template>
    <span>{{ translateRouteTitle(route.meta?.title || '') }}</span>
  </t-menu-item>
</template>

<style scoped lang="scss"></style>
