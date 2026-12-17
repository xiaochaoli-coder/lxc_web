<script setup lang="ts">
import type { UploadChangeContext, UploadFile, UploadProps } from 'tdesign-vue-next'
import ImgPreview from '../../components/PostInput/Img.vue'

interface GridImage {
  status: 'progress' | 'success' | 'error' | ''
  url: string
  id: number | string
}

const props = withDefaults(defineProps<{
  images: GridImage[]
  max?: number
  imgBeforeUpload?: UploadProps['beforeUpload']
  imgRequestMethod?: UploadProps['requestMethod']
  imgUploadDisabled?: boolean
}>(), {
  max: 4,
  imgUploadDisabled: false
})

const emit = defineEmits<{
  remove: [id: number | string]
  change: [fileList: UploadFile[], context?: UploadChangeContext]
}>()

const imgFiles = defineModel<Array<UploadFile>>('imgFiles', { default: () => [] })

const canAdd = computed(() => false)
</script>

<template>
  <div v-if="images.length || canAdd" class="app-image-grid">
    <div
      v-for="img in images"
      :key="img.id"
      class="app-image-grid__item"
    >
      <ImgPreview
        :img="img.url"
        :status="img.status"
        img-height="100%"
        @remove="emit('remove', img.id)"
      />
    </div>
    <t-upload
      v-if="canAdd && imgBeforeUpload && imgRequestMethod"
      v-model="imgFiles"
      class="app-image-grid__add"
      :before-upload="imgBeforeUpload"
      :request-method="imgRequestMethod"
      accept="image/*"
      theme="custom"
      multiple
      :max="max - images.length"
      :disabled="imgUploadDisabled"
      @change="(fileList, context) => emit('change', fileList, context)"
    >
      <template #default>
        <div class="app-image-grid__add-btn">
          <v-svg-icon icon="Add1" size="24px" color="var(--v-icon-500)" />
        </div>
      </template>
    </t-upload>
  </div>
</template>

<style scoped lang="less">
.app-image-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  padding: 0 16px 16px;

  &__item,
  &__add {
    aspect-ratio: 1;
    min-height: 0;
  }

  &__item {
    :deep(.img-preview-wrapper) {
      width: 100%;
      height: 100%;

      .t-image,
      img {
        width: 100%;
        height: 100%;
      }
    }
  }

  &__add {
    :deep(.t-upload) {
      width: 100%;
      height: 100%;
    }
  }

  &__add-btn {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--v-bg-50);
    border: 1px dashed var(--v-border-200);
  }
}
</style>
