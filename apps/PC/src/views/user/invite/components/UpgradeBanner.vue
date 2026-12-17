<script setup lang="ts">
import { api_getCommissionRule } from '@valulu/api/commission'
import { api_getSumInvite } from '@valulu/api/partner'
import { UserType } from '@valulu/enums'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { $b } from '@/utils'

const userStore = useUserStore()
const router = useRouter()
const appStore = useAppStore()

const userType = computed(() => userStore.userInfo?.type)

const levelName = computed(() => {
  switch (userType.value) {
    case UserType.SVIP:
      return $t('user.svip')
    case UserType.VIP:
      return $t('user.vip')
    default:
      return $t('user.normal')
  }
})

const invitedData = ref({
  progress: 0,
  total: 0,
  vip: 0,
  need: 0
})

const commissionRule = ref<any[]>([])

function getCommissionRule(type: UserType) {
  const directRate = commissionRule.value.find(item => item.type === type)?.directRate
  if (directRate) {
    return `${$b(directRate).times(100)}%`
  }
}

const invitedTip = computed(() => {
  switch (userType.value) {
    case UserType.NORMAL:
      return $t('user.userNormalTip', [getCommissionRule(UserType.VIP)])
    case UserType.VIP:
      return $t('user.svipUpgradeTip', [invitedData.value.need, getCommissionRule(UserType.SVIP)])
    default:
      return $t('user.svipTip', [invitedData.value.need])
  }
})

function handleUpgrade() {
  router.push({ name: 'VIP' })
}

onMounted(() => {
  api_getSumInvite().then(res => {
    invitedData.value = {
      progress: res.progress || 0,
      total: res.total || 0,
      vip: res.vip || 0,
      need: res.need || 0
    }
  })
  api_getCommissionRule().then(res => {
    commissionRule.value = res
  })
})
</script>

<template>
  <div class="bg-bg-brand-1-light p-16px flex items-center justify-between gap-32px mx-20px">
    <div class="flex items-center gap-32px flex-1 min-w-0">
      <div class="flex items-center gap-16px shrink-0">
        <v-svg-icon icon="Crown" size="32" :color="appStore.semanticColor.icon['950']" />
        <div class="flex flex-col gap-4px">
          <span class="text-caption-1 color-text-500">{{ $t('user.currentIdentityLevel') }}</span>
          <span class="text-body-1b color-text-950">{{ levelName }}</span>
        </div>
      </div>

      <div class="flex-1 flex flex-col gap-4px min-w-0 max-w-480px">
        <p class="text-caption-2 color-text-600">
          {{ invitedTip }}
        </p>
        <template v-if="userType === UserType.VIP">
          <div class="slider-wrapper">
            <t-slider
              :value="invitedData.progress * 100"
              disabled
              :label="false"
            />
          </div>
          <div class="flex items-center justify-between text-caption-2 color-text-400">
            <span>{{ $t('user.vip') }}</span>
            <span>{{ $t('user.svip') }}</span>
          </div>
        </template>
      </div>
    </div>

    <t-button v-show="userType === UserType.NORMAL" theme="primary" @click="handleUpgrade">
      {{ $t('user.upgradeNow') }}
    </t-button>
  </div>
</template>

<style scoped lang="less">
.slider-wrapper {
  :deep(.t-slider) {
    .t-slider__track {
      background-color: var(--v-bg-brand-1);
    }

    .t-slider__button {
      border-color: var(--v-bg-brand-1) !important;
    }
  }
}
</style>
