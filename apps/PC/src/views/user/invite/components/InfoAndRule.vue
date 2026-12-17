<script setup lang="ts">
import type { Icon } from '@valulu/svg-library'
import type { InviteRebateType } from '../types'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { copyText } from '@/utils'
import Rules from './Rules.vue'

const props = defineProps<{
  type: InviteRebateType
}>()

interface InvitationItem {
  label: string
  value: string
  icon: Icon
  underline?: boolean
}

const appStore = useAppStore()
const userStore = useUserStore()

const rulesRef = useTemplateRef<InstanceType<typeof Rules>>('rulesRef')

const invitations = computed<InvitationItem[]>(() => {
  const inviteCode = userStore.userInfo?.inviteCode || 'EDK3CF'
  return [
    {
      label: $t('user.inviteCode'),
      value: inviteCode,
      icon: 'SendEmail'
    },
    {
      label: $t('user.myLink'),
      value: `${location.origin}/login?inviteCode=${inviteCode}`,
      icon: 'LinkChain',
      underline: true
    }
  ]
})

function handleOpenRules() {
  rulesRef.value?.open()
}
</script>

<template>
  <div class="flex gap-32px items-stretch px-20px">
    <v-card
      icon="GiveGift"
      :title="$t('user.myInvitationInfo')"
      no-border
      background-color="var(--v-bg-brand-1-light)"
      class="flex-1"
    >
      <div class="mt-16px flex flex-col gap-16px">
        <div
          v-for="item in invitations"
          :key="item.label"
          class="flex items-center"
        >
          <div class="w-140px flex items-center gap-4px shrink-0 px-4px py-4px text-caption-1b color-text-600">
            <v-svg-icon
              :icon="item.icon"
              size="18"
              :fixed-color="false"
              :color="appStore.semanticColor.icon['600']"
            />
            <span class="truncate">{{ item.label }}</span>
          </div>
          <div class="flex-1 flex items-center justify-between gap-8px px-8px py-4px bg-bg-000 min-w-0">
            <span
              class="flex-1 text-caption-1b color-text-950 truncate"
              :class="item.underline && 'underline'"
            >
              {{ item.value }}
            </span>
            <v-svg-icon
              class="cursor-pointer shrink-0"
              icon="Copy2"
              size="18"
              :fixed-color="false"
              :color="appStore.semanticColor.icon['400']"
              @click="copyText(item.value)"
            />
          </div>
        </div>
      </div>
    </v-card>

    <v-card
      icon="Trophy"
      :title="$t('user.ruleExplanation')"
      no-border
      background-color="var(--v-bg-brand-1-light)"
      class="flex-1"
    >
      <template #action>
        <div
          v-if="props.type === 'subscription'"
          class="flex items-center justify-end gap-4px text-caption-1 color-text-brand-1 cursor-pointer"
          @click="handleOpenRules"
        >
          <span>{{ $t('user.viewDetailedRules') }}</span>
          <v-svg-icon
            icon="TaillessLineArrowRight1"
            size="16"
            :fixed-color="false"
            :color="appStore.semanticColor.icon['brand-1']"
          />
        </div>
      </template>

      <div class="mt-16px text-caption-1 color-text-600">
        <i18n-t
          v-if="props.type === 'apiTrade'"
          keypath="user.infoRuleApiTrade"
          tag="p"
        >
          <template #bitget>
            <router-link class="color-text-brand-1" to="/user/tradeApi">
              Bitget
            </router-link>
          </template>
        </i18n-t>

        <i18n-t
          v-else-if="props.type === 'friendTrade'"
          keypath="user.infoRuleFriendTrade"
          tag="p"
        >
          <template #bitget>
            <router-link class="color-text-brand-1" to="/user/tradeApi">
              Bitget
            </router-link>
          </template>
        </i18n-t>

        <template v-else>
          <p>{{ $t('user.infoRuleSubscriptionDesc1') }}</p>
          <i18n-t keypath="user.infoRuleSubscriptionDesc2" tag="p">
            <template #promotionPioneer>
              <span class="color-text-brand-1">20%</span>
            </template>
            <template #promotionAmbassador>
              <span class="color-text-brand-1">30%</span>
            </template>
          </i18n-t>
        </template>
      </div>
    </v-card>

    <Rules ref="rulesRef" :show-trigger="false" />
  </div>
</template>
