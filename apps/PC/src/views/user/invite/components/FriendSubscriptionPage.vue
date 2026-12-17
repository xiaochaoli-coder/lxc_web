<script setup lang="ts">
import FriendRecord from './FriendRecord.vue'
import InfoAndRule from './InfoAndRule.vue'
import RebateInviteStats from './RebateInviteStats.vue'
import UpgradeBanner from './UpgradeBanner.vue'
</script>

<template>
  <div class="flex flex-col gap-32px">
    <InfoAndRule type="subscription" />
    <UpgradeBanner />
    <RebateInviteStats type="subscription" />
    <FriendRecord type="subscription" />
  </div>
</template>
