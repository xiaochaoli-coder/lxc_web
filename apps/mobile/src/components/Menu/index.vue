<script setup lang="tsx">
import type { FunctionalComponent } from 'vue'
import type { MenuItem } from './index'
import { UniView } from '@/components/TsxHelper'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'

const props = defineProps<{
  data: MenuItem[]
}>()

const appStore = useAppStore()
const userStore = useUserStore()

const Item: FunctionalComponent<{ item: MenuItem }> = ({ item }) => {
  return (
    <UniView class="flex justify-between items-center">
      <UniView class="flex items-center gap-20rpx">
        <v-svg-icon icon={item.icon} size="40rpx" color={appStore.semanticColor.icon['950']} />
        <UniView class="text-caption-1b color-text-950">{item.title}</UniView>
      </UniView>
      {item.switch
        ? (
            <item.switch />
          )
        : (
            <UniView class="flex items-center gap-16rpx">
              {item.rightText && (typeof item.rightText === 'string' ? <UniView class="text-caption-1b">{item.rightText}</UniView> : item.rightText)}
              <v-svg-icon icon="TaillessLineArrowRight1" size="32rpx" color={appStore.semanticColor.icon['950']} />
            </UniView>
          )}
    </UniView>
  )
}

const router = useRouter()

function handleClick(item: MenuItem) {
  if (item.onClick) {
    item.onClick()
  } else if (item.link) {
    router.push(item.link)
  }
}
</script>

<template>
  <view class="menu">
    <template v-for="item in data" :key="item.icon">
      <template v-if="item?.isShow ? item.isShow() : !item.hasLogin || userStore.isLogin">
        <component :is="item.popup" v-if="item.popup">
          <template #activator="{ props: activatorProps }">
            <Item :item="item" v-bind="activatorProps" />
          </template>
        </component>
        <Item v-else :item="item" @click="handleClick(item)" />
      </template>
    </template>
  </view>
</template>

<style scoped lang="scss">
.menu {
  padding: 32rpx;
  display: flex;
  flex-direction: column;
  gap: 64rpx;
  transition: border 0.3s;
}
</style>
