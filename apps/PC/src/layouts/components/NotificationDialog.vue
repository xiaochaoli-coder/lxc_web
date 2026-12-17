<script setup lang="ts">
import { api_pageSystemAnnouncements } from '@valulu/api/system'
import { StorageKeyType } from '@valulu/enums'
import { useRequest } from 'alova/client'
import dayjs from 'dayjs'
import { useUserStore } from '@/stores/user'
import { parseI18nString } from '@/utils'
import { SubDialog } from '@/utils/layoutDialogQueue.ts'
import { VLocalStorage } from '@/utils/storage.ts'

interface Props {
  weight: number
}

const props = withDefaults(defineProps<Props>(), {})

const visible = ref(false)

const subDialog = new SubDialog({
  weight: props.weight,
  type: 'pending',
  onOpen: () => {
    visible.value = true
  }
})

interface Notice {
  id: string
  title: string
  content: string
  publishTime: number
  status: 1 | 0
  images: string
}
const userStore = useUserStore()
const data = ref<Notice | null>(null)
const { send } = useRequest(() => api_pageSystemAnnouncements({
  page: 1,
  pageSize: 1,
  order: [{ column: 'publishTime', asc: false }]
})).onSuccess(res => {
  const notice = (res.data?.list || []).shift() as Notice | undefined
  if (!notice || !notice.status) return subDialog.setSkip()
  if (!VLocalStorage.get(StorageKeyType.READ_NOTIFICATION_ID)) {
    VLocalStorage.set(StorageKeyType.READ_NOTIFICATION_ID, notice.id) // 首次打开，默认视为已读本公告
    return subDialog.setSkip()
  }
  if (VLocalStorage.get(StorageKeyType.READ_NOTIFICATION_ID) === notice.id) return subDialog.setSkip()
  data.value = notice
})

const interval = setInterval(send, 10 * 60 * 1000)

onUnmounted(() => {
  clearInterval(interval)
})

watch(data, value => {
  if (!value) return subDialog.setSkip()
  // visible.value = true
  subDialog.setOpen()
})

const formatTitle = computed(() => {
  if (!data.value) return ''
  return parseI18nString(data.value.title)
})

const formatContent = computed(() => {
  if (!data.value) return ''
  return parseI18nString(data.value.content)
})

function close() {
  visible.value = false
  subDialog.done()
  VLocalStorage.set(StorageKeyType.READ_NOTIFICATION_ID, data.value!.id!)
}
</script>

<template>
  <t-dialog
    v-model:visible="visible"
    :header="$t('common.notification')"
    :footer="false"
    width="600"
    destroy-on-close
    @close="close"
  >
    <template v-if="data">
      <div class="">
        {{ formatTitle }}
      </div>
      <div class="mt-8px ">
        {{ dayjs(data.publishTime).format('YYYY/MM/DD HH:mm:ss') }}
      </div>
      <div class="mt-8px content" v-html="formatContent" />
      <img v-if="data.images" class="mt-16px w-full object-contain" :src="data.images" alt="">
    </template>
  </t-dialog>
</template>

<style scoped lang="less">
@import '@/styles/mixin';

.content {
  max-height: 400px;
  color: var(--v-text-600);
  .scrollbar();
}
</style>
