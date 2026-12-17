<script setup lang="tsx">
import WdPopup from '@wot-ui/ui/components/wd-popup/wd-popup.vue'
import { UniText, UniView } from '@/components/TsxHelper'
import { useAppStore } from '@/stores/app'

const props = withDefaults(
  defineProps<{
    title?: string
    header?: boolean
    rootPortal?: boolean
    zIndex?: number
  }>(),
  {
    header: true,
    rootPortal: true,
    zIndex: 201
  }
)

const appStore = useAppStore()
const visible = defineModel<boolean>({
  default: false
})

const activatorProps = {
  onClick() {
    visible.value = true
  }
}

const attrs = useAttrs()
const slots = useSlots()

function Popups() {
  return (
    <WdPopup v-model={visible.value} rootPortal={false} position="bottom" zIndex={props.zIndex} {...attrs}>
      <UniView class="popup-panel">
        {props.header && (
          <UniView class="p-t-32rpx p-b-24rpx p-x-32rpx flex justify-between title popup-panel__header">
            {slots.title ? slots.title() : <UniText class="text-body-3b">{props.title}</UniText>}
            {slots.closeBtn ? slots.closeBtn() : (<v-svg-icon icon="Delete1" color={appStore.semanticColor.icon['950']} size="48" onClick={() => (visible.value = false)} />)}
          </UniView>
        )}
        <UniView class="popup-panel__body">
          {slots.default?.()}
        </UniView>
      </UniView>
    </WdPopup>
  )
}
</script>

<template>
  <view>
    <slot name="activator" :props="activatorProps" />
    <v-root-portal v-if="rootPortal">
      <Popups />
    </v-root-portal>
    <Popups v-else />
  </view>
</template>

<style scoped lang="scss">
.popup-panel {
  display: flex;
  flex-direction: column;
  max-height: inherit;
  overflow: hidden;

  &__header {
    flex-shrink: 0;
  }

  &__body {
    flex: 1;
    min-height: 0;
    overflow: hidden;
  }
}
</style>
