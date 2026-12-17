<script setup lang="tsx">
import { api_getSumInvite } from '@valulu/api/partner'
import { UserType } from '@valulu/enums'
import { UniView } from '@/components/TsxHelper'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'

const appStore = useAppStore()
const userStore = useUserStore()

const router = useRouter()

const userType = computed(() => userStore.userInfo?.type)

function Item(
  { label, value }: { label: string, value?: string | number },
  { slots }: { slots: Slots }
) {
  return (
    <UniView class="p-32rpx bg-bg-50">
      <UniView class="text-caption-1 color-text-500">{label}</UniView>
      {slots.value?.() || (
        <UniView class="text-body-2b color-text-950">{value || 0}</UniView>
      )}
    </UniView>
  )
}

const invitedData = ref({
  progress: 0,
  total: 0,
  vip: 0,
  need: 0
})

const invitedTip = computed(() => {
  switch (userType.value) {
    case UserType.NORMAL:
      return $t('user.userNormalTip', ['20%'])
    case UserType.VIP:
      return $t('user.svipUpgradeTip', [invitedData.value.need.toString()])
    default:
      return $t('user.svipTip', [invitedData.value.need.toString()])
  }
})

function handleUpgradeVip() {
  router.push('/pages/vip/index')
}

onMounted(() => {
  api_getSumInvite().then(res => {
    invitedData.value = res
  })
})
</script>

<template>
  <view>
    <view class="flex items-center gap-16rpx">
      <v-svg-icon
        icon="UserTeamGroupMember"
        size="48rpx"
        :color="appStore.semanticColor.icon['950']"
      />
      <view class="text-body-3b color-text-950">
        {{ $t("user.invitedFriends") }}
      </view>
    </view>
    <view class="mt-32rpx flex gap-32rpx">
      <view
        class="flex-1"
        @click="router.push('/pages/InvitationRecord/index')"
      >
        <Item
          :label="$t('user.totalFriends')"
          :value="invitedData.total || '--'"
        />
      </view>

      <view class="flex-1" @click="router.push('/pages/rebateRecord/index')">
        <Item
          :label="$t('user.contributeFriends')"
          :value="invitedData.vip || '--'"
        />
      </view>
    </view>
    <view class="mt-32rpx px-32rpx py-16rpx bg-border-brand-1-light">
      <view class="flex justify-between items-center gap-32rpx text-caption-1">
        <view class="color-text-600">
          {{ invitedTip }}
        </view>
        <view
          v-if="userType === UserType.NORMAL"
          class="color-text-brand-1 whitespace-nowrap"
          @click="handleUpgradeVip"
        >
          {{ $t("user.upgrade") }}
        </view>
        <view
          v-else
          class="color-text-brand-1 whitespace-nowrap"
          @click="handleUpgradeVip"
        >
          {{ $t("user.renew") }}
        </view>
      </view>

      <wd-slider
        v-if="userType === UserType.VIP"
        class="mt-8rpx"
        :model-value="invitedData.progress * 100"
        hide-label
        hide-min-max
        inactive-color="var(--v-bg-000)"
      />
      <view
        v-if="userType === UserType.VIP"
        class="mt-4px flex items-center justify-between text-caption-2 color-text-400"
      >
        <span>{{ $t("user.vip") }}</span>
        <span>{{ $t("user.svip") }}</span>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss"></style>
