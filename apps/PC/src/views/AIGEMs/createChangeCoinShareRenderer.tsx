import type { ComputedRef, Ref } from 'vue'
import type { Column } from '@/components/Table'
import dayjs from 'dayjs'
import { Button, Divider } from 'tdesign-vue-next'
import { computed } from 'vue'
import Share from '@/components/Share'
import { SvgIcon } from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app.ts'
import { $b, $t } from '@/utils'
import LongInflowShareFirstAlert from './components/LongOrShortShareFirstAlert.vue'
import ShareContent from './components/ShareContent.vue'

export type ChangeCoinShareVariant = 'long' | 'short'

function formatLongInflowShareBeginPrice(value: unknown) {
  if (!Number(value) && value !== 0) return '--'
  return `${$b(String(value)).toPrice()}$`
}

function formatChangeCoinSharePercent(value: unknown) {
  if (!Number(value) && value !== 0) return '--'
  return `${$b(String(value)).abs().toFixed(2)}%`
}

export function createChangeCoinShareRenderer(variant: ChangeCoinShareVariant) {
  const appStore = useAppStore()
  return (rowData: Record<string, any>) => (
    <Share
      v-slots={{
        activator: ({ props: activatorProps }: { props: Record<string, unknown> }) => (
          <Button
            style={{ padding: 0 }}
            shape="circle"
            variant="text"
            size="small"
            {...activatorProps}
          >
            <SvgIcon
              icon="ForwardEmail"
              size="16"
              color={appStore.semanticColor.icon['400']}
            />
          </Button>
        ),
        default: () => (
          <ShareContent
            rowData={rowData}
            v-slots={{
              details: () => (
                <>
                  <div class="flex flex-justify-between gap-16px">
                    <span class="shrink-0 color-text-500">{ $t('common.markPrice') }</span>
                    <span class="text-right color-text-500">{formatLongInflowShareBeginPrice(rowData.oldPrice)}</span>
                  </div>
                  {variant === 'long'
                    ? (
                        <div class="flex flex-justify-between gap-16px">
                          <span class="shrink-0 color-text-500">{ $t('common.maxGain') }</span>
                          <span class="text-right color-state-success-500">
                            {formatChangeCoinSharePercent(rowData.gains)}
                          </span>
                        </div>
                      )
                    : (
                        <div class="flex flex-justify-between gap-16px">
                          <span class="shrink-0 color-text-500">{ $t('common.maxLoss') }</span>
                          <span class="text-right color-state-error-500">
                            {formatChangeCoinSharePercent(rowData.decline)}
                          </span>
                        </div>
                      )}
                  <div class="flex flex-justify-between gap-16px">
                    <span class="shrink-0 color-text-500">{ $t('common.markTime') }</span>
                    <span class="text-right color-text-500">
                      {rowData.date ? dayjs(rowData.date).format('YYYY/MM/DD HH:mm:ss') : '--'}
                    </span>
                  </div>
                  <Divider style={{ margin: '8px 0' }} />
                  <LongInflowShareFirstAlert rowData={rowData} />
                </>
              )
            }}
          />
        )
      }}
    />
  )
}

export function injectChangeCoinShareColumn(
  baseColumns: Ref<Array<Column>>,
  variant: ChangeCoinShareVariant
): ComputedRef<Array<Column>> {
  const renderShare = createChangeCoinShareRenderer(variant)
  return computed(() => {
    const list = baseColumns.value
    const expandIdx = list.findIndex(column => column && column.type === 'expand')
    if (expandIdx === -1) return list
    const next = [...list]
    next.splice(expandIdx, 0, {
      title: ' ',
      render: renderShare,
      align: 'center',
      fixed: 'right'
    })
    return next
  })
}
