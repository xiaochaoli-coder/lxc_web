<script setup lang="ts">
import { UserPermissionType } from '@valulu/enums'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

const images: any = {
  [UserPermissionType.NORMAL]: '/static/images/my/vip0.png',
  [UserPermissionType.VIP_EXPERIENCE]: '/static/images/my/vip1.png',
  [UserPermissionType.VIP_PRO_EXPERIENCE]: '/static/images/my/vip1.png',
  [UserPermissionType.VIP]: '/static/images/my/vip2.png',
  [UserPermissionType.VIP_PRO]: '/static/images/my/vip4.png'
}
</script>

<template>
  <image v-if="userStore.userInfo?.permissionType" class="w-40rpx h-40rpx" :src="images[userStore.userInfo.permissionType]" />
</template>

<style scoped lang="scss"></style>
