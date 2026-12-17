<script setup lang="ts">
const props = defineProps<{
  img: string
  imgHeight?: string
  status: 'success' | 'progress' | 'error' | ''
}>()
const emit = defineEmits<{
  (e: 'remove'): void
}>()
</script>

<template>
  <div class="img-preview-wrapper">
    <t-image
      :src="props.img"
      fit="cover"
      position="center"
      :style="{ height: props.imgHeight || '380px' }"
    />
    <div v-if="props.status !== 'success'" class="img-preview-loading">
      <t-loading />
    </div>
    <div v-else class="img-preview-close-btn cursor-pointer" @click.stop="emit('remove')">
      <v-svg-icon icon="AddDel1" size="24px" />
    </div>
  </div>
</template>

<style scoped lang="less">
.img-preview-wrapper {
  position: relative;
  .img-preview-loading {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: var(--v-overlay-950);
    z-index: 10;
  }
  .img-preview-close-btn {
    position: absolute;
    top: 2px;
    right: 2px;
    z-index: 10;
  }
}
</style>
