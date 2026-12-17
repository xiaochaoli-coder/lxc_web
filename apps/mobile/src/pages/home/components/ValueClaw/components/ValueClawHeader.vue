<script setup lang="ts">
import SvgIcon from '@/components/SvgIcon'
import Tag from '@/components/Tag'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { $t } from '@/utils'
import { useValueClawTgBinding } from '../hooks/useValueClawTgBinding'
import {
  getValueClawQuotaProgressPercent,
  getValueClawQuotaTooltipLines
} from '../valueClawHeaderContext'
import ValueClawQuotaRing from './ValueClawQuotaRing.vue'

interface Props {
  isActivated: boolean
  quota?: unknown | null
}

const props = defineProps<Props>()

const emit = defineEmits<{
  openDrawer: []
}>()

const {
  binding,
  bindingLoading,
  authLinkLoading,
  unbindLoading,
  tgBound,
  loadBinding,
  openTelegramBindLink,
  performUnbind
} = useValueClawTgBinding()

const dialog = useDialog()
const router = useRouter()

const tgBindVisible = ref(false)
const tgInfoVisible = ref(false)
const quotaDetailVisible = ref(false)

/** �?layouts/components/Navbar.vue 一致：App 端避开系统状态栏 */
const statusBarPx = uni.getSystemInfoSync().statusBarHeight ?? 0

const statusBarStyle = {
  height: `${statusBarPx}px`,
  width: '100%'
}

const userStore = useUserStore()
const appStore = useAppStore()

const drawerEnabled = computed(
  () => Boolean(userStore.isLogin && userStore.userInfo?.id && props.isActivated)
)

const drawerIconColor = computed(() =>
  drawerEnabled.value ? appStore.semanticColor.icon['brand-1'] : appStore.semanticColor.icon['500']
)

const showTgAndQuota = drawerEnabled

const tgTagText = computed(() => {
  if (bindingLoading.value)
    return $t('valueClaw.tgTagLoading')
  if (tgBound.value)
    return $t('valueClaw.tgTagBound')
  return $t('valueClaw.tgTagBind')
})

const tgTagTheme = computed(() => (tgBound.value ? 'success' : 'warning'))

const quotaProgressPercent = computed(() =>
  getValueClawQuotaProgressPercent(props.quota ?? null)
)

const quotaTooltipLines = computed(() =>
  getValueClawQuotaTooltipLines(props.quota ?? null)
)

const tgBotUsername = computed(() => binding.value?.botUsername ?? null)

watch(
  () => userStore.userInfo?.id,
  userId => {
    if (userId)
      void loadBinding()
  }
)

watch(
  () => userStore.isLogin,
  loggedIn => {
    if (!loggedIn) {
      tgBindVisible.value = false
      tgInfoVisible.value = false
      quotaDetailVisible.value = false
    }
  }
)

onMounted(() => {
  if (userStore.isLogin && userStore.userInfo?.id)
    void loadBinding()
})

function goToActivateCode() {
  router.push('/pages/valueClawActivateCode/index')
}

function onDrawerClick() {
  if (!drawerEnabled.value)
    return
  emit('openDrawer')
}

function openQuotaDetail() {
  quotaDetailVisible.value = true
}

function closeQuotaDetail() {
  quotaDetailVisible.value = false
}

function onTgTagClick() {
  if (!userStore.userInfo?.id)
    return
  if (tgBound.value)
    tgInfoVisible.value = true
  else
    tgBindVisible.value = true
}

function closeTgBind() {
  tgBindVisible.value = false
}

async function onTgBindAlreadyBound() {
  tgBindVisible.value = false
  await loadBinding()
}

function closeTgInfo() {
  tgInfoVisible.value = false
}

async function onOpenTelegramBind() {
  await openTelegramBindLink()
}

async function handleTgUnbind() {
  try {
    await dialog.confirm({
      title: $t('valueClaw.tgUnbindConfirmTitle'),
      msg: $t('valueClaw.tgUnbindConfirmBody'),
      cancelButtonText: $t('valueClaw.cancel'),
      confirmButtonText: $t('valueClaw.confirm')
    })
    const ok = await performUnbind()
    if (ok)
      tgInfoVisible.value = false
  } catch {
    // 用户取消
  }
}
</script>

