<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    chainNames?: string[]
  }>(),
  {
    chainNames: () => []
  }
)

const modelValue = defineModel<string[]>({
  default: []
})

function onClick(chainName: string) {
  if (modelValue.value.includes(chainName)) {
    modelValue.value = modelValue.value.filter(item => item !== chainName)
  } else {
    modelValue.value = [...modelValue.value, chainName]
  }
}
</script>

<template>
  <div class="flex flex-wrap gap-8px">
    <div
      v-for="chainName in chainNames"
      :key="chainName"
      class="item text-body-3b"
      :class="{ active: modelValue.includes(chainName) }"
      @click="onClick(chainName)"
    >
      <v-chain-icon :chain-name="chainName" size="20" />
      {{ chainName }}
    </div>
  </div>
</template>

<style scoped lang="less">
.item {
  padding: 8px 10px;
  display: flex;
  align-items: center;
  gap: 6px;
  border: 1px solid var(--v-border-200);
  cursor: pointer;
  user-select: none;
  &.active {
    background: var(--v-bg-brand-1-light);
    border-color: var(--v-bg-brand-1-light);
  }
}
</style>
