<script setup lang="ts">
import { UserRole } from '@valulu/enums'
import { useUserStore } from '@/stores/user.ts'
import { $t } from '@/utils'

interface Props {
  tip?: string
}

const props = defineProps<Props>()

const router = useRouter()

function handleToLogin() {
  router.push({ name: 'Login' })
}

function handleToVIP() {
  router.push({ name: 'VIP' })
}

const userStore = useUserStore()
</script>

<template>
  <div class="tip">
    <div class="text-caption-1 color-text-950">
      <span v-if="props.tip">{{ props.tip }}</span>
      <span v-else-if="userStore.userRole === UserRole.ANONYMOUS">{{ $t('alerts.needLoginTip') }}</span>
      <span v-else>{{ $t('alerts.upgradeVIPTip') }}</span>
    </div>
    <t-button v-if="userStore.userRole === UserRole.ANONYMOUS" size="small" class="flex-shrink-0" theme="primary" @click="handleToLogin">
      {{ $t('common.goToLogin') }}
    </t-button>
    <t-button v-else size="small" class="flex-shrink-0" theme="primary" @click="handleToVIP">
      {{ $t('vip.upgradeToPro') }}
    </t-button>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.tip {
  background: var(--v-alpha-primary);
  padding: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
}
</style>
