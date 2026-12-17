<script setup lang="ts">
import SvgIcon from '@/components/SvgIcon'
import { useSetting } from '@/hooks/useSetting.ts'
import { useVIPGuide } from '@/hooks/useVIPGuide.ts'
import { useAppStore } from '@/stores/app.ts'
import { useTrackingStore } from '@/stores/tracking.ts'

interface Props {
  vsTokenId: number | string
  symbol?: string
  icon?: string
  onSetting?: (...args: Array<any>) => void
  guide?: boolean
  isActive?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  guide: true
})

const { open } = useVIPGuide()

onMounted(open)

const { setting } = useSetting()

const trackingStore = useTrackingStore()

function handleSetting() {
  const data = {
    vsTokenId: props.vsTokenId.toString(),
    symbol: props.symbol,
    icon: props.icon
  }
  if (props.onSetting) {
    props.onSetting(data)
  } else if (trackingStore.data.filter((v: any) => v.dayTracking).length < 3 || trackingStore.isTracking(props.vsTokenId.toString())) {
    setting(data)
  } else {
    setting()
  }
}

const isActive = computed(() => props.isActive || trackingStore.isTracking(props.vsTokenId.toString()))

const appStore = useAppStore()
</script>

<template>
  <t-button
    style="padding: 0;"
    class="render-setting"
    :class="{
      guide: props.guide,
    }"
    shape="circle"
    variant="text"
    size="small"
    @click.stop="handleSetting"
  >
    <img v-if="isActive" class="w-20px" src="@/assets/images/common/setting-active.png" alt="">
    <SvgIcon
      v-else
      icon="Long3"
      size="20"
      :color="appStore.semanticColor.icon['950']"
    />
  </t-button>
</template>

<style scoped lang="less">

</style>
