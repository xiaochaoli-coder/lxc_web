<script setup lang="ts">
import type { TdCheckboxGroupProps } from 'tdesign-vue-next'
import type { CompactColumnKey, CompactColumnOption } from './contractPositionCompactColumns'
import { useSortable } from '@vueuse/integrations/useSortable'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import ScrollView from '@/components/ScrollView'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app.ts'
import { $t } from '@/utils'
import { getCompactColumnOptions } from './contractPositionCompactColumns'

const emit = defineEmits<{
  change: [CompactColumnKey[]]
}>()

const visible = ref(false)
const checkTagKeyList = ref<CompactColumnKey[]>([])
const checkTagList = ref<CompactColumnOption[]>([])
const pendingColumnKeys = ref<CompactColumnKey[] | null>(null)
const appStore = useAppStore()
const options = computed(() => {
  void appStore.locale
  return getCompactColumnOptions()
})
const sortRef = useTemplateRef<HTMLDivElement>('sort')
const dialogStyle = {
  backgroundColor: 'var(--v-bg-50)'
}

const { start: startSortable, stop: stopSortable } = useSortable(sortRef, checkTagList, {
  animation: 150,
  watchElement: true
})

watch(() => appStore.locale, () => {
  const optionMap = new Map(getCompactColumnOptions().map(option => [option.value, option]))
  checkTagList.value = checkTagList.value
    .map(item => optionMap.get(item.value))
    .filter((item): item is CompactColumnOption => item != null)
})

function open(columnKeys: CompactColumnKey[]) {
  const optionMap = new Map(getCompactColumnOptions().map(option => [option.value, option]))
  pendingColumnKeys.value = null
  checkTagKeyList.value = [...columnKeys]
  checkTagList.value = columnKeys
    .map(key => optionMap.get(key))
    .filter((item): item is CompactColumnOption => item != null)
  visible.value = true
  nextTick(() => startSortable())
}

function close() {
  visible.value = false
}

function resetDraft() {
  pendingColumnKeys.value = null
  checkTagKeyList.value = []
  checkTagList.value = []
}

const onCheckboxChange: TdCheckboxGroupProps['onChange'] = (_value, context) => {
  const current = context.current as CompactColumnKey
  if (context.type === 'check') {
    const option = getCompactColumnOptions().find(item => item.value === current)
    if (option)
      checkTagList.value.push(option)
    return
  }

  if (context.type === 'uncheck')
    handleDelete(current)
}

function handleDelete(key: CompactColumnKey) {
  const listIndex = checkTagList.value.findIndex(item => item.value === key)
  if (~listIndex)
    checkTagList.value.splice(listIndex, 1)

  const keyIndex = checkTagKeyList.value.findIndex(item => item === key)
  if (~keyIndex)
    checkTagKeyList.value.splice(keyIndex, 1)
}

function handleConfirm() {
  if (!checkTagList.value.length) {
    const dialog = ConfirmDialog({
      type: 'warning',
      title: $t('common.tips'),
      content: $t('common.minFieldsRequired', { min: 1 }),
      confirmBtn: $t('common.confirm'),
      cancelBtn: null,
      onConfirm: () => {
        dialog.destroy()
      }
    })
    return
  }

  pendingColumnKeys.value = checkTagList.value.map(item => item.value)
  close()
}

function handleClosed() {
  stopSortable()
  const keys = pendingColumnKeys.value
  resetDraft()
  if (keys)
    emit('change', keys)
}

defineExpose({
  open,
  close
})
</script>

<template>
  <t-dialog
    v-model:visible="visible"
    :dialog-style="dialogStyle"
    :cancel-btn="null"
    :confirm-btn="null"
    width="688"
    attach="body"
    destroy-on-close
    @close="close"
    @closed="handleClosed"
  >
    <template #closeBtn>
      <SvgIcon icon="Delete1" size="24" :color="appStore.semanticColor.icon['950']" />
    </template>
    <template #header>
      {{ $t('common.selectFields') }}
    </template>
    <div class="text-body-3 color-text-600">
      {{ $t('common.fieldsManageTip') }}
    </div>
    <t-divider />
    <div class="layout-dialog">
      <div class="box">
        <div class="box_title">
          {{ $t('common.selectFields') }}
        </div>
        <ScrollView class="mt-16px">
          <t-checkbox-group
            v-model="checkTagKeyList"
            class="field-list"
            style="display: block"
            @change="onCheckboxChange"
          >
            <div class="flex flex-wrap gap-y-8px">
              <div
                v-for="item in options"
                :key="item.value"
                class="min-w-50% flex flex-items-center"
              >
                <t-checkbox :value="item.value">
                  {{ item.label() }}
                </t-checkbox>
              </div>
            </div>
          </t-checkbox-group>
        </ScrollView>
      </div>
      <div class="box">
        <div class="box_title">
          {{ $t('common.sortSettings') }}
        </div>
        <ScrollView class="mt-16px">
          <div ref="sort" class="sort">
            <div
              v-for="item in checkTagList"
              :key="item.value"
              class="sort_item"
            >
              <div class="flex flex-items-center gap-8px">
                <SvgIcon icon="HamburgerMenu1" size="16" :color="appStore.semanticColor.icon['600']" />
                <div>{{ item.label() }}</div>
              </div>
              <SvgIcon
                class="cursor-pointer"
                icon="Delete1"
                size="16"
                :color="appStore.semanticColor.icon['600']"
                @click="handleDelete(item.value)"
              />
            </div>
          </div>
        </ScrollView>
      </div>
    </div>
    <template #footer>
      <div class="flex justify-end gap-12px">
        <t-button theme="default" variant="outline" @click="close">
          {{ $t('common.cancel') }}
        </t-button>
        <t-button theme="primary" @click="handleConfirm">
          {{ $t('common.confirm') }}
        </t-button>
      </div>
    </template>
  </t-dialog>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.layout-dialog {
  display: flex;
  gap: 16px;

  .box {
    flex: 1;
    height: 480px;
    border: 1px solid var(--v-border-200);
    background: var(--v-bg-000);
    padding: 16px;

    &_title {
      height: 32px;
      padding: 0 12px;
      display: flex;
      align-items: center;
      background: var(--v-bg-brand-1-light);
      .text-caption-1b();
      color: var(--v-text-brand-1);
    }

    .scroll-view {
      height: calc(100% - 32px - 16px);
    }

    .field-list {
      :deep(.t-checkbox__label) {
        .text-caption-1();
        color: var(--v-text-600);
      }
    }

    .sort {
      &_item {
        margin-top: 8px;
        height: 32px;
        padding: 0 8px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        background: var(--v-bg-100);
        .text-caption-1();
        color: var(--v-text-600);
        cursor: move;

        &:first-child {
          margin-top: 0;
        }
      }
    }
  }
}
</style>
