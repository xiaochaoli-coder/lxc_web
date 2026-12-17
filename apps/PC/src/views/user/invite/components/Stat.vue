<script setup lang="tsx">
import { api_getCommission, api_getCommissionRule } from '@valulu/api/commission'
import { api_getSumInvite } from '@valulu/api/partner'
import { UserType } from '@valulu/enums'
import { useUserStore } from '@/stores/user'
import { $b } from '@/utils'

const userStore = useUserStore()

const router = useRouter()

const userType = computed(() => userStore.userInfo?.type)

function Item(
  { label, value }: { label: string, value?: string | number },
  { slots }: { slots: Slots }
) {
  return (
    <div class="flex-1 flex flex-col">
      <div class="text-body-3 color-text-600">{label}</div>
      {slots.value?.() || (
        <div class="mt-auto text-headline-4 color-text-brand-1">{value || 0}</div>
      )}
    </div>
  )
}

const commissionData = ref({
  totalCommission: '0',
  directRate: '0',
  indirectRate: '0',
  amount: '',
  freeze: '',
  balance: ''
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

function handleUpgradeVip() {
  router.push({ name: 'VIP' })
}

function handleToWithdraw() {
  router.push({ path: '/user/withdraw' })
}

onMounted(() => {
  api_getCommission().then(res => {
    commissionData.value = res
  })
  api_getSumInvite().then(res => {
    invitedData.value = res
  })
  api_getCommissionRule().then(res => {
    commissionRule.value = res
  })
})
</script>

<template>
  <div class="flex gap-16px">
    <v-card icon="Trophy" :title="$t('user.myCommission')" class="flex-1">
      <div class="h-full flex flex-col gap-16px">
        <div class="gap-16px flex flex-justify-between">
          <Item :label="$t('user.rebateRatio')">
            <template #value>
              <div class="mt-auto flex items-end gap-12px color-text-brand-1">
                <div class="text-headline-4">
                  {{
                    commissionData.directRate
                      ? `${$b(commissionData.directRate).times(100).toFixed(0)}%`
                      : "--"
                  }}
                </div>
                <!--                <div -->
                <!--                  v-if=" -->
                <!--                    commissionData.indirectRate -->
                <!--                      && commissionData.indirectRate !== '0' -->
                <!--                  " -->
                <!--                  class="text-body-1b" -->
                <!--                > -->
                <!--                  {{ $b(commissionData.indirectRate).times(100).toFixed(0) }}% -->
                <!--                </div> -->
              </div>
            </template>
          </Item>
          <Item
            :label="$t('user.totalCommissionRebate')"
            :value="$b(commissionData.totalCommission || 0).toPrice()"
          />
          <Item
            :label="$t('user.withdrawableAmount')"
            :value="Number(commissionData.balance || 0).toFixed(2)"
          />
        </div>
        <div class="mt-auto text-right">
          <t-button
            size="small"
            class="w-100px"
            @click="handleToWithdraw"
          >
            {{ $t("user.withdraw") }}
          </t-button>
        </div>
      </div>
    </v-card>
    <v-card
      icon="UserTeamGroupMember"
      :title="$t('user.invitedFriends')"
      class="flex-1"
    >
      <div class="flex-1 flex flex-col gap-16px">
        <div class="gap-16px flex flex-justify-between">
          <Item
            class="flex-1"
            :label="$t('user.totalFriends')"
            :value="invitedData.total || '--'"
          />
          <Item
            class="flex-1"
            :label="$t('user.contributeFriends')"
            :value="invitedData.vip || '--'"
          />
        </div>
        <div class="mt-auto flex items-center gap-32px">
          <div class="flex-1">
            <div class="flex flex-items-end flex-justify-between">
              <div class="text-caption-2 color-text-600">
                {{ invitedTip }}
              </div>

              <!-- <t-button
                v-if="userType === UserType.NORMAL"
                size="small"
                @click="handleUpgradeVip"
              >
                {{ $t("user.upgrade") }}
              </t-button>
              <t-button v-else-if="userType !== UserType.VIP" size="small" @click="handleUpgradeVip">
                {{ $t("user.renew") }}
              </t-button> -->
            </div>
            <div v-if="userType === UserType.VIP" class="slider-wrapper">
              <t-slider
                :value="invitedData.progress * 100"
                disabled
                :label="false"
              />
            </div>
            <div
              v-if="userType === UserType.VIP"
              class="mt-4px flex items-center justify-between text-caption-2 color-text-400"
            >
              <span>{{ $t("user.vip") }}</span>
              <span>{{ $t("user.svip") }}</span>
            </div>
          </div>
        </div>
      </div>
    </v-card>
  </div>
</template>

<style scoped lang="less">
.slider-wrapper {
  padding-left: 4px;
  margin-top: 4px;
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
