<script setup lang="tsx">
import type { Column } from '@/components/Table'
import type { Props as TagsDialogProps } from '@/components/TagsDialog'
import { api_getHolderPage } from '@valulu/api/track'
import { usePagination } from 'alova/client'
import Table from '@/components/Table'
import { useAppStore } from '@/stores/app'
import { addressEllipsis, textEllipsis } from '@/utils'
import { renderNumber, renderPrice } from '@/utils/tableColumnRender'
import { reloadEventBus } from '../../../eventBus'
import * as InjectionKeys from '../../../injectionKeys'
import ChainSelecter from './ChainSelecter.vue'
import Holder from './Holder/index.vue'
import TagsPopup from './TagsPopup.vue'

const appStore = useAppStore()

const coinInfo = inject(InjectionKeys.coinInfo)

const queryParams = reactive({
  address: '',
  coinKey: '',
  keyword: undefined as number | undefined
})

const columns = computed<Column[]>(() => [
  {
    type: 'index',
    title: '#',
    render: (data, column, value, index) => index + 1,
    fixed: 'left'
  },
  {
    title: $t('common.chain'),
    slot: 'chain',
    render: (data, column, value, index) => {
      return (
        <div class="flex items-center gap-4px">
          <v-chain-icon chain-name={queryParams.coinKey.split('_')[0]} size="20" />
          <span>{queryParams.coinKey.split('_')[0]}</span>
        </div>
      )
    }
  },
  {
    title: $t('common.address'),
    dataIndex: 'address',
    render: (data, column, value, index) => {
      return (
        <div class="flex items-center gap-4px">
          {data.label.isContract && (
            <t-tooltip content={$t('common.contract')}>
              <v-svg-icon icon="SmartContract" size="18" color={appStore.semanticColor.icon['950']} />
            </t-tooltip>
          )}
          <t-popup>
            {{
              content: () => (
                <div class="p-y-4px p-x-8px text-caption-2 color-text-500 flex flex-col gap-8px">
                  {data.label.labelName && <div>{textEllipsis(data.label.labelName, 50)}</div>}
                  <div>{value}</div>
                </div>
              ),
              default: () => <span>{textEllipsis(data.label.labelName, 30) || addressEllipsis(value)}</span>
            }}
          </t-popup>
          <v-copy content={value} />
          <TagsPopup data={data} onEdit={handleEdit} />
        </div>
      )
    }
  },
  {
    title: $t('common.holdings'),
    dataIndex: 'balance',
    align: 'right',
    render: renderNumber
  },
  {
    title: $t('common.holdingRatio'),
    dataIndex: '',
    align: 'right',
    render: (data, column, value, index) => {
      const totalSupply = Number(coinInfo?.value?.totalSupply)
      if (!totalSupply) return '--'
      const result = (data.balance * 100) / totalSupply
      return (
        <span>
          {result.toFixed(2)}
          %
        </span>
      )
    }
  },
  {
    title: $t('common.holdingValue'),
    dataIndex: '',
    align: 'right',
    render: (data, column, value, index) => {
      const number = data.balance * data.price
      return renderNumber(data, column, number, index)
    }
  },
  {
    title: $t('common.profit'),
    dataIndex: 'profit',
    align: 'right',
    render: renderNumber
  },
  {
    title: `${$t('common.holdingCost')}($)`,
    dataIndex: 'cost',
    align: 'right',
    render: renderPrice
  },
  {
    type: 'expand',
    fixed: 'right'
  }
])

const tableRef = useTemplateRef<InstanceType<typeof Table>>('table')

const { loading, data, page, pageSize, pageCount, total, send, reload } = usePagination(
  (page, pageSize) =>
    api_getHolderPage({
      page,
      pageSize,
      ...queryParams
    }),
  {
    immediate: false,
    initialData: {
      total: 0,
      data: []
    },
    initialPageSize: 20,
    data: (response: any) => response.list,
    middleware: async (context, next) => {
      next()
    }
  }
)

watch(
  () => coinInfo?.value.keyword,
  newVal => {
    if (newVal) {
      queryParams.coinKey = coinInfo!.value.contractAddresses?.[0]?.coinKey || ''
      queryParams.keyword = newVal
    }
  },
  { immediate: true }
)

watch(
  () => queryParams.coinKey,
  newVal => {
    if (newVal && newVal.trim() !== '') {
      send()
    }
  },
  { immediate: true }
)

const allChains = computed(() => coinInfo?.value?.contractAddresses?.map(item => item.chainName) || [])

const dialogProps = reactive<TagsDialogProps>({
  visible: false,
  data: undefined,
  allChains: undefined
})

function handleCloseDialog() {
  dialogProps.visible = false
  dialogProps.data = undefined
  dialogProps.allChains = undefined
}

function handleEdit(data: any) {
  const ownTagData = data.addressTags.find((item: any) => item.user)
  dialogProps.visible = true
  dialogProps.allChains = allChains.value
  dialogProps.data = {
    id: ownTagData?.id,
    symbol: coinInfo?.value?.symbol || '',
    keyword: coinInfo?.value?.keyword as number,
    address: data.address,

    chains: ownTagData?.chain ? [ownTagData?.chain] : [],
    tag: ownTagData?.tag || '',
    desc: ownTagData?.desc || '',
    open: ownTagData?.open || false
  }
}

onMounted(() => {
  reloadEventBus.on(() => {
    send()
  })
})
</script>

<template>
  <div>
    <t-input v-model="queryParams.address" class="w-320px!" :placeholder="$t('user.searchPlaceholder')" clearable size="small" @enter="reload" @clear="reload">
      <template #prefixIcon>
        <v-svg-icon icon="MagnifyingGlass" size="20" :color="appStore.semanticColor.icon['500']" />
      </template>
    </t-input>
    <Table
      ref="table"
      v-model:page="page"
      v-model:page-size="pageSize"
      :data
      :columns
      :total
      :loading
      data-key="address"
      size="small"
      expand-height="500"
      class="mt-16px"
      @reload="reload"
    >
      <template #head.chain>
        <ChainSelecter v-model="queryParams.coinKey" />
      </template>

      <template #expand="{ rowData }">
        <Holder :row="rowData" v-bind="queryParams" />
      </template>
    </Table>

    <v-tags-dialog
      v-bind="dialogProps"
      @confirm="
        () => {
          handleCloseDialog();
          send();
        }
      "
      @close="handleCloseDialog"
    />
  </div>
</template>

<style scoped lang="scss"></style>
