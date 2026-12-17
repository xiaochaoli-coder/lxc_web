<script setup lang="tsx">
import type { TagsItem } from '@valulu/api/track'
import type { Column } from '@/components/Table'
import { api_changeTagsStatus, api_deleteTags, api_removeTags } from '@valulu/api/track'
import dayjs from 'dayjs'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { useAppStore } from '@/stores/app'

type TagItemType = TagsItem['tags'][string]

const props = defineProps<{
  data: TagsItem
  batchDeleteMode?: boolean
}>()

const emits = defineEmits<{
  (e: 'refresh'): void
  (e: 'edit', row: TagItemType): void
  (e: 'sync', row: TagItemType): void
}>()

const appStore = useAppStore()

const listLoadings = ref<Record<string, boolean>>({})

function handleToggleStatus(row: TagItemType) {
  listLoadings.value[row.chain] = true
  api_changeTagsStatus({ id: props.data.id, chain: row.chain, open: !props.data.tags[row.chain].open })
    .then(res => {
      if (res) {
        emits('refresh')
      }
    })
    .finally(() => {
      listLoadings.value[row.chain] = false
    })
}

function handleDeleteChain(row: TagItemType) {
  const dialogInstance = ConfirmDialog({
    type: 'warning',
    title: $t('user.deleteConfirmTitle'),
    content: $t('user.deleteChainConfirmMessage'),
    onConfirm: () => {
      api_removeTags({ id: props.data.id, chain: row.chain }).then(res => {
        if (res) {
          emits('refresh')
          dialogInstance.destroy()
        }
      })
    }
  })
}

function handleDelete() {
  const dialogInstance = ConfirmDialog({
    type: 'warning',
    title: $t('user.deleteConfirmTitle'),
    content: $t('user.deleteConfirmMessage'),
    onConfirm: () => {
      api_deleteTags([props.data.id]).then(() => {
        emits('refresh')
        dialogInstance.destroy()
      })
    }
  })
}

const columns = computed<Column[]>(() => {
  return [
    {
      title: $t('common.chain'),
      dataIndex: 'chain',
      render: (data, column, value: string) => {
        return (
          <div class="flex items-center gap-8px">
            <v-chain-icon chainName={data.chain} />
            <div class="text-caption-1 color-text-600">{data.chain}</div>
          </div>
        )
      }
    },
    {
      title: $t('common.token'),
      dataIndex: 'symbol',
      render: (data, column, value: string) => {
        return (
          <div class="flex items-center gap-8px">
            <img src={data.icon} width="16" height="16" />
            <div class="text-caption-1 color-text-600">{data.symbol}</div>
          </div>
        )
      }
    },
    {
      title: $t('user.myTags'),
      dataIndex: 'tag'
    },
    {
      title: $t('common.remark'),
      dataIndex: 'desc'
    },
    {
      title: $t('user.addTagTime'),
      dataIndex: 'updateTime',
      render: (data, column, value: string) => {
        return <div class="text-caption-1 color-text-600">{dayjs(data.updateTime).format('YYYY-MM-DD HH:mm:ss')}</div>
      }
    },
    {
      title: $t('user.isShared'),
      dataIndex: 'open',
      render: (data, column, value: boolean) => {
        return <t-switch loading={listLoadings.value[data.chain]} value={value} onChange={() => handleToggleStatus(data)} />
      }
    },
    {
      title: $t('common.operations'),
      render: (data, column, value: boolean) => {
        return (
          <div class="flex items-center justify-center gap-8px">
            <t-tooltip content={$t('user.syncTag')}>
              <v-svg-icon icon="Synchronize" size="20" color={appStore.semanticColor.icon['950']} class="cursor-pointer" onClick={() => emits('sync', data)} />
            </t-tooltip>
            <t-tooltip content={$t('user.editTag')}>
              <v-svg-icon icon="PencilSquare" size="20" color={appStore.semanticColor.icon['950']} class="cursor-pointer" onClick={() => emits('edit', data)} />
            </t-tooltip>
            <t-tooltip content={$t('common.delete')}>
              <v-svg-icon icon="Delete2" size="20" color={appStore.semanticColor.icon['950']} class="cursor-pointer" onClick={() => handleDeleteChain(data)} />
            </t-tooltip>
          </div>
        )
      },
      align: 'right'
    }
  ]
})

const list = computed(() => Object.values(props.data.tags))

watch(list, val => {
  val.forEach(tag => {
    listLoadings.value[tag.chain] = false
  })
})
</script>

<template>
  <div class="tag-item-container">
    <div class="flex items-center justify-between">
      <div class="text-body-3b flex items-center gap-4px">
        {{ data.address }}
        <v-copy :content="data.address" :color="appStore.semanticColor.icon['950']" />
      </div>
      <v-svg-icon icon="Delete2" size="20" :color="appStore.semanticColor.icon['950']" class="cursor-pointer" @click="handleDelete" />
    </div>
    <v-table class="m-t-16px" :data="list" :columns="columns" size="small" :pagination="false" data-key="chain" stripe />
  </div>
</template>

<style lang="less" scoped>
.tag-item-container {
  margin-top: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--v-border-200);
}
</style>
