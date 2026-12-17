<script setup lang="tsx">
import type { FunctionalComponent } from 'vue'
import type { Icon } from '@/components/SvgIcon'
import DarkButton from '@/components/DarkButton'
import LocalePicker from '@/components/LocalePicker'
import SvgIcon from '@/components/SvgIcon'
import { UniView } from '@/components/TsxHelper'
import { useAppStore } from '@/stores/app'
import { getNodeBoundingClientRect } from '@/utils/mobile'

interface Props {
  height: number | string
}

const props = defineProps<Props>()

const emit = defineEmits<{
  load: [UniApp.NodeInfo]
}>()

const { statusBarHeight } = uni.getSystemInfoSync()

const navbarHeight = computed(() => {
  if (typeof props.height === 'number' || /^\d*$/.test(props.height)) {
    return `${props.height}rpx`
  } else {
    return props.height
  }
})

const styles = computed(() => ({
  height: navbarHeight.value,
  marginTop: `${statusBarHeight}px`
}))

onMounted(() => {
  getNodeBoundingClientRect('.navbar').then(node => {
    emit('load', node!)
  })
})

const appStore = useAppStore()

const SvgButton: FunctionalComponent<{ icon: Icon }> = props => {
  return (
    <UniView class="w-48rpx h-48rpx flex flex-items-center flex-justify-center">
      <SvgIcon
        icon={props.icon}
        size="40"
        fixedColor={false}
        color={appStore.semanticColor.icon['950']}
      />
    </UniView>
  )
}
</script>

<template>
  <view class="navbar">
    <view
      class="navbar_container"
      :style="styles"
    >
      <SvgIcon icon="Valulu" width="44" />
      <view class="flex flex-items-center gap-16rpx">
        <SvgButton icon="MagnifyingGlass" />
        <DarkButton>
          <template #default="{ isDark }">
            <SvgButton v-if="isDark" icon="Brightness4" />
            <SvgButton v-else icon="AngledMoon" />
          </template>
        </DarkButton>
        <LocalePicker>
          <SvgButton icon="Web" />
        </LocalePicker>
        <SvgButton icon="BellNotification" />
        <SvgButton icon="StarSLine" />
        <wd-img
          custom-class="avatar"
          width="56rpx"
          height="56rpx"
          src="/src/assets/svgIcons/Valulu.svg"
        >
          <template #error>
            Va
          </template>
        </wd-img>
        <view class="button">
          <SvgIcon icon="LineArrowMoveLeftLarge1" :color="appStore.semanticColor.icon['950']" />
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="less">
.navbar {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  background: var(--v-bg-static-0);
  border-bottom: 2rpx solid var(--v-border-200);
  transition:
    background,
    border-bottom-color 0.3s;

  &_container {
    background: var(--v-bg-000);
    padding: 0 32rpx;
    display: flex;
    align-items: center;
    justify-content: space-between;
    transition: background 0.3s;

    .avatar {
      background: var(--v-border-200);
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background 0.3s;
    }

    .button {
      width: 56rpx;
      height: 56rpx;
      border: 2rpx solid var(--v-border-200);
      display: flex;
      align-items: center;
      justify-content: center;
      transition: border 0.3s;
    }
  }
}
</style>
