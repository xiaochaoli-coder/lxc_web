<script setup lang="ts">
import { api_getAdvertisement } from '@valulu/api/community'
import { useRequest } from 'alova/client'
import { Carousel, Pagination, Slide } from 'vue3-carousel'
import 'vue3-carousel/carousel.css'

interface Advertisement {
  imageUrl: string
  jumpUrl: string
  name: string
  sort: number
}

/** 接口常返回无协议的绝对地址；直接写进 href 会被当成相对路径，从而拼上当前站点域名 */
function normalizeJumpUrl(url: string) {
  const trimmed = url?.trim() ?? ''
  if (!trimmed) return '#'
  if (/^(?:https?:|\/\/)/i.test(trimmed)) return trimmed
  if (trimmed.startsWith('/')) return trimmed
  if (/^(?:mailto:|tel:)/i.test(trimmed)) return trimmed
  return `https://${trimmed}`
}

function handleJump(url: string) {
  if (!url) return
  const targetUrl = normalizeJumpUrl(url)
  window.open(targetUrl, '_blank')
}

const advertisementList = ref<Advertisement[]>([])
const multiSlide = computed(() => advertisementList.value.length > 1)

const { send } = useRequest(api_getAdvertisement, {
  immediate: false,
  initialData: () => ({
    data: []
  })
}).onSuccess((res: any) => {
  advertisementList.value = res.data
})

onMounted(() => {
  send()
})
</script>

<template>
  <div v-if="advertisementList.length" class="advertisement-wrapper mb-10px">
    <Carousel
      class="advertisement-carousel"
      :height="202"
      :autoplay="multiSlide ? 5000 : 0"
      :wrap-around="multiSlide"
      :mouse-drag="multiSlide"
      :touch-drag="multiSlide"
      snap-align="start"
    >
      <Slide
        v-for="(item, index) in advertisementList"
        :key="`${item.sort}-${index}`"
      >
        <div
          class="ad-slide-link"
          :class="{ 'is-link': !!item.jumpUrl }"
          @click="handleJump(item.jumpUrl)"
        >
          <img
            class="ad-slide-img"
            :src="item.imageUrl"
            :alt="item.name"
            draggable="false"
          >
        </div>
      </Slide>
      <template v-if="multiSlide" #addons>
        <Pagination />
      </template>
    </Carousel>
  </div>
</template>

<style scoped lang="less">
/* 指示条：选中为主题主色，未选中为边框弱色；导航在图片下 8px */
.advertisement-carousel {
  --vc-pgn-active-color: var(--v-bg-brand-1);
  --vc-pgn-background-color: var(--v-border-200);
  --vc-pgn-border-radius: 1px;
  --vc-pgn-gap: 8px;
  --vc-pgn-height: 4px;
  --vc-pgn-width: 20px;
  width: 100%;
}

.advertisement-carousel.carousel {
  display: flex;
  flex-direction: column;
  height: auto !important;
}

.advertisement-carousel :deep(.carousel__viewport) {
  height: 202px;
  flex-shrink: 0;
  width: 100%;
}

.advertisement-carousel :deep(.carousel__pagination) {
  bottom: auto;
  flex-shrink: 0;
  inset: auto;
  left: auto;
  margin-top: 8px;
  position: static;
  transform: none;
}

.ad-slide-link {
  display: block;
  height: 202px;
  width: 100%;
  &.is-link {
    cursor: pointer;
  }
}

.ad-slide-img {
  display: block;
  height: 100%;
  object-fit: cover;
  width: 100%;
}
</style>
