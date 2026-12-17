<script setup lang="ts">
import Empty from '@/components/Empty'
import { NativeSvgIcon } from '@/components/SvgIcon'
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
  if (bitgetRegisterUrl) openUrl(bitgetRegisterUrl)
}
</script>

<template>
  <section class="flex items-center justify-center gap-32px py-148px">
    <Empty
      class="h-190px w-290px! shrink-0"
      :tip="$t('user.tradeApiNoApiKeyBound')"
    />

    <div>
      <h2 class="text-body-1b color-text-950">
        {{ $t("user.tradeApiEmptyGuideTitle") }}
      </h2>
      <p class="mt-12px text-caption-1 color-text-500">
        {{ $t("user.tradeApiEmptyGuideDescription") }}
      </p>

      <div
        class="mt-12px px-8px py-6px inline-flex items-center gap-4px bg-bg-brand-1-light text-caption-1 color-text-brand-1"
      >
        <NativeSvgIcon icon="CheckSquare" size="24" :fixed-color="false" />
        <span>{{ $t("user.tradeApiEmptyGuideReward") }}</span>
      </div>

      <div class="mt-24px flex gap-16px">
        <t-button
          v-if="fastApiEnabled"
          class="h-48px w-220px text-body-3b"
          theme="primary"
          @click="fastApiBindConfirmDialogRef?.open()"
        >
          {{ $t("user.fastApiBind") }}
        </t-button>
        <t-button
          class="h-48px w-220px text-body-3b"
          variant="outline"
          @click="addApiDialogVisible = true"
        >
          {{ $t("user.addApi") }}
        </t-button>
      </div>

      <p class="mt-24px text-caption-1 color-text-950">
        {{ $t("user.tradeApiTradeGuideRegisterTitle") }}
        <t-link
          class="ml-8px"
          theme="primary"
          @click="handleOpenBitgetRegister"
        >
          {{ $t("user.tradeApiTradeGuideRegisterLink") }}
        </t-link>
      </p>
    </div>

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
  </section>
</template>
