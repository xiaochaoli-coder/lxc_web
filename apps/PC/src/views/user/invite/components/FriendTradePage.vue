<script setup lang="ts">
import FriendRecord from './FriendRecord.vue'
import InfoAndRule from './InfoAndRule.vue'
import RebateInviteStats from './RebateInviteStats.vue'
</script>

<template>
  <div class="flex flex-col gap-32px">
    <InfoAndRule type="friendTrade" />
    <RebateInviteStats type="friendTrade" />
    <FriendRecord type="friendTrade" />
  </div>
</template>
