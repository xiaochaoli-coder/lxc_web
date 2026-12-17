<script setup lang="ts">
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'

const emit = defineEmits<{
  (e: 'view'): void
  (e: 'edit'): void
  (e: 'delete'): void
}>()

const visible = ref(false)

const appStore = useAppStore()

function handleView() {
  emit('view')
  visible.value = false
}

function handleEdit() {
  emit('edit')
  visible.value = false
}

function handleDelete() {
  emit('delete')
  visible.value = false
}
</script>

<template>
  <t-popup trigger="click" :visible="visible" placement="bottom" show-arrow @visible-change="(val: boolean) => (visible = val)">
    <template #default>
      <div class="flex items-center justify-center cursor-pointer">
        <SvgIcon icon="More" size="16" :color="appStore.semanticColor.text['950']" />
      </div>
    </template>
    <template #content>
      <div class="flex flex-col gap-row-5px">
        <t-link hover="color" theme="default" class="menu-item" @click="handleView">
          {{ $t('common.details') }}
        </t-link>
        <t-link hover="color" theme="default" class="menu-item" @click="handleEdit">
          {{ $t('common.edit') }}
        </t-link>
        <t-link hover="color" theme="default" class="menu-item" @click="handleDelete">
          {{ $t('common.delete') }}
        </t-link>
      </div>
    </template>
  </t-popup>
</template>

<style scoped lang="scss"></style>
