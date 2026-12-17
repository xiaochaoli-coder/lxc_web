<script setup lang="ts">
import { api_queryUpdateCount } from '@valulu/api/community'

const props = defineProps<{
  topPost: any
  isFeatured?: boolean
}>()
const emit = defineEmits<{
  (e: 'refresh'): void
}>()
const postNumber = ref<number>(0)

async function getNewPostCount() {
  const params: any = {
    postCode: props.topPost.postCode,
    publishTime: props.topPost.publishTime
  }
  params.featured = !!props.isFeatured
  try {
    const res = await api_queryUpdateCount(params)
    postNumber.value = Number(res)
  } catch (error) {
    postNumber.value = 0
  }
}
defineExpose({
  getNewPostCount
})
</script>

<template>
  <div
    v-if="postNumber"
    class="refresh-wrapper h-56px flex items-center justify-center cursor-pointer text-body-3 color-text-brand-1"
    @click="emit('refresh')"
  >
    {{ $t('community.refresh', { n: $b(Number(postNumber)).toFormatKMB({ decimalPlaces: 0 }) }) }}
  </div>
</template>

<style scoped lang="less">
.refresh-wrapper {
  border-bottom: 1px solid var(--v-border-200);
  margin-bottom: 12px;
}
</style>
