<script setup lang="ts">
import { api_pageList, api_receive } from '@valulu/api/vipBenefit'
import { BenefitStatus, BenefitType, UserPermissionType, UserRole } from '@valulu/enums'
import { useStorage } from '@vueuse/core'
import { useWatcher } from 'alova/client'
import { MessagePlugin } from 'tdesign-vue-next'
import { useUserStore } from '@/stores/user.ts'
import { $t, parseI18nString } from '@/utils'
import { CodeType } from '@/utils/alova'
import { buildCommunityLeaderboardRewardDialogMessage } from '@/utils/benefitFormat'
import { SubDialog } from '@/utils/layoutDialogQueue.ts'

interface Props {
  weight: number
}

interface CommunityLeaderboardBenefit {
  uniqueKey: string
  benefitType: number
  status: number
  permissionType: number
  duration: number
  ext: string
}

const props = withDefaults(defineProps<Props>(), {})

const visible = ref(false)
const claimLoading = ref(false)

const subDialog = new SubDialog({
  weight: props.weight,
  type: 'pending',
  onOpen: () => {
    visible.value = true
  }
})

const userStore = useUserStore()

const benefitList = ref<CommunityLeaderboardBenefit[]>([])
const currentBenefitIndex = ref(0)

const currentBenefit = computed(() => {
  const list = benefitList.value
  const index = currentBenefitIndex.value
  if (!list.length || index < 0 || index >= list.length) {
    return null
  }
  return list[index]
})

const dialogMessage = computed(() => {
  const benefit = currentBenefit.value
  if (!benefit) return ''
  return buildCommunityLeaderboardRewardDialogMessage(
    benefit.duration,
    benefit.permissionType,
    benefit.ext
  )
})

const codeMsg: Record<number, string> = {
  [CodeType.VIP_BENEFIT_OTHER]: $t('benefit.errorOtherType'),
  [CodeType.VIP_BENEFIT_NOT_EXIST]: $t('benefit.errorNotExist'),
  [CodeType.VIP_BENEFIT_HAS_RECEIVED]: $t('benefit.errorHasReceived'),
  [CodeType.VIP_BENEFIT_RECEIVE_LOCK]: $t('benefit.errorReceiveLock'),
  [CodeType.VIP_BENEFIT_RECEIVE_TYPE_NOT_SAME]: $t('benefit.errorTypeNotSame')
}

watch(
  () => benefitList.value.length,
  (length, prevLength) => {
    if ((prevLength ?? 0) === 0 && length > 0) {
      currentBenefitIndex.value = 0
      open()
    }
  }
)

const readCommunityLeaderboardDialogList = useStorage<string[]>('read-community-leaderboard-dialog', [])

watch(visible, isVisible => {
  if (!isVisible) return
  const benefit = currentBenefit.value
  if (!benefit?.uniqueKey) return
  if (readCommunityLeaderboardDialogList.value.includes(benefit.uniqueKey)) return
  readCommunityLeaderboardDialogList.value.push(benefit.uniqueKey)
})

function open() {
  subDialog.setOpen()
}

function close() {
  visible.value = false

  if (!benefitList.value.length) {
    return
  }

  currentBenefitIndex.value += 1

  if (currentBenefitIndex.value < benefitList.value.length) {
    setTimeout(open, 500)
    return
  }

  subDialog.done()
  currentBenefitIndex.value = 0
  benefitList.value = []
}

function resolveRoleAfterClaim(permissionType: number): UserRole {
  switch (permissionType) {
    case UserPermissionType.VIP:
    case UserPermissionType.VIP_EXPERIENCE:
      return UserRole.VIP
    case UserPermissionType.VIP_PRO:
    case UserPermissionType.VIP_PRO_EXPERIENCE:
      return UserRole.VIP_PRO
    default:
      return userStore.userRole
  }
}

async function handleClaimNow() {
  const benefit = currentBenefit.value
  if (!benefit?.uniqueKey || claimLoading.value) return

  try {
    claimLoading.value = true
    const res = await api_receive({
      uniqueKey: benefit.uniqueKey
    }) as { code: number, [key: string]: unknown }
    claimLoading.value = false

    if (res?.code === CodeType.SUCCESS) {
      MessagePlugin.success({ content: $t('benefit.claimSuccess') }).then()
      userStore.updateUserRole(resolveRoleAfterClaim(benefit.permissionType))
      await userStore.getUserInfo()
      close()
      return
    }

    if (res?.code) {
      MessagePlugin.error({
        content: codeMsg[res.code] || parseI18nString($t('benefit.claimFailed'))
      }).then()
    }
  } catch {
    claimLoading.value = false
    MessagePlugin.error({ content: $t('benefit.claimFailed') }).then()
  }
}

function filterUnclaimedBenefits(list: CommunityLeaderboardBenefit[]) {
  const queuedKeySet = new Set(benefitList.value.map(item => item.uniqueKey))
  return list.filter(item =>
    item.benefitType === BenefitType.COMMUNITY_LEADERBOARD_REWARD
    && item.status === BenefitStatus.UNCLAIMED
    && !readCommunityLeaderboardDialogList.value.includes(item.uniqueKey)
    && !queuedKeySet.has(item.uniqueKey)
  )
}

const { send } = useWatcher(
  () => api_pageList({
    page: 1,
    pageSize: 1,
    benefitType: BenefitType.COMMUNITY_LEADERBOARD_REWARD
  }),
  [() => userStore.isLogin],
  {
    middleware: (context, next) => {
      if (!userStore.isLogin) {
        subDialog.setSkip()
        return
      }
      next()
    },
    immediate: true
  }
).onSuccess(res => {
  const rawList = (res as { list?: CommunityLeaderboardBenefit[] }).list
    ?? (res as { data?: { list?: CommunityLeaderboardBenefit[] } }).data?.list
    ?? []
  const unReadList = filterUnclaimedBenefits(rawList)
  benefitList.value = [...benefitList.value, ...unReadList]
  if (!benefitList.value.length) {
    subDialog.setSkip()
  }
  setTimeout(send, 20 * 1000)
}).onError(() => {
  subDialog.setSkip()
})
</script>

<template>
  <t-dialog
    v-model:visible="visible"
    :header="false"
    destroy-on-close
    width="440"
    @close="close"
  >
    <p v-if="dialogMessage" class="text-caption-1 color-text-600">
      {{ dialogMessage }}
    </p>
    <template #footer>
      <t-button
        theme="default"
        variant="outline"
        @click="close"
      >
        {{ $t('benefit.claimLater') }}
      </t-button>
      <t-button
        theme="primary"
        :loading="claimLoading"
        @click="handleClaimNow"
      >
        {{ $t('benefit.claimNow') }}
      </t-button>
    </template>
  </t-dialog>
</template>

<style scoped lang="less">

</style>
