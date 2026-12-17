<script setup lang="ts">
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { bindingWalletAddress } from '../BindingAddress'
import BindingEmail from './BindingEmail.vue'

const appStore = useAppStore()
const userStore = useUserStore()

function handlebindingAddress() {
  bindingWalletAddress()
}
</script>

<template>
  <v-card icon="MailSendEnvelope" :title="$t('user.bindingAccount')">
    <div class="flex gap-16px">
      <div class="flex-1 flex flex-col gap-12px">
        <div class="flex items-center gap-4px">
          <div class="text-caption-1b flex-[0_0_160px]">
            {{ $t('user.email') }}
          </div>
          <div v-if="userStore.userInfo?.email" class="item-value text-caption-1">
            {{ userStore.userInfo.email }}
          </div>
          <BindingEmail v-else />
        </div>
        <div class="flex items-center gap-4px">
          <div class="text-caption-1b flex-[0_0_160px]">
            {{ $t('user.address') }}
          </div>
          <div v-if="userStore.userInfo?.mateMaskAddress" class="item-value text-caption-1">
            {{ userStore.userInfo.mateMaskAddress }}
          </div>
          <t-button v-else @click="handlebindingAddress">
            {{ $t('user.bind') }}
          </t-button>
        </div>
      </div>
    </div>
  </v-card>
</template>

<style scoped lang="less">
.item-value {
  padding: 6px 8px;
  height: 36px;
  flex: 1;
  display: flex;
  align-items: center;
  background: var(--v-bg-50);
}
</style>
