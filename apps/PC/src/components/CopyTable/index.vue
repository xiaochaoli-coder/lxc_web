<script setup lang="ts">
import type { ColumnItem } from './types'
import { MessagePlugin } from 'tdesign-vue-next'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'

interface Props {
  data: Array<any>
  columns: Array<ColumnItem>
  headers?: Array<string | (() => string)>
  trackApi?: string
  trackQueryParams?: any
}

const props = withDefaults(defineProps<Props>(), {
  headers: () => [],
  trackApi: '',
  trackQueryParams: () => {}
})

const appStore = useAppStore()

function toTable(table: Array<any>, columns: Array<ColumnItem>) {
  if (!table || table.length === 0 || !columns || Object.keys(columns).length === 0) {
    return []
  }
  const width = 12
  const headers = columns.map(v => v.title)
  const headerRow = `| ${headers
    .map(v => {
      while (v.length < width) {
        v += ' '
      }
      return v
    })
    .join(' | ')} |`
  const separatorRow = `| ${headers
    .map(() =>
      Array.from({ length: Math.floor(width * 1.5) })
        .fill('-')
        .join('')
    )
    .join(' | ')} |`
  const rows = table.map(row => {
    const values = columns.map(v => {
      let value = v.formatter ? v.formatter(row[v.key]) : row[v.key]
      while (value.length < width) {
        value += ' '
      }
      return value
    })
    return `| ${values.join(' | ')} |`
  })
  return [headerRow, separatorRow, ...rows]
}

function handleCopy() {
  if (!navigator.clipboard) {
    console.log('复制功能需要 HTTPS 支持')
    console.log(
      [
        ...props.headers.map(v => {
          if (typeof v === 'string') {
            return v
          } else {
            return v()
          }
        }),
        ...toTable(props.data, props.columns)
      ].join('\n')
    )
    return
  }
  navigator.clipboard
    .writeText(
      [
        ...props.headers.map(v => {
          if (typeof v === 'string') {
            return v
          } else {
            return v()
          }
        }),
        ...toTable(props.data, props.columns)
      ].join('\n')
    )
    .then(() => {
      MessagePlugin.success($t('common.copySuccess'))
    })
    .catch(err => {
      console.error('复制失败: ', err)
    })
}
</script>

<template>
  <t-tooltip :content="$t('common.copy')" placement="top" :show-arrow="false">
    <v-svg-icon icon="Copy2" size="16" :fixed-color="false" :color="appStore.semanticColor.icon['300']" class="cursor-pointer" @click="handleCopy" />
  </t-tooltip>
</template>

<style scoped lang="scss"></style>
