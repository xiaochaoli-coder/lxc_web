<script setup lang="ts">
import { api_getExchangeNoticeDetail } from '@valulu/api/account'
import { useRequest } from 'alova/client'
import dayjs from 'dayjs'
import Avatar from '@/components/Avatar'
import ScrollView from '@/components/ScrollView'
import { SkeletonCircle, SkeletonParagraph, SkeletonText } from '@/components/Skeleton'
import { $t, parseI18nString } from '@/utils'
import { replaceColorsWithUnset } from '@/views/alerts/components/richText.ts'

const visible = ref(false)

const { loading, data, send } = useRequest(api_getExchangeNoticeDetail, {
  immediate: false
})

const title = ref('')

function open(data?: any) {
  visible.value = true
  title.value = parseI18nString(data.title)
  send(data.id)
}

function close() {
  visible.value = false
}

const content = computed(() => {
  if (!data.value) return ''
  return replaceColorsWithUnset(parseI18nString(data.value.content))
})

defineExpose({
  open,
  close
})
</script>

<template>
  <t-dialog
    v-model:visible="visible"
    :header="$t('alerts.coinAnnouncement')"
    :footer="false"
    width="800"
    destroy-on-close
    @close="close"
  >
    <template v-if="loading">
      <div class="text-body-1b color-text-950">
        {{ title }}
      </div>
      <div class="mt-16px flex items-center gap-8px">
        <SkeletonCircle size="44" />
        <div class="w-100px">
          <SkeletonText font="text-body-1b" />
          <SkeletonText font="text-caption-1" />
        </div>
      </div>
      <t-divider />
      <div class="h-400px">
        <SkeletonParagraph font="text-caption-3" row="5" />
      </div>
    </template>
    <template v-else-if="data">
      <div class="text-body-1b color-text-950">
        {{ title }}
      </div>
      <div class="mt-16px flex items-center gap-8px">
        <Avatar size="44" />
        <div>
          <div class="text-body-1b color-text-950">
            {{ data.source }}
          </div>
          <div class="text-caption-1 color-text-500">
            {{ dayjs(data.publishDate).format('YYYY/MM/DD HH:mm') }}
          </div>
        </div>
      </div>
      <t-divider />
      <ScrollView class="h-400px">
        <div class="text-catpion-3 color-text-500 content" v-html="content" />
      </ScrollView>
    </template>
  </t-dialog>
</template>

<style scoped lang="less">
:deep(.content) {
  a {
    color: var(--v-text-brand-1) !important;

    //&:visited {
    //  color: var(--v-text-brand-3) !important;
    //}
  }
}
</style>
