<script setup lang="ts">
import type { Guide } from '@valulu/guide/types.ts'
import { useToggle } from '@vueuse/core'
import Bowser from 'bowser'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app.ts'
import { $t } from '@/utils'

interface Props {
  guide: Guide
  showIcon?: boolean
  title?: string
  titleClass?: string
}

const props = withDefaults(defineProps<Props>(), {
  showIcon: true
})

const appStore = useAppStore()

const visible = ref(true)

const toggleVisible = useToggle(visible)

const parser = Bowser.getParser(navigator.userAgent)

const animationAble = ['Chrome', 'Microsoft Edge'].includes(parser.getBrowserName())

const nodes = computed(() => props.guide[appStore.locale])
</script>

<template>
  <div class="guide">
    <div class="header" @click="toggleVisible()">
      <div class="flex flex-items-center gap-6px">
        <SvgIcon v-if="props.showIcon" icon="InformationCircle" size="28" :color="appStore.semanticColor.icon['950']" />
        <div :class="props.titleClass || 'color-text-950 text-body-3b'">
          {{ props.title || $t('common.guide') }}
        </div>
        <slot name="extra" />
      </div>
      <SvgIcon
        v-if="animationAble"
        class="icon"
        :class="visible && 'visible'"
        icon="TaillessLineArrowDown1"
        size="16"
        :color="appStore.semanticColor.icon['950']"
      />
    </div>
    <div v-if="animationAble" class="content" :class="visible && 'visible'">
      <div class="pt-8px">
        <div v-html="nodes" />
      </div>
    </div>
    <div v-else style="height: initial;" class="pt-8px content" v-html="nodes" />
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.guide {
  padding: 16px;
  border: 1px solid var(--v-border-200);
  background: var(--v-bg-000);

  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    cursor: pointer;

    .icon {
      transition: transform 0.3s;

      &.visible {
        transform: rotate(180deg);
      }
    }
  }

  .content {
    height: 0;
    transition: height 0.3s;
    overflow: hidden;
    //interpolate-size: allow-keywords;
    color: var(--v-text-500);
    .text-body-3();

    &.visible {
      height: calc-size(auto, size);
      //height: auto;
    }

    :deep(strong) {
      font-weight: 600;
    }
  }
}
</style>
