<script setup lang="ts">
import type { AppBannerVo } from '@valulu/api/appBanner'
import { api_appBannerList, AppBannerJumpType } from '@valulu/api/appBanner'
import { useAppStore } from '@/stores/app'
import { openUrl, parseBannerImageUrl } from '@/utils'

const router = useRouter()
const appStore = useAppStore()

const current = ref(0)
const bannerList = ref<AppBannerVo[]>([])

const displayBannerList = computed(() => {
  const { locale } = appStore
  return bannerList.value
    .map(banner => ({
      ...banner,
      imageUrl: parseBannerImageUrl(banner.imageUrl, locale)
    }))
    .filter(banner => banner.imageUrl)
})

async function loadBanners() {
  try {
    const data = await api_appBannerList().send()
    bannerList.value = Array.isArray(data) ? data : []
  } catch (error) {
    console.error(error)
    bannerList.value = []
  }
}

function parseInternalRoute(jumpUrl: string) {
  const normalized = jumpUrl.startsWith('/') ? jumpUrl : `/${jumpUrl}`
  const [pathname, search = ''] = normalized.split('?')
  const query: Record<string, string> = {}

  if (search) {
    for (const part of search.split('&')) {
      if (!part) continue
      const [key, ...rest] = part.split('=')
      query[decodeURIComponent(key)] = decodeURIComponent(rest.join('=') ?? '')
    }
  }

  return {
    path: pathname,
    query: Object.keys(query).length ? query : undefined
  }
}

function navigateInternal(jumpUrl: string) {
  const { path, query } = parseInternalRoute(jumpUrl)
  if (query) {
    router.push({ path, query })
    return
  }
  router.push(path)
}

function handleBannerClick(event: { index?: number }) {
  const index = event?.index ?? current.value
  const banner = displayBannerList.value[index]
  if (!banner?.jumpUrl) return

  if (banner.jumpType === AppBannerJumpType.APP_INTERNAL) {
    navigateInternal(banner.jumpUrl)
    return
  }

  if (banner.jumpType === AppBannerJumpType.EXTERNAL_BROWSER) {
    openUrl(banner.jumpUrl)
  }
}

onMounted(() => {
  void loadBanners()
})
</script>

<template>
  <view v-if="displayBannerList.length" class="promo-banner">
    <wd-swiper
      v-model:current="current"
      value-key="imageUrl"
      :list="displayBannerList"
      autoplay
      :indicator="{ type: 'dots-bar' }"
      height="254rpx"
      @click="handleBannerClick"
    />
  </view>
</template>
