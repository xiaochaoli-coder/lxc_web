<script setup lang="tsx">
import { useAIScore } from '@/components/AIScore'
import Tag from '@/components/Tag'
import { useAppStore } from '@/stores/app'
import { useMessage } from './useMessage'

interface Props {
  data: any
  type: 'risk' | 'alert'
}

const props = withDefaults(defineProps<Props>(), {})

const appStore = useAppStore()

const { templateMap, typeKey } = useMessage(props.type)
const { getColor, getBackground } = useAIScore()

const tagList = computed(() => {
  return templateMap.get(props.data[typeKey])!.tags.map(v => {
    if (typeof v === 'string') {
      switch (v) {
        case 'tradeType':
          return {
            label: props.data.tradeType === 1 ? $t('common.spot') : $t('common.futures'),
            className: 'teal'
          }
        case 'source':
          return {
            label: props.data.source,
            className: 'primary'
          }
        case 'fundsMovementType':
          return {
            label: [1, 10].includes(props.data.fundsMovementType) ? $t('common.Inside24H') : $t('common.Outside24H'),
            className: [1, 10].includes(props.data.fundsMovementType) ? 'tertiary' : 'sky'
          }
        case 'potential':
          return {
            label: props.data.scoring > 55 ? $t('common.potential') : $t('common.monitoring'),
            className: props.data.scoring > 55 ? 'error' : 'success'
          }
        case 'score':
          return {
            label: `${$t('common.AIScore')}: ${props.data.scoring}`,
            style: {
              background: getBackground({ score: props.data.score }),
              color: getColor({ score: props.data.score })
            }
          }
        default:
          return {
            label: `error:${v}`,
            className: 'error'
          }
      }
    } else {
      return {
        label: v.label[appStore.locale],
        className: v.className
      }
    }
  })
})
</script>

<template>
  <view class="alert-tags">
    <Tag v-if="props.data.symbol" class="primary">
      {{ props.data.symbol }}
    </Tag>
    <Tag v-if="props.data.observe && props.data[typeKey] !== 117" class="mark">
      Alpha
    </Tag>
    <template v-if="templateMap.has(props.data[typeKey])">
      <Tag v-for="(item, index) in tagList" :key="index" :style="item.style" :class="item.className">
        {{ item.label }}
      </Tag>
    </template>
  </view>
</template>

<style scoped lang="less">
.alert-tags {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8rpx;

  @import '@valulu/alert-template/styles';
}
</style>
