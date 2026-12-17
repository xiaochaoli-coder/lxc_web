<script setup lang="ts">
import dayjs from 'dayjs'
import PermissionType from '@/components/PermissionType/index.vue'
import { useUserStore } from '@/stores/user'
import { centerEllipsis } from '@/utils'

const userStore = useUserStore()

const username = computed(() => {
  return userStore.userInfo?.username || ''
})
</script>

<template>
  <div class="p-y-96px flex flex-col flex-items-center gap-8px text-center">
    <div>
      <v-avatar shape="round" size="80px" :image="userStore.userInfo?.icon" />
    </div>
    <PermissionType />
    <div class="text-body-2b">
      {{ username.length > 18 ? centerEllipsis(username, 6) : username }}
    </div>
    <div v-if="userStore.userInfo?.permissionExpired" class="expire text-body-3">
      {{ $t('user.expireTime', [dayjs(userStore.userInfo.permissionExpired).format('YYYY/MM/DD HH:mm:ss')]) }}
    </div>
    <!-- <div class="premium text-body-3b" @click="$router.push('/vip')">
      <NativeSvgIcon icon="Crown" size="20" />
      {{ $t('vip.upgradeToPro') }}
    </div> -->
  </div>
</template>

<style scoped lang="less">
.expire {
  padding: 4px 8px;
  color: var(--v-text-400);
  border: solid 1px var(--v-border-200);
}

.premium {
  padding: 4px 0;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 4px;
  color: var(--v-text-brand-1);
  cursor: pointer;
  border: solid 1px var(--v-border-brand-1);
}
</style>
