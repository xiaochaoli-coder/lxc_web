<script lang="ts" setup>
import type { CapitalFlow } from '@valulu/enums'
import { api_getTradeCoinTop } from '@valulu/api/chance'
import { useRequest } from 'alova/client'
import Tag from '@/components/Tag'
import UpdateTime from '@/components/UpdateTime'
import { $t } from '@/utils'

const props = defineProps<{
  type: CapitalFlow
}>()

const updateTimeRef = useTemplateRef<InstanceType<typeof UpdateTime>>('updateTime')

const { loading, data, send } = useRequest(() => api_getTradeCoinTop({
  type: props.type
}), {
  initialData: () => ({
    coinCache24HList: [],
    coinCache90DList: [],
    updateTime: 0
  }),
  middleware: async (context, next) => {
    next()
    updateTimeRef.value?.refresh()
  }
})

async function refreshFn() {
  try {
    return (await api_getTradeCoinTop({
      type: props.type
    })).updateTime
  } catch (err) {
    console.log(err)
    throw err
  }
}

function reload() {
  send()
}

const router = useRouter()

function handleToTokenDetail(data: any) {
  console.log(data.keyword)
  router.push({
    name: 'Token',
    query: {
      keyword: data.keyword
    }
  })
}
</script>

<template>
  <div class="advantages">
    <div class="flex flex-justify-between gap-32px">
      <div class="flex-1 flex flex-wrap gap-8px">
        <div style="line-height: 24px" class="text-caption-1 color-text-600">
          {{ $t('fundFlow.topCapitalInflowTokens24H') }}
        </div>
        <Tag
          v-for="item in data.coinCache24HList"
          :key="item.keyword"
          class="cursor-pointer"
          @click="handleToTokenDetail(item)"
        >
          {{ item.symbol }}
        </Tag>
      </div>
      <UpdateTime
        ref="updateTime"
        style="height: 24px;"
        :refresh-fn="refreshFn"
        :track-api="api_getTradeCoinTop"
        auto
        persist="advantages"
        @reload="reload"
      />
    </div>
    <div class="mt-16px flex flex-wrap gap-8px">
      <div style="line-height: 24px" class="text-caption-1 color-text-600">
        {{ $t('fundFlow.topCapitalInflowTokensOutside24H') }}
      </div>
      <Tag
        v-for="item in data.coinCache90DList"
        :key="item.keyword"
        class="cursor-pointer"
        @click="handleToTokenDetail(item)"
      >
        {{ item.symbol }}
      </Tag>
    </div>
    <div class="mt-16px text-caption-1 color-text-600">
      {{ $t('fundFlow.top10') }}
    </div>
  </div>
</template>

<style lang="less" scoped>
.advantages {
  border: 1px solid var(--v-border-200);
  background: var(--v-bg-000);
  padding: 16px;

  .tag {
    color: var(--v-text-brand-1);
    background-color: var(--v-bg-brand-1-light);
  }
}
</style>
