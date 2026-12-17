<script setup lang="ts">
import { CapitalFlow } from '@valulu/enums'
import WhaleFlowTable from './components/WhaleFlowTable.vue'
</script>

<template>
  <WhaleFlowTable :type="CapitalFlow.SPOT_AGGREGATION" />
</template>

<style scoped lang="less">

</style>
