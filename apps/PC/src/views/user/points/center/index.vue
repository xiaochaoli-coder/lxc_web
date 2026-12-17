<script setup lang="ts">
import { api_pointSignDo } from '@valulu/api/point'
import { MessagePlugin } from 'tdesign-vue-next'
import { usePointTaskStore } from '@/stores/pointTask'
import { $t } from '@/utils'
import Header from './components/Header.vue'
import SignCalendar from './components/SignCalendar.vue'
import TodoList from './components/TodoList.vue'

const headerRef = useTemplateRef<InstanceType<typeof Header>>('header')
const signCalendarRef = useTemplateRef<InstanceType<typeof SignCalendar>>('signCalendar')
const todoListRef = useTemplateRef<InstanceType<typeof TodoList>>('todoList')
const pointTaskStore = usePointTaskStore()

const signInFlight = ref(false)

async function reloadPointsSubviews() {
  await headerRef.value?.reload()
  await signCalendarRef.value?.reload()
  await todoListRef.value?.reload()
}

async function onSign() {
  if (signInFlight.value) return
  signInFlight.value = true
  try {
    await api_pointSignDo()
    MessagePlugin.success($t('points.signSuccess')).then()
    await reloadPointsSubviews()
  } catch {
    // 错误由 alova 统一处理
  } finally {
    signInFlight.value = false
  }
}

watch(
  () => pointTaskStore.afterPointSignSuccessTick,
  () => {
    void reloadPointsSubviews()
  }
)
</script>

<template>
  <div class="points">
    <Header ref="header" />
    <SignCalendar
      ref="signCalendar"
      :greedy-points="false"
      :sign-request-in-flight="signInFlight"
      @sign-click="onSign"
    />
    <TodoList
      ref="todoList"
      class="mt-16px"
    />
  </div>
</template>

<style scoped lang="less">
.points {
  width: 100%;
  min-width: 0;
}
</style>
