<script setup lang="ts">
import type { Icon } from '@valulu/svg-library'
import { UserType } from '@valulu/enums'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'

const router = useRouter()

const appStore = useAppStore()

const userStore = useUserStore()

const userType = computed(() => userStore?.userInfo?.type)

const step2Tip = computed(() => {
  switch (userType.value) {
    case UserType.NORMAL:
      return $t('user.inviteStep2Tip1')
    default:
      return $t('user.inviteStep2Tip2')
  }
})

interface Step {
  title: string
  tip: string
  icon: Icon
}

const steps = computed<Step[]>(() => [
  {
    title: $t('user.inviteStep1Title'),
    tip: $t('user.inviteStep1Tip1'),
    icon: 'Megaphone2'
  },
  {
    title: $t('user.inviteStep2Title'),
    tip: step2Tip.value,
    icon: 'CrownCircle'
  },
  {
    title: $t('user.inviteStep3Title'),
    tip: $t('user.inviteStep3Tip1'),
    icon: 'CoinsStack'
  }
])

function handleUpgradeVip() {
  router.push('/pages/vip/index')
}
</script>

<template>
  <view>
    <view class="flex items-center gap-16rpx">
      <v-svg-icon
        icon="GiveGift"
        size="48rpx"
        :color="appStore.semanticColor.icon['950']"
      />
      <view class="text-body-3b color-text-950">
        {{ $t("user.referralProgram") }}
      </view>
    </view>

    <view class="mt-32rpx flex flex-col gap-64rpx">
      <view
        v-for="(item, index) in steps"
        :key="item.icon"
        class="flex items-center gap-48rpx"
      >
        <view
          class="w-124rpx p-l-16rpx text-headline-3 color-state-brand-1-50 position-relative"
        >
          {{ index + 1 }}
          <v-svg-icon
            class="position-absolute right-0 top-16rpx"
            :icon="item.icon"
            size="80rpx"
            :color="appStore.semanticColor.icon['950']"
          />
        </view>

        <view class="flex items-center gap-48rpx">
          <view class="flex flex-col gap-8rpx">
            <view class="text-body-3b color-text-950">
              {{ item.title }}
            </view>
            <view class="text-caption-1 color-text-500">
              {{ item.tip }}
            </view>
          </view>

          <template v-if="index === 1">
            <wd-button
              v-if="userType === UserType.NORMAL"
              @click="handleUpgradeVip"
            >
              {{ $t("user.upgrade") }}
            </wd-button>
            <wd-button v-else @click="handleUpgradeVip">
              {{ $t("user.renew") }}
            </wd-button>
          </template>
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="less"></style>
