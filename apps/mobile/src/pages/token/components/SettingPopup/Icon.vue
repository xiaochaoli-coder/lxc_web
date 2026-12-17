<script setup lang="ts">
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import { useTrackingStore } from '@/stores/tracking'
import SettingPopup from './index.vue'

interface Props {
  vsTokenId: number | string
  symbol?: string
  icon?: string
  onSetting?: (...args: Array<any>) => void
  isActive?: boolean
}

const props = defineProps<Props>()

const settingPopupRef = useTemplateRef<InstanceType<typeof SettingPopup>>('settingPopup')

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
    settingPopupRef.value?.open(data)
  } else {
    settingPopupRef.value?.open()
  }
}

const isActive = computed(() => props.isActive || trackingStore.isTracking(props.vsTokenId.toString()))

const appStore = useAppStore()
</script>

<template>
  <view class="w-48rpx h-48rpx">
    <image
      v-if="isActive"
      class="w-48rpx h-48rpx cursor-pointer"
      src="/static/images/common/setting-active.png"
      @click.stop="handleSetting"
    />
    <SvgIcon
      v-else
      class="cursor-pointer"
      icon="Long3"
      size="48"
      :color="appStore.semanticColor.icon['950']"
      @click.stop="handleSetting"
    />
    <SettingPopup ref="settingPopup" />
  </view>
</template>

<style scoped lang="less">

</style>
