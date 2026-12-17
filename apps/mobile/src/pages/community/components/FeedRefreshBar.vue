<script setup lang="ts">
import { api_queryUpdateCount } from '@valulu/api/community'
import { $b, $t } from '@/utils'

const props = defineProps<{
  topPost: any
  isFeatured?: boolean
}>()

const emit = defineEmits<{
  refresh: []
}>()

const postNumber = ref(0)

async function getNewPostCount() {
  if (!props.topPost?.postCode) {
    postNumber.value = 0
    return
  }
  const params: Record<string, unknown> = {
    postCode: props.topPost.postCode,
    publishTime: props.topPost.publishTime,
    featured: !!props.isFeatured
  }
  try {
    const res = await api_queryUpdateCount(params)
    postNumber.value = Number(res) || 0
  } catch {
    postNumber.value = 0
  }
}

defineExpose({
  getNewPostCount
})
</script>

<template>
  <view
    v-if="postNumber"
    class="feed-refresh-bar"
    @click="emit('refresh')"
  >
    <text class="text-caption-1 color-text-brand-1">
      {{ $t('community.refresh', { n: $b(Number(postNumber)).toFormatKMB({ decimalPlaces: 0 }) }) }}
    </text>
  </view>
</template>

<style scoped lang="less">
.feed-refresh-bar {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 96rpx;
  border-bottom: 1px solid var(--v-border-200);
  background: var(--v-bg-000);
}
</style>
