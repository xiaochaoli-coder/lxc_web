<script setup lang="ts">
import { useAppStore } from '@/stores/app'
import { copyText } from '@/utils'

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

const appStore = useAppStore()

const iconColor = computed(() => {
  if (props.color) {
    return props.color
  } else {
    return appStore.semanticColor.icon['300']
  }
})

function handleCopy() {
  copyText(props.content)
}
</script>

<template>
  <v-svg-icon icon="Copy2" :fixed-color="fixedColor" :color="iconColor" v-bind="$attrs" class="cursor-pointer" @click.stop="handleCopy" />
</template>

<style scoped lang="scss"></style>
