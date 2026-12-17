<script setup lang="ts">
import { CapitalFlow } from '@valulu/enums'
import { guideWhaleFlow } from '@valulu/guide'
import Header from '@/components/Header'
import Page from '@/components/Page'
import SvgIcon from '@/components/SvgIcon'
import Tabs from '@/components/Tabs'
import { FadeTransition } from '@/components/Transition'
import { useChildrenPage } from '@/hooks/useChildrenPage'
import { useAppStore } from '@/stores/app.ts'
import { $t } from '@/utils'
import { useWhaleFlow } from '@/views/data/fundFlow/whaleFlow/useWhaleFlow.ts'

const { currentPage, options } = useChildrenPage<CapitalFlow>([
  { name: 'Spot', value: CapitalFlow.SPOT_AGGREGATION },
  { name: 'Futures', value: CapitalFlow.FUTURES_AGGREGATION }
])

const { openLayoutDialog } = useWhaleFlow()

const appStore = useAppStore()
</script>

<template>
  <Page max-width="100%">
    <Header :title="$t('route.WhaleFlow')" :guide="guideWhaleFlow" />
    <div class="flex flex-items-center flex-justify-between">
      <Tabs v-model="currentPage" class="mt-16px" :options />
      <SvgIcon
        class="cursor-pointer"
        icon="TimeSet3"
        size="28"
        :color="appStore.semanticColor.icon['950']"
        @click="openLayoutDialog(currentPage)"
      />
    </div>
    <router-view v-slot="{ Component }">
      <FadeTransition>
        <component :is="Component" />
      </FadeTransition>
    </router-view>
  </Page>
</template>

<style scoped lang="less">

</style>
