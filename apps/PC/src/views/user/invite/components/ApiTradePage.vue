<script setup lang="ts">
import ApiTradeRecord from './ApiTradeRecord.vue'
import InfoAndRule from './InfoAndRule.vue'
import RebateInviteStats from './RebateInviteStats.vue'
</script>

<template>
  <div class="flex flex-col gap-32px">
    <InfoAndRule type="apiTrade" />
    <RebateInviteStats type="apiTrade" />
    <ApiTradeRecord />
  </div>
</template>
