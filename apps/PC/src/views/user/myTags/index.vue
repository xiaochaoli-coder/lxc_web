<script setup lang="tsx">
import type { TagsItem } from '@valulu/api/track'
import type { Props as TagsDialogProps } from '@/components/TagsDialog'
import { api_getTags } from '@valulu/api/track'
import { usePagination } from 'alova/client'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'
import TagItem from './components/TagItem.vue'

type TagItemType = TagsItem['tags'][string]

const appStore = useAppStore()

const searchAddress = ref('')

const dialogProps = reactive<TagsDialogProps>({
  visible: false,
  data: undefined,
  allChains: undefined,
  isSync: false
})

function handleCloseDialog() {
  dialogProps.visible = false
  dialogProps.data = undefined
  dialogProps.allChains = undefined
  dialogProps.isSync = false
}

const { data, page, pageSize, total, loading, send, isLastPage } = usePagination<any, any, any>(
  (page, pageSize) => api_getTags({ address: searchAddress.value, page, pageSize, order: [{ column: 'createTime', asc: false }] }),
  {
    immediate: true,
    data: res => res.list,
    total: res => res.total,
    initialData: [],
    initialPage: 1,
    initialPageSize: 10
  }
)

function handleSearch() {
  page.value = 1
  send()
}

// 编辑标签
function handleEdit(row: TagItemType, item: TagsItem) {
  dialogProps.visible = true
  dialogProps.data = {
    id: item.id,
    symbol: row.symbol,
    keyword: item.keyword,
    address: item.address,
    chains: [row.chain],
    tag: row.tag,
    desc: row.desc,
    open: row.open
  }
  dialogProps.allChains = item.tagKeys
}

// 同步标签
function handleSync(row: TagItemType, item: TagsItem) {
  dialogProps.isSync = true
  handleEdit(row, item)
}
</script>

<template>
  <v-card>
    <div class="flex items-center justify-between">
      <t-input v-model="searchAddress" class="w-320px!" :placeholder="$t('user.searchPlaceholder')" clearable @enter="handleSearch" @clear="handleSearch">
        <template #prefixIcon>
          <v-svg-icon icon="MagnifyingGlass" size="20" :color="appStore.semanticColor.icon['500']" />
        </template>
      </t-input>

      <t-button theme="default" variant="base" @click="dialogProps.visible = true">
        {{ $t('user.addTag') }}
      </t-button>
    </div>

    <v-tags-dialog
      v-bind="dialogProps"
      @confirm="
        () => {
          send();
          handleCloseDialog();
        }
      "
      @close="handleCloseDialog"
    />

    <TagItem v-for="item in data" :key="item.id" :data="item" @refresh="send" @edit="row => handleEdit(row, item)" @sync="row => handleSync(row, item)" />

    <t-pagination
      v-if="!(isLastPage && page === 1)"
      v-model="page"
      v-model:page-size="pageSize"
      class="mt-16px!"
      :total="total"
      :loading="loading"
      @change="send"
    />
  </v-card>
</template>

<style scoped lang="less"></style>
