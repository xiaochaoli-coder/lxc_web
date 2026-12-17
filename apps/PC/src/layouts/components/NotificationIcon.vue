<script setup lang="ts">
import type { Styles } from 'tdesign-vue-next'
import { api_aiMessagePage } from '@valulu/api/account'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app.ts'
import Notification from './Notification'

interface Props {
  overlayStyle: Styles
}

const props = defineProps<Props>()

const appStore = useAppStore()

const visible = ref(false)

function onClose() {
  visible.value = false
}

const TIME_KEY = 'createTime'

let timer: NodeJS.Timeout
let latestTime: number = 0
const dirty = ref(false)
const newData = ref<Array<any>>([])

watch(visible, () => {
  dirty.value = false
  newData.value = []
})

async function getNewData(beginTime: number, page = 1): Promise<Array<any>> {
  try {
    const pageSize = 10
    const res = await api_aiMessagePage({
      page,
      pageSize,
      beginTime
    })
    return res.list
    // todo 暂时不用精确的计算长度，dot 显示
    // if (res.list.length === pageSize) {
    //   return [...res.list, ...(await getNewData(beginTime, page + 1))]
    // } else {
    //   return res.list
    // }
  } catch (err) {
    console.error(err)
    return []
  }
}

async function start() {
  try {
    const res = await api_aiMessagePage({
      page: 1,
      pageSize: 1
    })
    if (!res.list.length) return
    latestTime = res.list[0][TIME_KEY]
    timer = setInterval(async () => {
      newData.value = await getNewData(latestTime + 1)
      if (!newData.value.length) return
      latestTime = newData.value[0][TIME_KEY]
      dirty.value = true
      // 没有声音
    }, 60 * 1000)
  } catch (err) {
    console.error(err)
  }
}

start()

onUnmounted(() => {
  clearInterval(timer)
})
</script>

<template>
  <t-popup
    v-model="visible"
    :overlay-inner-style="props.overlayStyle"
    trigger="click"
    placement="bottom"
    show-arrow
    destroy-on-close
  >
    <template #triggerElement>
      <t-badge class="" dot :count="dirty ? newData.length : 0">
        <t-button shape="circle" variant="text">
          <SvgIcon size="24" icon="BellNotification" :color="appStore.semanticColor.icon['950']" :fixed-color="false" />
        </t-button>
      </t-badge>
    </template>
    <template #content>
      <Notification @close="onClose" />
    </template>
  </t-popup>
</template>

<style scoped lang="less">

</style>
