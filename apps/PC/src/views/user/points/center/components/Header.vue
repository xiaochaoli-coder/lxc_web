<script setup lang="ts">
import { api_pointAccountInfo, api_pointSignCalendar } from '@valulu/api/point'
import { LocaleType, StorageKeyType } from '@valulu/enums'
import { useRequest } from 'alova/client'
import DocEnUS from '@/assets/markdown/Point/en-US.md?raw'
import DocViVN from '@/assets/markdown/Point/vi-VN.md?raw'
import DocZhCN from '@/assets/markdown/Point/zh-CN.md?raw'
import DocZhTW from '@/assets/markdown/Point/zh-TW.md?raw'
import { MarkdownDialog } from '@/components/MarkdownDialog'
import { SkeletonText } from '@/components/Skeleton'
import SvgIcon from '@/components/SvgIcon/index'
import { useAppStore } from '@/stores/app.ts'
import { $t } from '@/utils'
import { VLocalStorage } from '@/utils/storage.ts'
import { formatYyyyMm } from '@/views/user/points/center/utils.ts'
import Box from './Box.vue'

const POINT_RULES_MARKDOWN: Record<LocaleType, string> = {
  [LocaleType.EN_US]: DocEnUS,
  [LocaleType.ZH_CN]: DocZhCN,
  [LocaleType.ZH_TW]: DocZhTW,
  [LocaleType.VI_VN]: DocViVN
}

const markdownDialogRef = useTemplateRef<InstanceType<typeof MarkdownDialog>>('markdownDialog')

const { loading, data, send } = useRequest(api_pointAccountInfo, {
  initialData: () => null
})

const baseSignPoints = ref(0)

const { loading: baseSignPointsLoading } = useRequest(() => {
  const now = new Date()
  return api_pointSignCalendar({ month: formatYyyyMm(now.getFullYear(), now.getMonth()) })
}).onSuccess(res => {
  baseSignPoints.value = res.data.baseSignPoints
})

const router = useRouter()

function handleToVIP() {
  router.push({ name: 'VIP' })
}

function handleToShop() {
  router.push('/user/points/shop')
}

function handleToWithDraw() {
  router.push('/user/withdraw')
}

const appStore = useAppStore()

function openPointRulesDialog() {
  const markdown = POINT_RULES_MARKDOWN[appStore.locale] ?? POINT_RULES_MARKDOWN[LocaleType.ZH_CN]
  markdownDialogRef.value?.open(markdown, $t('points.pointsRulesTitle'))
}

onMounted(() => {
  if (!VLocalStorage.get(StorageKeyType.POINT_RULES_DIALOG_SEEN)) {
    VLocalStorage.set(StorageKeyType.POINT_RULES_DIALOG_SEEN, true)
    openPointRulesDialog()
  }
})

defineExpose({
  reload: send
})
</script>

<template>
  <Box>
    <div class="header">
      <div>
        <div class="flex flex-items-center gap-8px">
          <SvgIcon
            size="28"
            icon="CoinsStack"
            :color="appStore.semanticColor.icon['950']"
          />
          <div class="text-body-1b color-text-950">
            {{ $t('route.TaskCenter') }}
          </div>
          <t-link theme="primary" hover="color" @click="openPointRulesDialog">
            {{ $t('points.pointsRulesLink') }}
          </t-link>
          <!--          <SvgIcon -->
          <!--            icon="InformationCircle" -->
          <!--            size="20" -->
          <!--            :color="appStore.semanticColor.icon['950']" -->
          <!--            class="cursor-pointer" -->
          <!--            @click="openPointRulesDialog" -->
          <!--          /> -->
        </div>
        <div class="flex gap-32px">
          <div>
            <div class="mt-32px text-body-3 color-text-600">
              {{ $t('points.myPoints') }}
            </div>
            <SkeletonText v-if="loading && !data" font="text-headline-4" />
            <div v-else-if="data" class="text-headline-4 color-text-brand-1">
              {{ data.balance }}
            </div>
            <div v-else class="text-headline-4 color-text-950">
              --
            </div>
          </div>
          <div>
            <div class="mt-32px text-body-3 color-text-600">
              {{ $t('points.pointsUsageSection') }}
            </div>
            <div class="mt-8px flex gap-16px">
              <t-link theme="primary" hover="color" @click="handleToVIP">
                {{ $t('points.pointsUsageGoSubscribe') }}
              </t-link>
              <t-link theme="primary" hover="color" @click="handleToWithDraw">
                {{ $t('points.pointsUsageGoWithdraw') }}
              </t-link>
              <t-link theme="primary" hover="color" @click="handleToShop">
                {{ $t('points.pointsUsageGoRedeem') }}
              </t-link>
            </div>
          </div>
        </div>
        <SkeletonText v-if="baseSignPointsLoading" font="text-body-3" />
        <div v-else class="mt-16px text-body-3 color-text-600">
          {{ $t('points.todaySign') }}
          <span class="text-body-3b color-text-brand-1">+{{ baseSignPoints || 0 }}</span>
          {{ $t('points.pointsUnit') }}
        </div>
      </div>
      <img src="../../../../../assets/images/points/valulu.png" alt="">
    </div>
    <MarkdownDialog ref="markdownDialog" />
  </Box>
</template>

<style scoped lang="less">
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
</style>