<template>
  <view class="vc-header-bar bg-bg-000">
    <view class="vc-header-status-spacer flex-shrink-0" :style="statusBarStyle" />
    <view class="vc-header-row flex items-start justify-between gap-x-16rpx px-24rpx pb-16rpx pt-24rpx">
      <view class="min-w-0 flex flex-1 items-start gap-x-24rpx">
        <view
          class="hit-48 drawer-hit flex flex-shrink-0 items-center justify-center"
          :class="!drawerEnabled && 'drawer-hit--disabled'"
          @click="onDrawerClick"
        >
          <SvgIcon
            icon="TableStack2"
            size="48"
            :color="drawerIconColor"
            :fixed-color="false"
          />
        </view>

        <view v-if="showTgAndQuota" class="min-w-0 flex flex-1 flex-col gap-y-12rpx">
          <view class="flex flex-wrap items-center gap-x-16rpx gap-y-8rpx">
            <view class="tg-tag-hit flex-shrink-0" @click.stop="onTgTagClick">
              <Tag :theme="tgTagTheme">
                {{ tgTagText }}
              </Tag>
            </view>
            <view class="quota-hit flex flex-shrink-0 items-center gap-x-12rpx" @click.stop="openQuotaDetail">
              <text class="quota-label text-caption-2 color-text-600">
                {{ $t('valueClaw.quotaUsageLabel') }}
              </text>
              <ValueClawQuotaRing :percentage="quotaProgressPercent" />
            </view>
          </view>
        </view>

        <text
          v-else
          class="vc-brand-title flex-shrink-0 self-center text-body-3b color-text-950"
        >
          {{ $t('valueClaw.title') }}
        </text>
      </view>

      <!-- <text
        class="activate-code-link flex-shrink-0 self-center text-caption-2 color-text-brand-1"
        @click="goToActivateCode"
      >
        {{ $t('valueClawActivate.claimPrimaryCta') }}
      </text> -->
    </view>
  </view>

  <wd-popup v-model="quotaDetailVisible" position="center" :z-index="120" @close="closeQuotaDetail">
    <view class="tg-modal rounded-16rpx p-32rpx w-640rpx max-w-85vw">
      <view class="text-body-3b color-text-950">
        {{ $t('valueClaw.quotaUsageLabel') }}
      </view>
      <view class="quota-detail-body mt-24rpx flex flex-col gap-y-16rpx text-caption-1 color-text-700">
        <text class="quota-detail-line lh-normal">
          {{ $t('valueClaw.quotaTooltipTotal', [quotaTooltipLines.total]) }}
        </text>
        <text class="quota-detail-line lh-normal">
          {{ $t('valueClaw.quotaTooltipUsed', [quotaTooltipLines.used]) }}
        </text>
        <text class="quota-detail-line lh-normal">
          {{ $t('valueClaw.quotaTooltipRemaining', [quotaTooltipLines.remaining]) }}
        </text>
      </view>
      <view class="mt-32rpx">
        <wd-button type="primary" size="large" block @click="closeQuotaDetail">
          {{ $t('common.close') }}
        </wd-button>
      </view>
    </view>
  </wd-popup>

  <wd-popup v-model="tgBindVisible" position="center" :z-index="120" @close="closeTgBind">
    <view class="tg-modal bg-bg-50 rounded-16rpx p-32rpx w-640rpx max-w-85vw">
      <view class="text-body-3b color-text-950">
        {{ $t('valueClaw.tgBindTitle') }}
      </view>
      <view class="mt-24rpx flex flex-col gap-16rpx text-caption-1 color-text-700 lh-normal">
        <text>{{ $t('valueClaw.tgBindDescription') }}</text>
        <text class="text-caption-2 color-text-500">
          {{ $t('valueClaw.tgBindExpiryHint') }}
        </text>
      </view>
      <view class="mt-32rpx flex flex-col gap-16rpx">
        <wd-button type="primary" size="large" block :loading="authLinkLoading" @click="onOpenTelegramBind">
          {{ $t('valueClaw.tgBindOpenButton') }}
        </wd-button>
        <wd-button size="large" block variant="plain" @click="onTgBindAlreadyBound">
          {{ $t('valueClaw.tgBindAlreadyBound') }}
        </wd-button>
        <wd-button size="large" block variant="plain" @click="closeTgBind">
          {{ $t('common.close') }}
        </wd-button>
      </view>
    </view>
  </wd-popup>

  <wd-popup v-model="tgInfoVisible" position="center" :z-index="120" @close="closeTgInfo">
    <view class="tg-modal bg-bg-50 rounded-16rpx p-32rpx w-640rpx max-w-85vw">
      <view class="text-body-3b color-text-950">
        {{ $t('valueClaw.tgInfoTitle') }}
      </view>
      <view class="mt-24rpx flex flex-col gap-16rpx text-caption-1 color-text-700 lh-normal">
        <text>{{ $t('valueClaw.tgInfoBoundText') }}</text>
        <text v-if="tgBotUsername" class="text-body-3b color-text-950">
          {{ $t('valueClaw.tgInfoBotUsername', [tgBotUsername]) }}
        </text>
        <text v-else class="text-caption-2 color-text-500">
          {{ $t('valueClaw.tgInfoBotUsernameMissing') }}
        </text>
      </view>
      <view class="mt-32rpx flex flex-col gap-16rpx">
        <wd-button type="danger" size="large" block variant="plain" :loading="unbindLoading" @click="handleTgUnbind">
          {{ $t('valueClaw.tgUnbind') }}
        </wd-button>
        <wd-button size="large" block variant="plain" @click="closeTgInfo">
          {{ $t('common.close') }}
        </wd-button>
      </view>
    </view>
  </wd-popup>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.vc-header-bar {
  flex-shrink: 0;
}

.hit-48 {
  width: 48rpx;
  height: 48rpx;
}

.vc-brand-title {
  .text-body-3b();
}

.vc-page-title {
  line-height: 1.3;
}

.drawer-hit:active:not(.drawer-hit--disabled) {
  opacity: 0.85;
}

.drawer-hit--disabled {
  opacity: 0.55;
}

.tg-tag-hit:active {
  opacity: 0.85;
}

.quota-hit {
  padding: 8rpx 4rpx;
  margin: -8rpx -4rpx;
}

.quota-hit:active {
  opacity: 0.85;
}

.quota-label {
  line-height: 1.25;
}

.activate-code-link {
  line-height: 1.25;
}

.activate-code-link:active {
  opacity: 0.85;
}

.quota-detail-body {
  max-height: 60vh;
  overflow-y: auto;
}

.quota-detail-line {
  word-break: break-all;
}

.tg-modal {
  box-sizing: border-box;
}
</style>
