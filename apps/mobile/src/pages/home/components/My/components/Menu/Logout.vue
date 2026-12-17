<script setup lang="ts">
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()
const router = useRouter()

const visible = ref(false)
const pendingLogout = ref(false)

function logout() {
  pendingLogout.value = true
  visible.value = false
}

function onPopupAfterLeave() {
  if (!pendingLogout.value) return
  pendingLogout.value = false
  userStore.logout()
  router.replace('/pages/home/index')
}
</script>

<template>
  <v-popup v-model="visible" :header="false" @after-leave="onPopupAfterLeave">
    <template #activator="{ props }">
      <slot name="activator" :props="props" />
    </template>
    <template #default>
      <view class="bg-bg-50">
        <view class="item text-caption-1 color-text-400" style="border-bottom: solid 4rpx var(--v-border-100)">
          {{ $t('login.logoutConfirm') }}
        </view>
        <view class="item text-body-3 color-state-error-500" style="border-bottom: solid 4rpx var(--v-border-100)" @click="logout">
          {{ $t('login.logout') }}
        </view>
        <view class="mt-16rpx item text-body-3b color-text-950" @click="visible = false">
          {{ $t('common.cancel') }}
        </view>
      </view>
    </template>
  </v-popup>
</template>

<style scoped lang="less">
.item {
  height: 108rpx;
  display: flex;
  justify-content: center;
  align-items: center;
  background: var(--v-bg-000);
}
</style>
