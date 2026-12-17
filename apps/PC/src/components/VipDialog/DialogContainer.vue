<script setup lang="ts">
import SvgIcon from '@/components/SvgIcon'
import { router } from '@/plugins/router'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'

const props = withDefaults(defineProps<{
  title?: string
  showClose?: boolean
  showFooter?: boolean
  closeNeedCheck?: boolean
}>(), {
  title: '',
  showClose: true,
  showFooter: false,
  closeNeedCheck: false
})

const emit = defineEmits(['open', 'close', 'closeCheck'])

const appStore = useAppStore()

const visible = ref(true)

function handleClose() {
  if (props.closeNeedCheck) {
    emit('closeCheck')
    return
  }
  visible.value = false
}

function close() {
  visible.value = false
}

function dialogClose() {
  emit('close')
}

function goOrderCenter() {
  router.push('/user/order')
  visible.value = false
}

function handleContact() {
  window.open('https://t.me/valuescanCN', '_blank')
}

onMounted(async () => {
  await nextTick()

  if (visible.value) {
    document.body.style.overflow = 'hidden'
    document.body.style.width = 'calc(100% - 16px)'
  } else {
    document.body.style.overflow = 'auto'
    document.body.style.width = '100%'
  }

  emit('open')
})

onUnmounted(() => {
  document.body.style.overflow = 'auto'
  document.body.style.width = '100%'
})

defineExpose({ close })
</script>

<template>
  <div class="vip-dialog">
    <t-dialog
      v-model:visible="visible"
      :header="false"
      :footer="false"
      :close-btn="false"
      :cancel-btn="$t('common.cancel')"
      :confirm-btn="$t('common.confirm')"
      width="475px"
      placement="center"
      destroy-on-close
      :close-on-overlay-click="false"
      @closed="dialogClose"
    >
      <div class="vip-dialog-container">
        <div v-if="title || showClose" class="header">
          <p v-if="title" class="header-title">
            {{ title }}
          </p>
          <div v-else class="header-title-spacer" />
          <div
            v-show="showClose"
            class="close-btn"
            role="button"
            tabindex="0"
            @click="handleClose"
          >
            <SvgIcon icon="Delete1" :size="24" :color="appStore.semanticColor.icon['950']" />
          </div>
        </div>

        <div class="content">
          <slot />
        </div>

        <div v-show="showFooter" class="footer">
          <span class="footer-link" @click="goOrderCenter">{{ $t('vip.orderCenter') }}</span>
          <span class="footer-divider">|</span>
          <span class="footer-link" @click="handleContact">{{ $t('common.contactUs') }}</span>
        </div>
      </div>
    </t-dialog>
  </div>
</template>

<style lang="less" scoped>
@import '@valulu/style/mixins.less';

.vip-dialog {
  :deep(.t-dialog) {
    &.t-dialog--default {
      padding: 0;
      border-radius: 0;

      .t-dialog__body {
        padding: 0;
      }
    }
  }

  .vip-dialog-container {
    background: var(--v-bg-50);

    .header {
      display: flex;
      align-items: flex-start;
      gap: 6px;
      padding: 16px 16px 0;
      background: var(--v-bg-50);

      .header-title,
      .header-title-spacer {
        flex: 1;
        min-width: 0;
        .text-body-3b();
        color: var(--v-text-950);
      }

      .close-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        width: 28px;
        height: 28px;
        cursor: pointer;

        &:hover {
          opacity: 0.7;
        }
      }
    }

    .content {
      position: relative;
      background: var(--v-bg-50);
    }

    .footer {
      padding: 0 16px 16px;
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 16px;
      background: var(--v-bg-50);
      .text-caption-3();
      color: var(--v-text-600);

      .footer-link {
        cursor: pointer;

        &:hover {
          color: var(--v-text-brand-1);
        }
      }

      .footer-divider {
        color: var(--v-text-600);
      }
    }
  }
}
</style>
