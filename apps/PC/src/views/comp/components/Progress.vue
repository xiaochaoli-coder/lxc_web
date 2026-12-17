<script setup lang="ts">
</script>

<template>
  <div class="flex flex-col gap-16px max-wdith-600px">
    <div>
      <div class="text-body-1b">
        尺寸
      </div>
      <t-space direction="vertical" class="p-y-16px" style="width: 300px;">
        <t-progress :percentage="0" :label="false" :stroke-width="8" />
        <t-progress :percentage="20" :label="false" :stroke-width="8" />
        <t-progress :percentage="40" :label="false" :stroke-width="8" />
        <t-progress :percentage="60" :label="false" :stroke-width="8" />
        <t-progress :percentage="80" :label="false" :stroke-width="8" />
        <t-progress :percentage="100" :label="false" :stroke-width="8" />
      </t-space>
      <t-space direction="vertical" class="p-y-16px" style="width: 300px; display: flex;">
        <t-progress :percentage="0" :label="false" :stroke-width="6" />
        <t-progress :percentage="20" :label="false" :stroke-width="6" />
        <t-progress :percentage="40" :label="false" :stroke-width="6" />
        <t-progress :percentage="60" :label="false" :stroke-width="6" />
        <t-progress :percentage="80" :label="false" :stroke-width="6" />
        <t-progress :percentage="100" :label="false" :stroke-width="6" />
      </t-space>
      <t-space direction="vertical" class="p-y-16px" style="width: 300px;">
        <t-progress :percentage="0" :label="false" :stroke-width="4" />
        <t-progress :percentage="20" :label="false" :stroke-width="4" />
        <t-progress :percentage="40" :label="false" :stroke-width="4" />
        <t-progress :percentage="60" :label="false" :stroke-width="4" />
        <t-progress :percentage="80" :label="false" :stroke-width="4" />
        <t-progress :percentage="100" :label="false" :stroke-width="4" />
      </t-space>
    </div>
  </div>
</template>

<style scoped>

</style>
