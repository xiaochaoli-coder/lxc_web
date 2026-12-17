<script setup lang="ts">
import { api_updateUserAgreement } from '@valulu/api/user'
import { useDebounceFn } from '@vueuse/core'
import $inviteCode from '@/components/InputInviteCode'
import { useForcePrompt } from '@/hooks/useForcePrompt.ts'
import { useUserStore } from '@/stores/user'
import { SubDialog } from '@/utils/layoutDialogQueue.ts'
import Detail from './detail.vue'
import { collectUserContext, getPublicIP } from './utils.ts'

interface Props {
  weight: number
}

const props = withDefaults(defineProps<Props>(), {})

const visible = ref<boolean>(false)

const userStore = useUserStore()
const inviteCodeSubDialog = new SubDialog({
  weight: props.weight,
  type: userStore.userInfo?.updateInviteCodeStatus ? 'open' : 'skip',
  onOpen: () => {
    $inviteCode({
      close() {
        inviteCodeSubDialog.done()
      }
    })
  }
})

// 暂时关闭
const subDialog = new SubDialog({
  weight: props.weight + 1,
  type: 'skip',
  onOpen: () => {
    // visible.value = true
  }
})

const { onOpen } = useForcePrompt()
const ipInfo = ref<any>(null)
async function open() {
  // visible.value = true
  // subDialog.setOpen()
  ipInfo.value = await getPublicIP(12000)
}

onOpen(open)

onMounted(() => {
  const { userInfo } = useUserStore()
  if (userInfo?.noAgreeIds && userInfo?.noAgreeIds.length > 0) {
    open()
  } else {
    subDialog.setSkip()
  }
})

const content = useTemplateRef<HTMLElement>('content')

const isReadEnd = ref<boolean>(false)
const handleScroll = useDebounceFn(() => {
  if (!content.value || isReadEnd.value) return
  const scrollTop = content.value.scrollTop
  const scrollHeight = content.value.scrollHeight
  const clientHeight = content.value.clientHeight
  if (scrollTop + clientHeight >= scrollHeight - 5) {
    isReadEnd.value = true
  }
}, 500)
const loading = ref<boolean>()
async function handleAgree() {
  if (loading.value) return
  loading.value = true
  const context = await collectUserContext()
  if (ipInfo.value) {
    context.ip = ipInfo.value
  }
  console.log('User agreed to terms with context:', context)
  const { userInfo } = useUserStore()
  const params = {
    agreementIds: userInfo?.noAgreeIds || [],
    deviceInfo: JSON.stringify(context)
  }
  try {
    const res = await api_updateUserAgreement(params)
    console.log('update res', res)
  } catch (error) {
    console.error('update error', error)
  } finally {
    visible.value = false
    subDialog.done()
    loading.value = false
    const { getUserInfo } = useUserStore()
    getUserInfo()
  }
}
</script>

<template>
  <div class="force-prompt-container">
    <t-dialog
      v-model:visible="visible"
      :close-btn="false"
      :footer="false"
      :header="false"
      :close-on-esc-keydown="false"
      :close-on-overlay-click="false"
      top="12vh"
      destroy-on-close
      width="720"
      @close="subDialog.done"
    >
      <div class="force-prompt-wrapper">
        <div class="header flex items-center justify-between">
          <div class="color-text-950">
            <p class="text-headline-2">
              VALUESCAN
            </p>
            <p class="text-headline-3">
              {{ $t('notice.agreementUpdate') }}
            </p>
          </div>
          <img src="../../../assets/images/home/smartMoneyFlow.png" alt="">
        </div>
        <div ref="content" class="content" @scroll="handleScroll">
          <Detail />
        </div>
        <div class="footer flex justify-end pt-24px">
          <t-button theme="primary" :disabled="!isReadEnd" @click="handleAgree">
            {{ $t('notice.agree') }}
          </t-button>
        </div>
      </div>
    </t-dialog>
  </div>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';
.force-prompt-wrapper {
  .header {
    img {
      height: 168px;
    }
  }
  .content {
    .scrollbar();
    max-height: 52vh;
    overflow-y: auto;
  }
}
</style>
