<script setup lang="ts">
import { AIGEMsType } from '@valulu/enums'
import Header from '@/components/Header'
import Page from '@/components/Page'
import Tabs from '@/components/Tabs'
import { FadeTransition } from '@/components/Transition'
import { useChildrenPage } from '@/hooks/useChildrenPage'
import { $t } from '@/utils'

const { currentPage, options } = useChildrenPage<AIGEMsType>([
  { name: 'AITrackingHistory-LongInflowAlert', title: 'LongInflowAlert', value: AIGEMsType.LONG_INFLOW_ALERT },
  { name: 'AITrackingHistory-Long', title: 'Long', value: AIGEMsType.LONG },
  { name: 'AITrackingHistory-Short', title: 'Short', value: AIGEMsType.SHORT }
])

const to = computed(() => {
  return {
    name: (function () {
      switch (currentPage.value) {
        case AIGEMsType.LONG_INFLOW_ALERT:
          return 'LongInflowAlert'
        case AIGEMsType.LONG:
          return 'Long'
        case AIGEMsType.SHORT:
          return 'Short'
        default:
          return 'LongInflowAlert'
      }
    })()
  }
})

const backs = computed(() => [
  {
    title: $t('route.AILongShort'),
    to: {
      name: (function () {
        switch (currentPage.value) {
          case AIGEMsType.LONG_INFLOW_ALERT:
            return 'LongInflowAlert'
          case AIGEMsType.LONG:
            return 'Long'
          case AIGEMsType.SHORT:
            return 'Short'
          default:
            return 'LongInflowAlert'
        }
      })()
    }
  },
  {
    title: $t('route.AITrackingHistory')
  }
])
</script>

<template>
  <Page max-width="100%">
    <Header :title="$t('route.AITrackingHistory')" :backs />
    <Tabs v-model="currentPage" class="mt-16px" :options />
    <router-view v-slot="{ Component }">
      <FadeTransition>
        <component :is="Component" />
      </FadeTransition>
    </router-view>
  </Page>
</template>

<style scoped lang="less">

</style>
