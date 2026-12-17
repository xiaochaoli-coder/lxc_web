<script setup lang="ts">
import { openUrl } from '@/utils'
import AddOrEditApi from '@/views/user/tradeApi/api/components/AddOrEditApi.vue'
import FastApiBindConfirmDialog from '@/views/user/tradeApi/api/components/FastApiBindConfirmDialog.vue'
import { useFastApiStart } from '@/views/user/tradeApi/api/hooks/useFastApiBind'

const emit = defineEmits<{
  success: []
}>()

const fastApiBindConfirmDialogRef = useTemplateRef<
  InstanceType<typeof FastApiBindConfirmDialog>
>('fastApiBindConfirmDialogRef')
const { fastApiEnabled } = useFastApiStart()
const addApiDialogVisible = ref(false)
const bitgetRegisterUrl = import.meta.env.VITE_FAST_API_BITGET_REGISTER_URL

function handleAddApiBack(isRefresh: boolean) {
  addApiDialogVisible.value = false
  if (isRefresh) emit('success')
}

function handleOpenBitgetRegister() {
  if (!bitgetRegisterUrl) return

  openUrl(bitgetRegisterUrl)
}
</script>

<template>
  <div class="h-full px-16px pb-40px pt-24px">
    <header class="max-w-560px">
      <div class="text-body-2b color-text-950">
        <div>{{ $t("user.tradeApiTradeGuideTitleLine1") }}</div>
        <div>{{ $t("user.tradeApiTradeGuideTitleLine2") }}</div>
      </div>
      <p class="mt-8px text-caption-1 color-text-500">
        {{ $t("user.tradeApiTradeGuideDescription") }}
      </p>
    </header>

    <section class="mt-28px">
      <h2 class="text-body-4b color-text-950">
        {{ $t("user.tradeApiTradeGuideRewardTitle") }}
      </h2>

      <div class="mt-8px flex items-center gap-12px">
        <div class="flex items-end gap-4px color-text-brand-1">
          <strong class="text-headline-3">1000</strong>
          <span class="text-body-2b">Token</span>
        </div>
        <div
          class="bg-bg-brand-1-light px-8px py-6px text-caption-1b color-text-brand-1"
        >
          {{ $t("user.tradeApiTradeGuideRewardTag") }}
        </div>
      </div>

      <p class="mt-10px text-caption-1 color-text-500">
        {{ $t("user.tradeApiTradeGuideRewardDescription") }}
      </p>
    </section>

    <div class="mt-24px flex flex-col gap-12px">
      <t-button
        v-if="fastApiEnabled"
        class="h-48px text-body-4b"
        theme="primary"
        block
        @click="fastApiBindConfirmDialogRef?.open()"
      >
        {{ $t("user.fastApiBind") }}
      </t-button>
      <t-button
        class="h-48px text-body-4b"
        variant="outline"
        block
        @click="addApiDialogVisible = true"
      >
        {{ $t("user.addApi") }}
      </t-button>
    </div>

    <section class="mt-28px bg-bg-50 p-20px">
      <h2 class="text-body-3b color-text-950">
        {{ $t("user.tradeApiTradeGuideRegisterTitle") }}
      </h2>
      <p class="mt-12px text-caption-1 color-text-500">
        {{ $t("user.tradeApiTradeGuideRegisterDescription") }}
      </p>
      <t-link
        class="mt-12px text-body-3b"
        theme="primary"
        @click="handleOpenBitgetRegister"
      >
        {{ $t("user.tradeApiTradeGuideRegisterLink") }}
      </t-link>
    </section>

    <FastApiBindConfirmDialog ref="fastApiBindConfirmDialogRef" />
    <t-dialog
      v-model:visible="addApiDialogVisible"
      :header="$t('user.addTradeApi')"
      :footer="false"
      width="640px"
      placement="center"
      destroy-on-close
    >
      <AddOrEditApi
        :show-guide="false"
        :show-header="false"
        @back="handleAddApiBack"
      />
    </t-dialog>
  </div>
</template>
