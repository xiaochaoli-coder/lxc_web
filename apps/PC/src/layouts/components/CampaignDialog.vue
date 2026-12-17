<script setup lang="ts">
import { api_current } from '@valulu/api/account'
import { useStorage } from '@vueuse/core'
import { useWatcher } from 'alova/client'
import { useUserStore } from '@/stores/user.ts'
import { $t, parseI18nString } from '@/utils'
import { SubDialog } from '@/utils/layoutDialogQueue.ts'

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

const userStore = useUserStore()

const readCampaignDialogList = useStorage<Array<any>>('read-campaign-dialog', [])

const { data, loading, send } = useWatcher(() => api_current(), [() => userStore.isLogin], {
  immediate: true,
  middleware: (context, next) => {
    if (!userStore.isLogin) {
      subDialog.setSkip()
      return
    }
    next()
  }
}).onSuccess(res => {
  if (!res.data) return subDialog.setSkip()
  if (readCampaignDialogList.value.includes(res.data.id)) return subDialog.setSkip()
  subDialog.setOpen()
}).onError(() => {
  subDialog.setSkip()
}).onComplete(() => {
  setTimeout(send, 10 * 60 * 1000)
})

function open() {
  subDialog.setOpen()
}

function close() {
  visible.value = false
  readCampaignDialogList.value.push(data.value.id)
  subDialog.done()
}

const router = useRouter()

function handleConfirm() {
  close()
  router.push(data.value.linkUrl)
}
</script>

<template>
  <t-dialog
    v-model:visible="visible"
    :header="$t('common.tips')"
    destroy-on-close
    width="440"
    @close="close"
  >
    <template v-if="data">
      <div class="">
        {{ parseI18nString(data.title) }}
      </div>
      <!--      <div class="mt-8px "> -->
      <!--        {{ dayjs(data.publishTime).format('YYYY/MM/DD HH:mm:ss') }} -->
      <!--      </div> -->
      <div class="mt-8px content" v-html="parseI18nString(data.content)" />
      <img v-if="data.images" class="mt-16px w-full object-contain" :src="data.images" alt="">
    </template>
    <template #footer>
      <template v-if="data && data.btnText">
        <t-button theme="default" variant="outline" @click="close">
          {{ $t('common.cancel') }}
        </t-button>
        <t-button @click="handleConfirm">
          {{ parseI18nString(data.btnText) }}
        </t-button>
      </template>
      <t-button v-else :loading="loading" @click="handleConfirm">
        {{ $t('welcome.iKnow') }}
      </t-button>
    </template>
  </t-dialog>
</template>

<style scoped lang="less">

</style>
