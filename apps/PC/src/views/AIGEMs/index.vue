<script setup lang="ts">
import { AIGEMsType, UserRole } from '@valulu/enums'
import { guideLong, guideLongInflowAlert, guideShort } from '@valulu/guide'
import Guide from '@/components/Guide'
import Header from '@/components/Header'
import Page from '@/components/Page'
import Tabs from '@/components/Tabs'
import { FadeTransition } from '@/components/Transition'
import { useChildrenPage } from '@/hooks/useChildrenPage.ts'
import { useTutorial } from '@/layouts/components/Tutorial'
import { useAppStore } from '@/stores/app.ts'
import { useUserStore } from '@/stores/user.ts'
import { $t } from '@/utils'
import { useAIGEMs } from '@/views/AIGEMs/useAIGEMs.ts'
import UpgradeVIPTip from './components/UpgradeVIPTip.vue'

const { currentPage, options } = useChildrenPage<AIGEMsType>([
  { name: 'LongInflowAlert', value: AIGEMsType.LONG_INFLOW_ALERT },
  { name: 'Long', value: AIGEMsType.LONG },
  { name: 'Short', value: AIGEMsType.SHORT },
  { name: 'GEMsFilters', value: AIGEMsType.CUSTOM_FILTER }
])

const guide = computed(() => {
  switch (currentPage.value) {
    case AIGEMsType.LONG_INFLOW_ALERT:
      return guideLongInflowAlert
    case AIGEMsType.LONG:
      return guideLong
    case AIGEMsType.SHORT:
      return guideShort
    default:
      return guideLongInflowAlert
  }
})

const appStore = useAppStore()

const { openLayoutDialog, toHistoryKey } = useAIGEMs()

const router = useRouter()

function handleToAITrackingHistory() {
  router.push({
    name: (function () {
      switch (currentPage.value) {
        case AIGEMsType.LONG_INFLOW_ALERT:
          return 'AITrackingHistory-LongInflowAlert'
        case AIGEMsType.LONG:
          return 'AITrackingHistory-Long'
        case AIGEMsType.SHORT:
          return 'AITrackingHistory-Short'
        default:
          return 'AITrackingHistory-LongInflowAlert'
      }
    })()
  })
}

provide(toHistoryKey, handleToAITrackingHistory)

const GuideDialog = defineAsyncComponent(() => import('./components/GuideDialog.vue'))
const guideDialogRef = useTemplateRef<InstanceType<typeof GuideDialog>>('guideDialog')

const { openTutorial } = useTutorial()

function handleExtraGuide() {
  switch (currentPage.value) {
    case AIGEMsType.LONG_INFLOW_ALERT:
      openTutorial(['intro1'])
      break
    case AIGEMsType.LONG:
      guideDialogRef.value?.open('long')
      break
    case AIGEMsType.SHORT:
      guideDialogRef.value?.open('short')
      break
  }
}

const userStore = useUserStore()
</script>

<template>
  <Page max-width="100%">
    <Header :title="$t('route.AILongShort')" />
    <div class="mt-16px text-caption-1 color-text-500">
      {{ $t('AIGEMs.pageSubtitle') }}
    </div>
    <div class="flex flex-items-center flex-justify-between">
      <Tabs v-model="currentPage" class="mt-16px" :options />
      <!--      <SvgIcon -->
      <!--        v-if="currentPage !== AIGEMsType.CUSTOM_FILTER" -->
      <!--        class="cursor-pointer" -->
      <!--        icon="CircleClock" -->
      <!--        size="28" -->
      <!--        :color="appStore.semanticColor.icon['950']" -->
      <!--        @click="handleToAITrackingHistory" -->
      <!--      /> -->
      <t-link theme="primary" hover="color" @click="handleToAITrackingHistory">
        {{ $t('route.AITrackingHistory') }}
      </t-link>
    </div>
    <Guide v-if="currentPage !== AIGEMsType.CUSTOM_FILTER" class="mt-16px" :guide="guide">
      <template #extra>
        <t-link theme="primary" hover="color" @click.stop="handleExtraGuide">
          {{ $t('AIGEMs.illustratedGuide') }}
        </t-link>
      </template>
    </Guide>
    <UpgradeVIPTip v-if="userStore.userRole === UserRole.VIP" class="mt-16px" />
    <router-view v-slot="{ Component }">
      <FadeTransition>
        <component :is="Component" />
      </FadeTransition>
    </router-view>
    <GuideDialog ref="guideDialog" />
  </Page>
</template>

<style scoped lang="less">

</style>
