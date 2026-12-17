<script lang="ts" setup>
import type { Icon } from '@/components/SvgIcon'
import SvgIcon from '@/components/SvgIcon'

interface Props {
  qrcodeSrc: string
  qrcodeText: string
  buttonText: string
  buttonIcon: Icon
}

const props = defineProps<Props>()

const emit = defineEmits<{
  buttonClick: []
}>()

function handleClick() {
  emit('buttonClick')
}
</script>

<template>
  <div class="download">
    <t-qrcode :size="200" :value="props.qrcodeSrc" />
    <div class="mt-8px color-text-950">
      {{ props.qrcodeText }}
    </div>
    <t-button size="large" style="margin-top: 32px; min-width: 200px;" variant="base" @click="handleClick">
      <SvgIcon :icon="props.buttonIcon" class="mr-8px" size="28" />
      <span class="color-text-000">{{ props.buttonText }}</span>
    </t-button>
  </div>
</template>

<style lang="less" scoped>
.download {
  display: flex;
  flex-direction: column;
  align-items: center;
}
</style>
