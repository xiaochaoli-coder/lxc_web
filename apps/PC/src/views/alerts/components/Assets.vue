<script setup lang="tsx">
import type BigNumber from '@valulu/bignumber'
import type { Icon } from '@valulu/svg-library'
import type { FunctionalComponent } from 'vue'
import { api_getExchangeAllFlow } from '@valulu/api/analysis'
import { useRequest } from 'alova/client'
import { Progress } from 'tdesign-vue-next'
import CoinImage from '@/components/CoinImage'
import { $b, $t } from '@/utils'
import Card from '@/views/alerts/components/Card.vue'

interface Props {
  class?: string | object
}

const props = defineProps<Props>()

const INFLOW_KEY = 'flowIn'
const OUTFLOW_KEY = 'flowOut'

const inflowData = ref<Array<any>>([])
const outflowData = ref<Array<any>>([])
const { loading, send } = useRequest(api_getExchangeAllFlow, {
  initialData: () => []
}).onSuccess(res => {
  const data = res.data || []
  inflowData.value = [...data].sort((a, b) => b[INFLOW_KEY] - a[INFLOW_KEY]).slice(0, 10)
  outflowData.value = [...data].sort((a, b) => b[OUTFLOW_KEY] - a[OUTFLOW_KEY]).slice(0, 10)
})

const Item: FunctionalComponent<{
  title: string
  data: Array<any>
  valueKey: typeof INFLOW_KEY | typeof OUTFLOW_KEY
  icon: Icon
}> = ItemProps => {
  const { title, data, icon } = ItemProps
  const valueKey = ItemProps.valueKey || (ItemProps as any)['value-key']

  const total = data.reduce((a: BigNumber, b) => $b(a).plus(b[valueKey]), $b(0))

  return (
    <Card title={title} icon={icon}>
      <div class="container">
        {data.map((item, index) => {
          const value = item[valueKey]
          return (
            <div class="item">
              <div class="min-w-24px text-body-2b color-text-300 ranking">
                {index + 1}
              </div>
              <CoinImage src={item.icon} size="20" />
              <div class="w-52px text-caption-1 color-text-950 name">
                { item.exchangeName }
              </div>
              <Progress
                style="flex: 1;"
                percentage={$b(value).times(100).div(total).toNumber()}
                label={false}
                theme="plump"
              />
              <div class="w-60px text-caption-1 color-text-500">
                { $b(value).toFormatKMB() }
              </div>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
</script>

<template>
  <Item
    :class="props.class"
    :title="`${$t('alerts.assetInflow')}(TOP10)`"
    :data="inflowData"
    :value-key="INFLOW_KEY"
    icon="ExchangeAssetInflow"
  />
  <Item
    :class="props.class"
    :title="`${$t('alerts.assetOutflow')}(TOP10)`"
    :data="outflowData"
    :value-key="OUTFLOW_KEY"
    icon="OutflowOfExchangeAssets"
  />
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';

:deep(.container) {
  .item {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 16px;
    height: fit-content;

    --td-comp-size-xxs: 8px;

    &:first-child {
      margin-top: 0;
    }

    .name {
      .text-overflow-ellipsis();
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
