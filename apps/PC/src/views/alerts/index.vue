<script setup lang="ts">
import { guideAlerts } from '@valulu/guide'
import Header from '@/components/Header'
import Page from '@/components/Page'
import Tabs from '@/components/Tabs'
import { FadeTransition } from '@/components/Transition'
import { useChildrenPage } from '@/hooks/useChildrenPage.ts'
import { $t } from '@/utils'

const { currentPage, options } = useChildrenPage([
  { title: 'AITracking', name: 'Alerts-AITracking', value: 1 },
  { title: 'OnChain', name: 'Alerts-OnChain', value: 2 },
  { title: 'MyTracking', name: 'Alerts-Mine', value: 3 }
])
</script>

<template>
  <Page min-width="1024">
    <Header :title="$t('route.Alerts')" :guide="guideAlerts" />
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
