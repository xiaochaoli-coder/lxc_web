<script setup lang="ts">
import type { Styles } from 'tdesign-vue-next'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app.ts'
import Search from './Search.vue'

interface Props {
  overlayStyle?: Styles
  placement?: 'bottom' | 'bottom-left' | 'bottom-right' | 'top' | 'top-left' | 'top-right'
  showArrow?: boolean
  showHistory?: boolean
  showDefault?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  overlayStyle: () => ({
    padding: 0,
    wordBreak: 'break-word'
  }),
  placement: 'bottom',
  showArrow: true,
  showHistory: true,
  showDefault: false
})

const appStore = useAppStore()

const visible = ref(false)

function onClose() {
  visible.value = false
}
</script>

<template>
  <t-popup
    v-model="visible"
    :overlay-inner-style="props.overlayStyle"
    trigger="click"
    :placement="props.placement"
    :show-arrow="props.showArrow"
    destroy-on-close
  >
    <template #triggerElement>
      <slot>
        <t-button shape="circle" variant="text">
          <SvgIcon size="24" icon="MagnifyingGlass" :color="appStore.semanticColor.icon['950']" :fixed-color="false" />
        </t-button>
      </slot>
    </template>
    <template #content>
      <Search :show-history="showHistory" :show-default="showDefault" @close="onClose" />
    </template>
  </t-popup>
</template>

<style scoped lang="less">

</style>
