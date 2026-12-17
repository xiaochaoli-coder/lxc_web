<script setup lang="ts">
import { useAppStore } from '@/stores/app'

interface Props {
  content?: string
  color?: string
  fixedColor?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  content: '',
  color: '',
  fixedColor: false
})

const toast = useToast()

const appStore = useAppStore()

const iconColor = computed(() => {
  if (props.color) {
    return props.color
  } else {
    return appStore.semanticColor.icon['300']
  }
})

function handleCopy() {
  uni.setClipboardData({
    data: props.content || '',
    showToast: false,
    success: () => {
      toast.show({
        msg: $t('common.copyToClipboard'),
        position: 'bottom'
      })
    }
  })
}
</script>

<template>
  <v-svg-icon icon="Copy2" :fixed-color="fixedColor" :color="iconColor" v-bind="$attrs" @click.stop="handleCopy" />
</template>

<style scoped lang="scss"></style>
