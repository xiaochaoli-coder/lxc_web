<script lang="ts" setup>
import type { BindingRewardStatus } from '@valulu/api/activityCenter'
import { $t, openUrl } from '@/utils'
import { ACTIVITY_PAGE_LINKS, ACTIVITY_ROUTES } from '../constants'

const props = defineProps<{
  credit: number
  status: BindingRewardStatus
}>()

const router = useRouter()

const ctaLabel = computed(() => {
  if (props.status === 'CLAIMED')
    return $t('benefit.bindApiClaimed')
  if (props.status === 'ELIGIBLE')
    return $t('benefit.bindApiPending')
  return ''
})

const canBind = computed(() => props.status === 'UNBOUND')

function goBind(mode?: 'fast') {
  if (!canBind.value)
    return
  router.push({
    path: ACTIVITY_ROUTES.bindApi,
    query: mode === 'fast' ? { mode: 'fast' } : undefined
  })
}

function openRegister() {
  if (!ACTIVITY_PAGE_LINKS.bitgetRegisterUrl)
    return
  openUrl(ACTIVITY_PAGE_LINKS.bitgetRegisterUrl)
}
</script>

<template>
  <view class="bind-card flex flex-col gap-24rpx">
    <view class="flex flex-col gap-16rpx">
      <text class="text-body-3b color-text-950">
        {{ $t('benefit.bindApiGainTitle') }}
      </text>
      <view class="flex items-center gap-24rpx flex-wrap">
        <view class="flex items-end gap-8rpx">
          <text class="text-headline-4 color-text-brand-1">
            {{ credit }}
          </text>
          <text class="text-caption-1 color-text-brand-1 pb-8rpx">
            {{ $t('benefit.token') }}
          </text>
        </view>
        <view class="tag text-caption-2 color-text-brand-1 px-16rpx h-64rpx flex items-center">
          {{ $t('benefit.bindApiTagAi') }}
        </view>
      </view>
      <text class="text-caption-2 color-text-500">
        {{ $t('benefit.bindApiSub') }}
      </text>
    </view>

    <view v-if="canBind" class="flex gap-24rpx">
      <!-- <view class="flex-1">
        <wd-button block type="primary" size="small" @click="goBind('fast')">
          {{ $t('benefit.bindApiQuick') }}
        </wd-button>
      </view> -->
      <view class="flex-1">
        <wd-button block type="primary" size="small" variant="plain" @click="goBind()">
          {{ $t('benefit.bindApiManual') }}
        </wd-button>
      </view>
    </view>
    <wd-button v-else block type="primary" size="small" disabled>
      {{ ctaLabel }}
    </wd-button>

    <view class="bind-card__register flex flex-col gap-16rpx p-24rpx">
      <text class="text-caption-1b color-text-950">
        {{ $t('benefit.bindApiNoAccount') }}
      </text>
      <text class="text-caption-2 color-text-600">
        {{ $t('benefit.bindApiNoAccountDesc') }}
      </text>
      <text class="text-caption-1b color-text-brand-1 underline" @click="openRegister">
        {{ $t('benefit.bitgetRegisterCta') }}
      </text>
    </view>
  </view>
</template>

<style scoped lang="less">
.tag {
  background: var(--v-bg-brand-1-light);
}

.bind-card__register {
  background: var(--v-bg-50);
}
</style>
