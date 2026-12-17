<script setup lang="ts">
import type { WalletConfig, WalletSignInProps } from './types'
import { api_walletAuth, api_walletNonce } from '@valulu/api/authority'
import { MessagePlugin } from 'tdesign-vue-next'
import { computed, onMounted, ref } from 'vue'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { useUserStore } from '@/stores/user'
import { $t } from '@/utils/index'
import { useWalletSDK } from './useWalletSDK'

const props = withDefaults(defineProps<WalletSignInProps>(), {
  mode: 'button',
  walletName: 'MetaMask', // 'MetaMask','OKX Wallet'
  customClass: '',
  agreement: true
})

const emit = defineEmits<{
  succeed: []
  failed: [error?: any]
}>()

const DEFAULT_WIDTH = '200px'
const DEFAULT_HEIGHT = '48px'
const DEFAULT_BORDER_RADIUS = '0px'

const { loading: sdkLoading, available: isAvailable, initialize, connectWallet, personalSign } = useWalletSDK()

const buttonWidth = computed(() => {
  if (props.width !== undefined) {
    return typeof props.width === 'number' ? `${props.width}px` : props.width
  }
  return props.mode === 'icon' ? DEFAULT_HEIGHT : DEFAULT_WIDTH
})

const buttonHeight = computed(() => {
  if (props.height !== undefined) {
    return typeof props.height === 'number' ? `${props.height}px` : props.height
  }
  return props.mode === 'icon' ? buttonWidth.value : DEFAULT_HEIGHT
})

const buttonRadius = computed(() => {
  if (props.borderRadius !== undefined) {
    return typeof props.borderRadius === 'number' ? `${props.borderRadius}px` : props.borderRadius
  }
  return DEFAULT_BORDER_RADIUS
})

const loginLoading = ref(false)

const isLoading = computed(() => sdkLoading.value || loginLoading.value)

const userStore = useUserStore()

const walletConfigs = computed<Record<string, WalletConfig>>(() => {
  return {
    'MetaMask': {
      name: 'MetaMask',
      icon: new URL('@/assets/images/login/metamask.webp', import.meta.url).href,
      displayName: $t('login.loginWithMetamask')
    },
    'OKX Wallet': {
      name: 'OKX Wallet',
      icon: new URL('@/assets/images/login/metamask.webp', import.meta.url).href,
      displayName: 'Login with OKX Wallet'
    }
  }
})

const currentWalletConfig = computed(() => walletConfigs.value[props.walletName])

async function handleConnect(): Promise<void> {
  if (!props.agreement) {
    MessagePlugin.warning({ content: $t('login.agreementTip') })
    return
  }

  if (!isAvailable.value) {
    MessagePlugin.warning({ content: $t('login.walletUnavailable') })
    return
  }

  loginLoading.value = true

  try {
    const accounts = await connectWallet(props.walletName)
    const account = accounts[0]

    if (!account) {
      throw new Error('No account returned')
    }

    const nonce = await api_walletNonce(account)
    const signature = await personalSign(nonce)
    const authResult = await api_walletAuth({ signature, address: account })
    await userStore.localLogin(authResult)

    emit('succeed')
  } catch (error: any) {
    console.error('Wallet connection error:', error)

    if (error.code === -32002) {
      const dialog = ConfirmDialog({
        type: 'warning',
        title: $t('common.tips'),
        content: $t('login.metaMaskInstalledText'),
        confirmBtn: $t('common.confirm'),
        cancelBtn: null,
        onConfirm: () => {
          dialog.destroy()
        }
      })
    }

    emit('failed', error)
  } finally {
    loginLoading.value = false
  }
}

onMounted(() => {
  initialize()
})
</script>

<template>
  <div class="wallet-signin" :class="[customClass]">
    <slot :loading="isLoading" :available="isAvailable" :login="handleConnect">
      <div v-if="mode === 'button'" class="wallet-signin__button-wrapper">
        <t-button
          :style="{ width: buttonWidth, height: buttonHeight, borderRadius: buttonRadius }"
          class="wallet-signin__button"
          block
          variant="outline"
          @click="handleConnect"
        >
          <div class="wallet-signin__button-content">
            <img
              :src="currentWalletConfig.icon"
              :alt="currentWalletConfig.name"
              class="wallet-signin__icon"
              :class="{ 'wallet-signin__icon--disabled': !isAvailable }"
            >
            <span class="wallet-signin__text">
              {{ currentWalletConfig.displayName }}
            </span>
          </div>
        </t-button>
      </div>

      <div v-else-if="mode === 'icon'" class="wallet-signin__icon-wrapper">
        <t-button
          :style="{ width: buttonWidth, height: buttonHeight, borderRadius: buttonRadius }"
          class="wallet-signin__icon-button"
          shape="circle"
          variant="outline"
          @click="handleConnect"
        >
          <img
            :src="currentWalletConfig.icon"
            :alt="currentWalletConfig.name"
            class="wallet-signin__icon"
            :class="{ 'wallet-signin__icon--disabled': !isAvailable }"
          >
        </t-button>
      </div>
    </slot>
  </div>
</template>

<style lang="scss" scoped>
.wallet-signin {
  position: relative;

  .wallet-signin__button-wrapper,
  .wallet-signin__icon-wrapper {
    position: relative;
  }

  .wallet-signin__button {
    height: auto;
    padding: 0 16px;
    border: 1px solid var(--v-border-200);
    color: var(--v-text-500);
    font-weight: 500;

    &:hover:not(:disabled) {
      border-color: var(--v-border-300);
      background: none;
    }

    &:active:not(:disabled) {
      transform: scale(0.98);
    }

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  }

  .wallet-signin__button-content {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    height: 100%;
  }

  .wallet-signin__icon {
    width: 18px;
    height: 18px;
    flex-shrink: 0;
  }

  .wallet-signin__icon--disabled {
    filter: grayscale(100%) opacity(0.5);
  }

  .wallet-signin__icon-button {
    padding: 0;
    border: 1px solid var(--v-border-200);

    &:hover:not(:disabled) {
      border-color: var(--v-border-300);
      background: none;
    }

    &:active:not(:disabled) {
      transform: scale(0.98);
    }

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .wallet-signin__icon {
      width: 24px;
      height: 24px;
    }
  }

  .wallet-signin__text {
    font-size: 16px;
    color: var(--v-text-500);
  }
}
</style>
