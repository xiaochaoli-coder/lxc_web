<script setup lang="ts">
import { guideTopLists } from '@valulu/guide'
import Header from '@/components/Header'
import Page from '@/components/Page'
import Tabs from '@/components/Tabs'
import { FadeTransition } from '@/components/Transition'
import { useChildrenPage } from '@/hooks/useChildrenPage.ts'
import { $t } from '@/utils'

const { currentPage, options } = useChildrenPage([
  { name: 'TopGainers', value: 1 },
  { name: 'TopLosers', value: 2 }
])
</script>

<template>
  <Page max-width="100%">
    <Header :title="$t('route.TopLists')" :guide="guideTopLists" />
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
