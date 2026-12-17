<script lang="ts" setup>
import { UserPermissionType } from '@valulu/enums'
import { useUserStore } from '@/stores/user'

const props = defineProps<{
  size?: 'small' | 'medium' | 'large'
}>()
const sizeFontClass = computed(() => {
  if (props.size === 'small') {
    return 'text-caption-2b'
  } else if (props.size === 'medium') {
    return 'text-body-3b'
  } else if (props.size === 'large') {
    return 'text-body-1b'
  }
  return 'text-caption-2b'
})
const userStore = useUserStore()

const UserPermissionTypes = computed(() => [
  {
    type: UserPermissionType.NORMAL,
    name: $t('user.permissionNormal'),
    icon: new URL(`@/assets/images/user/vip/vip0.png`, import.meta.url).href,
    color: '#717784',
    bgColor: 'rgba(202, 207, 216, 0.15)'
  },
  {
    type: UserPermissionType.VIP_EXPERIENCE,
    name: $t('user.permissionVipTrial'),
    icon: new URL(`@/assets/images/user/vip/vip1.png`, import.meta.url).href,
    color: '#FF9739',
    bgColor: 'rgba(255, 172, 97, 0.1)'
  },
  {
    type: UserPermissionType.VIP_PRO_EXPERIENCE,
    name: $t('user.permissionVipProTrial'),
    icon: new URL(`@/assets/images/user/vip/vip1.png`, import.meta.url).href,
    color: '#FF9739',
    bgColor: 'rgba(255, 172, 97, 0.1)'
  },
  {
    type: UserPermissionType.VIP,
    name: $t('user.permissionVip'),
    icon: new URL(`@/assets/images/user/vip/vip2.png`, import.meta.url).href,
    color: '#7A8DA2',
    bgColor: 'rgba(154, 172, 188, 0.1)'
  },
  {
    type: UserPermissionType.VIP_PRO,
    name: $t('user.permissionVipPro'),
    icon: new URL(`@/assets/images/user/vip/vip4.png`, import.meta.url).href,
    color: '#FEAE00',
    bgColor: 'rgba(254, 195, 13, 0.1)'
  }
])

const current = computed(() => UserPermissionTypes.value.find(item => item.type === userStore.userInfo?.permissionType))
</script>

<template>
  <div v-if="current" :style="{ backgroundColor: current.bgColor }" class="h-24px px-8px flex flex-items-center gap-4px w-fit">
    <img :src="current.icon" alt="" class="w-16px h-16px">
    <div :style="{ color: current.color }" :class="sizeFontClass">
      {{ current.name }}
    </div>
  </div>
</template>

<style lang="less" scoped>

</style>
