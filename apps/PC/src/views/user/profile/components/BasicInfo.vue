<script setup lang="ts">
import { api_update } from '@valulu/api/account'
import dayjs from 'dayjs'
import { MessagePlugin } from 'tdesign-vue-next'
import { useUserStore } from '@/stores/user'
import AvatarUploader from './AvatarUploader.vue'
import EditInput from './EditInput.vue'

const userStore = useUserStore()

const username = ref('')
watch(
  () => userStore.userInfo?.username,
  (newVal, oldVal) => {
    if (newVal) {
      username.value = newVal
    }
  },
  { immediate: true }
)

function handleConfirmUsername(onComplete: () => void) {
  if (username.value.trim() === '') {
    MessagePlugin.warning($t('user.usernameRequired'))
    return
  }

  api_update({ username: username.value }).then(res => {
    MessagePlugin.success($t('common.saveSuccess'))
    userStore.getUserInfo()
    onComplete()
  })
}

function handleCancelUsername(onComplete: () => void) {
  username.value = userStore.userInfo?.username || ''
  onComplete()
}
</script>

<template>
  <v-card icon="UserCircleSingle" :title="$t('user.basicInfo')">
    <div class="flex gap-16px">
      <div class="flex-1 flex flex-col gap-12px">
        <div class="flex items-center gap-4px">
          <div class="text-caption-1b flex-[0_0_160px]">
            {{ $t('user.nickname') }}
          </div>
          <EditInput v-model="username" class="flex-1" @confirm="handleConfirmUsername" @cancel="handleCancelUsername" />
          <!-- <div class="item-value text-caption-1">
            {{ userStore.userInfo?.username }}
          </div> -->
        </div>
        <div class="flex items-center gap-4px">
          <div class="text-caption-1b flex-[0_0_160px]">
            {{ $t('user.account') }}
          </div>
          <div class="item-value text-caption-1">
            {{ userStore.userInfo?.email ? userStore.userInfo?.email : userStore.userInfo?.mateMaskAddress }}
          </div>
        </div>
        <div class="flex items-center gap-4px">
          <div class="text-caption-1b flex-[0_0_160px]">
            {{ $t('user.lastLogin') }}
          </div>
          <div class="item-value text-caption-1">
            {{ userStore.userInfo?.loginTime ? dayjs(userStore.userInfo?.loginTime).format('YYYY-MM-DD HH:mm:ss') : $t('user.firstLogin') }}
          </div>
        </div>
        <div class="flex items-center gap-4px">
          <div class="text-caption-1b flex-[0_0_160px]">
            {{ $t('user.createTime') }}
          </div>
          <div class="item-value text-caption-1">
            {{ dayjs(userStore.userInfo?.createTime).format('YYYY-MM-DD HH:mm:ss') }}
          </div>
        </div>
      </div>
      <div class="flex-160px flex flex-col justify-between">
        <v-avatar shape="round" size="110px" :image="userStore.userInfo?.icon" />
        <AvatarUploader class="mt-16px" />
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
