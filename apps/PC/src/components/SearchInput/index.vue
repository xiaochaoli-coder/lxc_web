<script setup lang="ts">
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app.ts'
import { $t } from '@/utils'

const appStore = useAppStore()
</script>

<template>
  <t-input
    :placeholder="$t('common.search')"
    class="search-input"
    v-bind="$attrs"
  >
    <template #label>
      <SvgIcon icon="MagnifyingGlass" :color="appStore.semanticColor.icon['500']" :fixed-color="false" size="24" />
    </template>
  </t-input>
</template>

<style scoped lang="less">

</style>
