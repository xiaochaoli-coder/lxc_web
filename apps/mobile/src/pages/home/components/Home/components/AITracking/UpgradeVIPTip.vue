<script setup lang="ts">
import { UserRole } from '@valulu/enums'
import { useUserStore } from '@/stores/user'
import { $t } from '@/utils'

interface Props {
  tip?: string
}

const props = defineProps<Props>()

const router = useRouter()

function handleToLogin() {
  router.push('/pages/login/login')
}

function handleToVIP() {
  router.push('/pages/vip/index')
}

const userStore = useUserStore()
</script>

<template>
  <view class="tip">
    <view class="text-caption-2 color-text-950">
      <text v-if="props.tip">
        {{ props.tip }}
      </text>
      <text v-else-if="userStore.userRole === UserRole.ANONYMOUS">
        {{ $t('alerts.needLoginTip') }}
      </text>
      <text v-else>
        {{ $t('alerts.upgradeVIPTip') }}
      </text>
    </view>
    <wd-button v-if="userStore.userRole === UserRole.ANONYMOUS" size="small" class="flex-shrink-0" theme="primary" @click="handleToLogin">
      {{ $t('common.goToLogin') }}
    </wd-button>
    <wd-button v-else size="small" class="flex-shrink-0" theme="primary" @click="handleToVIP">
      {{ $t('vip.upgradeToPro') }}
    </wd-button>
  </view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.tip {
  background: var(--v-alpha-primary);
  padding: 16rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 32rpx;
}
</style>
