<script setup lang="ts">
import { useAppStore } from '@/stores/app'

defineEmits(['confirm', 'cancel'])

const appStore = useAppStore()

const idEdit = ref(false)

const modelValue = defineModel<string>({
  default: ''
})

function onComplete() {
  idEdit.value = false
}
</script>

<template>
  <div class="text-caption-1 h-36px">
    <div v-if="idEdit" class="flex justify-between items-center gap-8px">
      <t-input v-model="modelValue" size="small" autofocus />
      <div class="flex items-center gap-4px">
        <t-button variant="outline" @click="$emit('cancel', onComplete)">
          {{ $t('common.cancel') }}
        </t-button>
        <t-button @click="$emit('confirm', onComplete)">
          {{ $t('common.confirm') }}
        </t-button>
      </div>
    </div>
    <div v-else class="h-100% p-x-8px flex justify-between items-center bg-bg-50">
      {{ modelValue }}
      <v-svg-icon
        class="cursor-pointer"
        icon="PencilSquare"
        size="18"
        :fixed-color="false"
        :color="appStore.semanticColor.icon['400']"
        @click="idEdit = true"
      />
    </div>
  </div>
</template>

<style scoped lang="scss"></style>
