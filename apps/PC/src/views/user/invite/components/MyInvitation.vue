<script setup lang="ts">
import type { Icon } from '@valulu/svg-library'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { copyText } from '@/utils'
import UserTypeComponent from '@/views/user/invite/components/UserType.vue'
import Rules from './Rules.vue'

const appStore = useAppStore()
const userStore = useUserStore()

interface Invitation {
  label: string
  value: string
  icon: Icon
}

const invitations = computed<Invitation[]>(() => {
  return [
    {
      label: $t('user.inviteCode'),
      value: userStore.userInfo?.inviteCode || '',
      icon: 'SendEmail'
    },
    {
      label: $t('user.myLink'),
      value: `${location.origin}/login?inviteCode=${userStore.userInfo?.inviteCode || ''}`,
      icon: 'LinkChain'
    }
  ]
})
</script>

<template>
  <v-card icon="GiveGift" :title="$t('route.ReferralFriends')" class="my-invitation-container">
    <UserTypeComponent class="w-fit" />
    <div class="mt-32px flex items-center gap-32px">
      <div class="flex-1 flex flex-col gap-16px">
        <div
          v-for="(invitation, index) in invitations"
          :key="index"
          class="text-caption-1b"
        >
          <div class="flex items-center gap-4px">
            <v-svg-icon
              :icon="invitation.icon"
              size="18"
              :fixed-color="false"
              :color="appStore.semanticColor.icon['600']"
            />
            <span class="color-text-600"> {{ invitation.label }}</span>
          </div>
          <div
            class="m-t-8px flex-1 flex items-center justify-center p-y-6px p-x-8px color-text-950 bg-bg-50"
          >
            <span class="flex-1">{{ invitation.value }}</span>
            <v-svg-icon
              class="cursor-pointer"
              icon="Copy2"
              size="18"
              :fixed-color="false"
              :color="appStore.semanticColor.icon['400']"
              @click="copyText(invitation.value)"
            />
          </div>
        </div>
      </div>
      <img
        class="w-206px h-206px m-t-[-40px] m-b-[-16px] m-r-[-16px]"
        src="@/assets/images/user/valulu-invite.png"
      >
    </div>
    <div class="rule-wrapper">
      <Rules />
    </div>
  </v-card>
</template>

<style scoped lang="scss">
.my-invitation-container {
  position: relative;
  .rule-wrapper {
    position: absolute;
    top: 16px;
    right: 16px;
  }
}
</style>
