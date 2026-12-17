<script setup lang="tsx">
import type { FunctionalComponent } from 'vue'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app.ts'

const props = withDefaults(defineProps<Props>(), {
  alpha: false,
  src: ''
})

interface Props {
  src?: string | symbol
  size: number | string
  alpha?: boolean
}

const size = computed(() => {
  if (typeof props.size === 'number' || /^\d*$/.test(props.size)) {
    return `${props.size}px`
  } else {
    return props.size
  }
})

const appStore = useAppStore()

const DefaultIcon: FunctionalComponent = () => (
  <SvgIcon
    icon="CoinIcon"
    color={{
      '#EDEEEF': appStore.semanticColor.icon['200'],
      '#C0C4CC': appStore.semanticColor.icon['800']
    }}
    size={size.value}
  />
)

function getMockCoin() {
  return {
    width: size.value,
    height: size.value,
    background: appStore.semanticColor.icon['300']
  }
}
</script>

<template>
  <div
    v-if="typeof props.src === 'symbol'"
    :style="getMockCoin()"
    class="mock"
  >
    V
  </div>
  <t-image
    v-else-if="typeof props.src === 'string' && props.src"
    :style="{ width: size, height: size }"
    :src="props.src"
    shape="circle"
  >
    <template #error>
      <DefaultIcon />
    </template>
    <template #loading>
      <DefaultIcon />
    </template>
  </t-image>
  <DefaultIcon v-else />
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.mock {
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  color: var(--v-text-static-0);
  .text-body-3b();
}
</style>
