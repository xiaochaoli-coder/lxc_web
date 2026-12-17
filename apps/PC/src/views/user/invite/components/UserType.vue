<script setup lang="ts">
import type { Icon } from '@/components/SvgIcon'
import { UserType } from '@valulu/enums'
import dayjs from 'dayjs'
import { NativeSvgIcon } from '@/components/SvgIcon'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

const type = computed(() => userStore.userInfo?.type)

const UserPermissionTypes = computed(() => [
  {
    type: UserType.NORMAL,
    name: $t('user.permissionNormal'),
    icon: 'UserSingleNeutral'
  },
  {
    type: UserType.VIP,
    name: $t('user.vip'),
    icon: 'UserMultipleGroup'
  },
  {
    type: UserType.SVIP,
    name: $t('user.svip'),
    icon: 'UserMultipleGroup1'
  },
  {
    type: UserType.PARTNER,
    name: $t('user.partner'),
    icon: 'UserMultipleGroup2'
  },
  {
    type: UserType.SENIOR_PARTNER,
    name: $t('user.seniorPartner'),
    icon: 'UserMultipleGroup3'
  }
])

const current = computed(() => UserPermissionTypes.value.find(item => item.type === type.value)!)
</script>

<template>
  <div
    class="p-6px flex justify-center items-center gap-2px whitespace-nowrap bg-bg-brand-1-light"
  >
    <div class="text-caption-1b color-text-950 flex items-center gap-2px">
      <NativeSvgIcon :icon="current.icon as Icon" size="20" class="icon" :class="`icon_${type}`" />
      <span class="text-body-3b color-text-500">{{ current.name }}</span>
      <span v-if="!userStore.userInfo?.typeFlag && type !== UserType.NORMAL">
        {{
          $t("user.expireTime", [
            dayjs(userStore.userInfo?.permissionExpired).format("YYYY/MM/DD HH:mm:ss"),
          ])
        }}
      </span>
    </div>
  </div>
</template>

<style scoped lang="less">
.icon {
  color: var(--v-icon-950);
  &_1 {
    color: var(--v-icon-500);
  }
}
</style>
