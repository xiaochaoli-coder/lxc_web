<script setup lang="ts">
import { api_delete, api_disable, api_enable } from '@valulu/api/openApp'
import dayjs from 'dayjs'
import { MessagePlugin } from 'tdesign-vue-next'
import { ref } from 'vue'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import Copy from '@/components/Copy/index.vue'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app.ts'
import { $t } from '@/utils'

interface Props {
  data: Record<string, any>
}

const props = withDefaults(defineProps<Props>(), {
  data: () => ({})
})

const emit = defineEmits<{
  success: []
}>()

enum ProjectType {
  ENABLE = 100,
  DISABLE = 200,
  DELETE = 300
}

async function handleEnable() {
  try {
    await api_enable({
      apiKey: props.data.apiKey
    })
    emit('success')
  } catch (err) {
    console.error(err)
  }
}

async function handleDisable() {
  try {
    await api_disable({
      apiKey: props.data.apiKey
    })
    emit('success')
  } catch (err) {
    console.error(err)
  }
}

const appStore = useAppStore()

const popupVisible = ref(false)

function closePopup() {
  popupVisible.value = false
}

function onDisable() {
  closePopup()
  handleDisable()
}

function onEnable() {
  closePopup()
  handleEnable()
}

function onDelete() {
  closePopup()
  const dialog = ConfirmDialog({
    type: 'warning',
    title: $t('common.tips'),
    content: $t('common.confirmDelete'),
    onConfirm: async () => {
      try {
        await api_delete({ apiKey: props.data.apiKey })
        MessagePlugin.success($t('common.deleteSuccess')).then()
        emit('success')
        dialog.destroy()
      } catch (err) {
        console.error(err)
        MessagePlugin.error($t('message.deleteFailed')).then()
      }
    }
  })
}
</script>

<template>
  <div
    :class="props.data.status === ProjectType.DISABLE && 'disabled'"
    class="item"
  >
    <div class="flex flex-items-center flex-justify-between gap-20px">
      <div class="min-w-0 truncate text-body-1b color-text-950 name">
        {{ props.data.name }}
      </div>
      <t-popup
        v-model:visible="popupVisible"
        placement="bottom"
        trigger="click"
      >
        <template #triggerElement>
          <SvgIcon :color="appStore.semanticColor.icon['500']" class="cursor-pointer" icon="More" size="24" />
        </template>
        <template #content>
          <div class="">
            <t-button v-if="props.data.status === ProjectType.ENABLE" block variant="text" @click="onDisable">
              <div class="flex flex-items-center gap-8px">
                <SvgIcon
                  :color="appStore.semanticColor.icon['950']"
                  icon="DeleteSquare"
                  size="20"
                />
                <div class="text-body-3 color-text-950">
                  {{ $t('common.disable') }}
                </div>
              </div>
            </t-button>
            <t-button v-else-if="props.data.status === ProjectType.DISABLE" block variant="text" @click="onEnable">
              <div class="flex flex-items-center gap-8px">
                <SvgIcon
                  :color="appStore.semanticColor.icon['950']"
                  icon="CheckSquare"
                  size="20"
                />
                <div class="text-body-3 color-text-950">
                  {{ $t('common.enable') }}
                </div>
              </div>
            </t-button>
            <t-button block variant="text" @click="onDelete">
              <div class="flex flex-items-center gap-8px">
                <SvgIcon
                  :color="appStore.semanticColor.state.error['500']"
                  :fixed-color="false"
                  icon="Delete2"
                  size="20"
                />
                <div class="text-body-3 color-state-error-500">
                  {{ $t('common.delete') }}
                </div>
              </div>
            </t-button>
          </div>
        </template>
      </t-popup>
    </div>
    <div class="mt-20px truncate text-caption-1 color-text-500">
      {{ props.data.description || '\u00A0' }}
    </div>
    <t-divider style="margin: 20px 0" />
    <div class="text-caption-1 color-text-500">
      API Key
    </div>
    <div class="flex flex-items-center flex-justify-between gap-20px">
      <div class="truncate text-caption-1 color-text-950">
        {{ props.data.apiKey }}
      </div>
      <Copy :color="appStore.semanticColor.icon['500']" :content="props.data.apiKey" size="20" />
    </div>
    <div class="mt-20px flex flex-items-center flex-justify-between gap-32px">
      <div class="flex-1">
        <div class="text-caption-1 color-text-500">
          {{ $t('devPortal.todayConsume') }}
        </div>
        <div class="text-caption-1 color-text-950">
          {{ Number(props.data.todayCreditConsume) }}
        </div>
      </div>
      <div class="flex-1">
        <div class="text-caption-1 color-text-500">
          {{ $t('user.createTime') }}
        </div>
        <div class="text-caption-1 color-text-950">
          {{ dayjs(props.data.createTime).format('YYYY/MM/DD HH:mm:ss') }}
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
.item {
  padding: 20px;
  border: 1px solid var(--v-border-200);
  overflow: hidden;
}

.disabled {
  background: var(--v-bg-50);

  div:not(.name) {
    color: var(--v-text-300);
  }
}
</style>
