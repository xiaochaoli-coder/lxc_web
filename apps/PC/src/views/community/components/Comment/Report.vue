<script setup lang="ts">
import type { UploadFile, UploadProps } from 'tdesign-vue-next'
import { api_reportComment } from '@valulu/api/community'
import { api_uploadImage } from '@valulu/api/file'
import { FileType } from '@valulu/enums'
import { MessagePlugin } from 'tdesign-vue-next'
import { useAppStore } from '@/stores/app'
import ReportTips from './ReportTips.vue'

const props = defineProps<{
  commentId: string
}>()

const appStore = useAppStore()
const visible = ref<boolean>(false)
const commentId = ref<string>('')
const reportReason = ref<number | undefined>(undefined)
const otherReasonText = ref<string>('')
const files = ref<Array<UploadFile>>([])
const reportReasonList = computed(() => [
  {
    label: $t('community.reportReason1'),
    value: 1
  },
  {
    label: $t('community.reportReason2'),
    value: 2
  },
  {
    label: $t('community.reportReason3'),
    value: 3
  },
  {
    label: $t('community.reportReason4'),
    value: 4
  },
  {
    label: $t('community.reportReason5'),
    value: 99
  }
])
function open(id: string) {
  visible.value = true
  commentId.value = id
  files.value = []
  reportReason.value = undefined
  otherReasonText.value = ''
}
const limit = ref(5) // 头像大小限制 MB
const beforeUpload: UploadProps['beforeUpload'] = file => {
  if (file.raw!.size / 1024 / 1024 > limit.value) {
    MessagePlugin.error($t('support.uploadSize', [file.name, limit.value]))
    return false
  }

  return true
}

const requestMethod: UploadProps['requestMethod'] = file => {
  const formData = new FormData()
  formData.append('fileTypeEnum', FileType.SUPPORT)
  formData.append('file', (file as UploadFile[])[0].raw!)

  return new Promise(resolve => {
    api_uploadImage(formData)
      .then(res => {
        resolve({
          status: 'success',
          error: '',
          response: {
            url: res
          }
        })
      })
      .catch(() => {
        resolve({
          status: 'fail',
          error: $t('user.uploadFailedTryAgain'),
          response: {}
        })
      })
  })
}
const reportTipsRef = useTemplateRef<InstanceType<typeof ReportTips>>('reportTipsRef')
async function submitReport() {
  if (!reportReason.value && !otherReasonText.value) {
    MessagePlugin.error($t('community.reportReasonRequired'))
    return
  }
  await api_reportComment({
    commentId: commentId.value,
    reportType: reportReason.value,
    contentText: otherReasonText.value,
    imageUrls: files.value.map(file => file.url!).join(',') || ''
  })
  visible.value = false
  reportTipsRef.value?.open()
}
defineExpose({
  open
})
</script>

<template>
  <t-dialog
    v-model:visible="visible"
    width="450"
    placement="center"
    :header="$t('community.report')"
    destroy-on-close
    :cancel-btn="$t('community.cancel')"
    :confirm-btn="$t('community.submit')"
    class="report-dialog"
    @confirm="submitReport"
  >
    <div class="report-wrapper">
      <p class="text-body-3b color-text-500 mb-16px">
        {{ $t('community.reportReason') }}
      </p>
      <div class="report-reason-list flex flex-col gap-16px mb-16px">
        <p
          v-for="item in reportReasonList"
          :key="item.value"
          :class="{ active: item.value === reportReason }"
          class="w-full h-56px flex items-center cursor-pointer report-reason-item text-body-3b color-text-500 pl-16px"
          @click="reportReason = item.value"
        >
          {{ item.label }}
        </p>
      </div>
      <div class="report-other-reason mb-16px">
        <t-textarea v-model="otherReasonText" :placeholder="$t('community.otherReason')" :autosize="{ minRows: 5 }" />
      </div>
      <div class="flex flex-wrap gap-8px">
        <div v-for="(item, index) in files" :key="item.url" class="w-120px h-120px">
          <t-image-viewer :images="files.map(file => file.url!)" :default-index="index" :z-index="10000">
            <template #trigger="{ open: openViewer }">
              <div class="image-viewer-trigger">
                <img class="image-viewer-trigger--img" :alt="item.name" :src="item.url">
                <div class="image-viewer-trigger--mask">
                  <div class="flex justify-between items-center cursor-pointer">
                    <v-svg-icon icon="Visible" size="16" :fixed-color="false" :color="appStore.semanticColor.icon['static-0']" @click="openViewer(index)" />
                    <div class="m-x-16px w-1px h-16px bg-bg-static-0" />
                    <v-svg-icon
                      icon="Delete2"
                      size="16"
                      :fixed-color="false"
                      :color="appStore.semanticColor.icon['static-0']"
                      @click="files.splice(index, 1)"
                    />
                  </div>
                </div>
              </div>
            </template>
          </t-image-viewer>
        </div>

        <t-upload v-model="files" :before-upload="beforeUpload" :request-method="requestMethod" theme="custom" accept="image/*" multiple>
          <template #default>
            <div class="upload-btn">
              <div class="inline-flex flex-col items-center gap-4px">
                <v-svg-icon icon="Add1" size="24" :color="appStore.semanticColor.icon['300']" />
                <div class="text-caption-2 color-text-500">
                  {{ $t('support.uploadTip') }}
                </div>
              </div>
            </div>
          </template>
        </t-upload>
      </div>
    </div>
  </t-dialog>
  <ReportTips ref="reportTipsRef" />
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';
.report-wrapper {
  max-height: 68vh;
  overflow: auto;
  .scrollbar();
}
.report-reason-item {
  border: 1px solid var(--v-border-200);
  &:hover {
    background-color: var(--v-bg-100);
  }
  &.active {
    background-color: var(--v-bg-brand-1-light);
  }
}
.upload-btn {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 120px;
  height: 120px;
  border: solid 1px var(--v-border-200);
  cursor: pointer;
}

.image-viewer-trigger {
  width: 100%;
  height: 100%;
  position: relative;
  &:hover &--mask {
    display: flex;
  }
  &--img {
    width: 100%;
    height: 100%;
  }
  &--mask {
    display: none;
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: var(--v-overlay-950);
    justify-content: center;
    align-items: center;
  }
}
</style>
