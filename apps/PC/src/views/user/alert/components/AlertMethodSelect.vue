<script setup lang="ts">
import { $t } from '@/utils'

const popUps = defineModel<boolean>('popUps', { required: true })
const email = defineModel<boolean>('email', { required: true })
</script>

<template>
  <div class="flex items-center gap-16px">
    <div class="flex items-center gap-8px">
      <t-switch v-model="popUps" />
      <span class="text-body-3 color-text-950 cursor-pointer" @click="popUps = !popUps">{{ $t('message.popUpNotification') }}</span>
    </div>
    <!-- <div class="flex items-center gap-8px">
      <t-switch v-model="email" />
      <span class="text-body-3 color-text-950 cursor-pointer" @click="email = !email">{{ $t('message.emailNotification') }}</span>
    </div> -->
  </div>
</template>

<style lang="less" scoped></style>
