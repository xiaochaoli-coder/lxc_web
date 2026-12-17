<script setup lang="ts">
import { useAppStore } from '@/stores/app'
import { triggerRefresh, triggerRefreshPagingScroll, useRefreshPaging } from './index'

const props = withDefaults(
  defineProps<{
    refresherEnabled?: boolean
    scrollable?: boolean
  }>(),
  {
    refresherEnabled: true,
    scrollable: true
  }
)

const appStore = useAppStore()

const pagingRef = useRefreshPaging()

function onRefresh() {
  triggerRefresh().then(() => {
    pagingRef.value?.complete()
  })
}

function onPagingScroll(event: ZPagingParams.ScrollInfo | ZPagingParams.ScrollInfoN) {
  if (!('detail' in event)) return
  triggerRefreshPagingScroll({ scrollTop: event.detail.scrollTop })
}
</script>

<template>
  <z-paging
    ref="pagingRef"
    :refresher-enabled="refresherEnabled"
    refresher-only
    use-refresher-status-bar-placeholder
    show-refresher-update-time
    :locale="appStore.locale"
    :scrollable="props.scrollable"
    @on-refresh="onRefresh"
    @scroll="onPagingScroll"
  >
    <template v-for="(_, key) in $slots" :key="key" #[key]="slotProps">
      <slot :name="key" v-bind="slotProps" />
    </template>
  </z-paging>
</template>

<style scoped lang="scss"></style>
