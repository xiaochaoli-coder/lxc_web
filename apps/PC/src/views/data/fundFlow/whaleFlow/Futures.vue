<script setup lang="ts">
import { CapitalFlow } from '@valulu/enums'
import WhaleFlowTable from './components/WhaleFlowTable.vue'
</script>

<template>
  <WhaleFlowTable :type="CapitalFlow.FUTURES_AGGREGATION" />
</template>

<style scoped lang="less">

</style>
