<script setup lang="ts">
import { computed, ref } from 'vue'
import SvgIcon from '@/components/SvgIcon/index.vue'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'

const props = withDefaults(
  defineProps<{
    data: any
    items?: any[]
  }>(),
  {
    items: () => []
  }
)

const emit = defineEmits<{
  (e: 'add'): void
  (e: 'switch', item: any, value: boolean, data: any): void
  (e: 'deleteAlert', data: any): void
  (e: 'delete', item: any, data: any): void
  (e: 'edit', item: any, data: any): void
}>()

const appStore = useAppStore()

const isExpanded = ref(false)

const displayLists = computed(() => {
  if (isExpanded.value || props.items.length <= 2) {
    return props.items
  }
  return props.items.slice(0, 2)
})

const showMoreButton = computed(() => {
  return props.items.length > 2
})

function toggleExpand() {
  isExpanded.value = !isExpanded.value
}

function handleAdd() {
  emit('add')
}

function handleSwitch(item: any, value: boolean | string | number) {
  emit('switch', item, Boolean(value), props.data)
}

function handleDeleteTokenAlert() {
  emit('deleteAlert', props.data)
}

function handleDelete(item: any) {
  emit('delete', item, props.data)
}

function handleEdit(item: any) {
  emit('edit', item, props.data)
}
</script>

<template>
  <div>
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-6px">
        <slot name="title">
          <img :src="data.icon" alt="" class="w-32px h-32px rounded-full">
          <span class="text-body-3b color-text-950">{{ data.symbol }}</span>
        </slot>
      </div>
      <div class="flex items-center gap-16px">
        <span class="text-caption-1 color-text-brand-1 cursor-pointer" @click="handleAdd">+{{ $t('common.add') }}</span>
        <SvgIcon
          icon="Delete2"
          size="18"
          :fixed-color="false"
          :color="appStore.semanticColor.state.error[500]"
          class="cursor-pointer transition-opacity hover:opacity-70"
          @click="handleDeleteTokenAlert"
        />
      </div>
    </div>

    <div class="flex flex-col gap-24px mt-18px">
      <div v-for="(item, index) in displayLists" :key="index" class="flex items-center justify-between">
        <slot name="item" :item="item">
          <div class="flex-1">
            <slot name="item-left" :item-info="item" />
          </div>

          <div class="flex items-center gap-16px">
            <t-switch v-model="item.status" size="large" @change="value => handleSwitch(item, value)" />
            <SvgIcon
              icon="PencilSquare"
              size="18"
              :color="appStore.semanticColor.icon[950]"
              class="cursor-pointer transition-opacity hover:opacity-70"
              @click="handleEdit(item)"
            />
            <SvgIcon
              icon="Delete2"
              size="18"
              :fixed-color="false"
              :color="appStore.semanticColor.state.error[500]"
              class="cursor-pointer transition-opacity hover:opacity-70"
              @click="handleDelete(item)"
            />
          </div>
        </slot>
      </div>
    </div>

    <div v-if="showMoreButton" class="h-18px mt-18px bg-bg-100 flex items-center justify-center cursor-pointer" @click="toggleExpand">
      <SvgIcon :icon="isExpanded ? 'TaillessLineArrowUp1' : 'TaillessLineArrowDown1'" size="20" :color="appStore.semanticColor.icon['300']" />
    </div>

    <t-divider style="margin: 16px 0" />
  </div>
</template>

<style lang="less" scoped></style>
