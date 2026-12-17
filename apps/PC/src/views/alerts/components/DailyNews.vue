<script setup lang="tsx">
import type { FunctionalComponent } from 'vue'
import { api_daily } from '@valulu/api/track'
import { useRequest } from 'alova/client'
import { parseI18nString } from '@/utils'
import Card from '@/views/alerts/components/Card.vue'

interface Props {
  class?: string | object
}

const props = defineProps<Props>()

const { loading, data, send } = useRequest(api_daily, {
  initialData: () => []
})

interface ItemData {
  title: string
  content: string
  [key: string]: any
}

const Item: FunctionalComponent<{ data: ItemData }> = ({ data }) => {
  try {
    const showTitle: string = parseI18nString(data.title) || JSON.parse(data.title).en
    const showContent: Array<string> = JSON.parse(parseI18nString(data.content) || JSON.parse(data.content).en)
    return (
      <Card title={showTitle} icon="Hot">
        <div class="scroll">
          {showContent.map((item, index) => (
            <div class="item">
              <div class="min-w-24px text-body-2b color-text-300 ranking">
                {index + 1}
              </div>
              <div class="text-caption-1 color-text-500">
                {item}
              </div>
            </div>
          ))}
        </div>
      </Card>
    )
  } catch (err) {
    console.error(err)
    return <></>
  }
}
</script>

<template>
  <Item v-for="item in data" :key="item.id" :class="props.class" :data="item" />
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';

:deep(.scroll) {
  max-height: 194px;
  overflow-y: auto;
  .scrollbar();

  .item {
    display: flex;
    margin-top: 16px;
    height: fit-content;

    &:first-child {
      margin-top: 0;
    }

    &:nth-child(1) {
      .ranking {
        color: var(--v-state-error-500);
      }
    }

    &:nth-child(2) {
      .ranking {
        color: var(--v-state-warning-500);
      }
    }

    &:nth-child(3) {
      .ranking {
        color: var(--v-state-yellow-500);
      }
    }
  }
}
</style>
