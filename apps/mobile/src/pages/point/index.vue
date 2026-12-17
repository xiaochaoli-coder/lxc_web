<script setup lang="ts">
import { api_pointSignDo } from '@valulu/api/point'
import { useWotToast } from '@/hooks/useWotMessage'
import { usePointTaskStore } from '@/stores/pointTask'
import { useUserStore } from '@/stores/user'
import { $t } from '@/utils'
import PointFlowPopup from './components/PointFlowPopup.vue'
import PointHeader from './components/PointHeader.vue'
import PointRulesPopup from './components/PointRulesPopup.vue'
import SignWeekCard from './components/SignWeekCard.vue'
import TaskList from './components/TaskList.vue'

definePage({
  layout: false
})

const router = useRouter()
const toast = useWotToast()
const userStore = useUserStore()
const pointTaskStore = usePointTaskStore()

const headerRef = useTemplateRef<InstanceType<typeof PointHeader>>('header')
const signWeekRef = useTemplateRef<InstanceType<typeof SignWeekCard>>('signWeek')
const taskListRef = useTemplateRef<InstanceType<typeof TaskList>>('taskList')
const flowPopupRef = useTemplateRef<InstanceType<typeof PointFlowPopup>>('flowPopup')
const rulesPopupRef = useTemplateRef<InstanceType<typeof PointRulesPopup>>('rulesPopup')

const signInFlight = ref(false)

onShow(() => {
  void headerRef.value?.reload()
  rulesPopupRef.value?.maybeOpenFirstVisit()
})

async function reloadSubviews() {
  await headerRef.value?.reload()
  await signWeekRef.value?.reload()
  await taskListRef.value?.reload()
}

async function onSign() {
  if (signInFlight.value) return
  signInFlight.value = true
  try {
    await api_pointSignDo()
    toast.success($t('points.signSuccess'))
    await reloadSubviews()
  } catch (err) {
    console.error(err)
  } finally {
    signInFlight.value = false
  }
}

watch(
  () => pointTaskStore.afterPointSignSuccessTick,
  () => {
    void reloadSubviews()
  }
)

watch(
  () => pointTaskStore.taskListReloadTick,
  () => {
    void headerRef.value?.reload()
  }
)

function openShop() {
  router.push('/pages/point/shop/index')
}
</script>

<template>
  <uni-layout name="default" :refresh="true">
    <template #title>
      {{ $t('home.quickEntry.taskCenter') }}
    </template>

    <view class="point-page">
      <PointHeader
        ref="header"
        @open-flow="flowPopupRef?.open()"
        @open-rules="rulesPopupRef?.open()"
        @open-shop="openShop"
      />
      <SignWeekCard
        ref="signWeek"
        :sign-in-flight="signInFlight"
        @sign="onSign"
      />
      <TaskList ref="taskList" />
    </view>

    <PointFlowPopup ref="flowPopup" />
    <PointRulesPopup ref="rulesPopup" />
  </uni-layout>
</template>

<style scoped lang="less">
.point-page {
  min-height: 100%;
  padding-bottom: 32rpx;
  background: linear-gradient(180deg, var(--v-bg-brand-1-light) 10%, var(--v-bg-50) 50%);
}
</style>
