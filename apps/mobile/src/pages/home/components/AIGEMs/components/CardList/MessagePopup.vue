<script setup lang="ts">
import AlertExpand from '../Expand/AlertExpand.vue'
import RiskExpand from '../Expand/RiskExpand.vue'

const visible = ref(false)
const messageType = ref<'alert' | 'risk'>('alert')
const messageData = ref<any>(null)
function open(type: 'alert' | 'risk', data: any) {
  console.log('open', type, data)
  messageType.value = type
  messageData.value = data
  visible.value = true
}
function close() {
  visible.value = false
}
defineExpose({
  open,
  close
})
</script>

<template>
  <v-popup v-model="visible" :title="$t('signal.AITracking')">
    <view class="max-h-80vh h-1400rpx">
      <template v-if="messageType === 'alert'">
        <AlertExpand :data="messageData" />
      </template>
      <template v-else>
        <RiskExpand :data="messageData" />
      </template>
    </view>
  </v-popup>
</template>

<style scoped lang="less">
</style>
