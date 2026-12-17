<script setup lang="ts">
import { LocaleType } from '@valulu/enums'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app.ts'

const visible = ref(false)

const image = ref('')

function open(type: string) {
  visible.value = true
  image.value = type
}

function close() {
  visible.value = false
  image.value = ''
}

const appStore = useAppStore()

const src = computed(() => {
  if (!image.value) return ''
  const locale = appStore.locale === LocaleType.ZH_TW ? LocaleType.ZH_CN : appStore.locale
  return new URL(`../../../assets/images/tutorial/${image.value}/${locale}.png`, import.meta.url).href
})

defineExpose({
  open,
  close
})
</script>

<template>
  <div class="guide-dialog">
    <t-dialog
      v-model:visible="visible"
      :close-btn="false"
      :footer="false"
      :header="false"
      destroy-on-close
      width="1002"
      @close="close"
    >
      <SvgIcon
        class="pos-absolute right-20px top-20px cursor-pointer"
        icon="Delete1"
        size="24"
        :color="appStore.semanticColor.icon['950']"
        @click="close"
      />
      <img :src="src" alt="">
      <t-button class="button" @click="close">
        {{ $t('welcome.iKnow') }}
      </t-button>
    </t-dialog>
  </div>
</template>

<style scoped lang="less">
.guide-dialog {
  :deep(.t-dialog) {
    //background: linear-gradient(180deg, var(--v-bg-brand-1-light) 0%, var(--v-bg-dialog-000) 100%);
    background:
      url('@/assets/images/tutorial/valulu.png') no-repeat top right,
      linear-gradient(180deg, var(--v-primitive-brand-primary-50) 0%, rgba(235, 240, 255, 0) 100%),
      var(--v-primitive-neutral-dialog-0);

    .t-dialog__body {
      padding: 60px 40px 40px;
      position: relative;

      .button {
        position: absolute;
        right: 40px;
        bottom: 20px;
      }
    }
  }
}
</style>
