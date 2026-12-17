<script setup lang="ts">
import type { FormInstanceFunctions, FormProps, UploadFile, UploadProps } from 'tdesign-vue-next'
import { api_uploadImage } from '@valulu/api/file'
import { api_support } from '@valulu/api/home'
import { SOCIAL_LIST } from '@valulu/config'
import { FileType } from '@valulu/enums'
import { MessagePlugin } from 'tdesign-vue-next'
import { NativeSvgIcon } from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()

const formData = reactive({
  description: '',
  contractInfo: ''
})

const rules: FormProps['rules'] = {
  description: [{ required: true, message: $t('support.questionCheck'), type: 'error', trigger: 'blur' }],
  contractInfo: [
    {
      email: { ignore_max_length: true },
      message: $t('support.contactMailCheck'),
      type: 'error',
      trigger: 'blur'
    }
  ]
}

const formRef = useTemplateRef<FormInstanceFunctions>('form')

const visible = ref(false)

const files = ref<UploadFile[]>([])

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

function handleClose() {
  formRef?.value?.reset()
  files.value = []
  visible.value = false
}

const handleSubmit: FormProps['onSubmit'] = context => {
  if (context.validateResult === true) {
    api_support({
      ...formData,
      image: JSON.stringify(files.value.map(item => item.url!))
    }).then(() => {
      MessagePlugin.success($t('user.submitSuccess'))
      handleClose()
    })
  }
}

defineExpose({
  open: () => {
    visible.value = true
  }
})
</script>

<template>
  <div display="inline" @click="visible = true">
    <slot />
  </div>
  <t-dialog v-model:visible="visible" :header="$t('layout.feedback')" width="420px" placement="center" @close="handleClose">
    <template #default>
      <t-form ref="form" :data="formData" label-align="top" :rules="rules" @submit="handleSubmit">
        <t-form-item :label="$t('support.tip')" name="description">
          <t-textarea v-model="formData.description" :placeholder="$t('support.questionTip')" :maxlength="1000" :autosize="{ minRows: 3 }" />
        </t-form-item>

        <t-form-item :label="$t('support.uploadImage')">
          <div class="flex flex-wrap gap-8px">
            <div v-for="(item, index) in files" :key="item.url" class="w-120px h-120px">
              <t-image-viewer :images="files.map(file => file.url!)" :default-index="index" :z-index="10000">
                <template #trigger="{ open }">
                  <div class="image-viewer-trigger">
                    <img class="image-viewer-trigger--img" :alt="item.name" :src="item.url">
                    <div class="image-viewer-trigger--mask">
                      <div class="flex justify-between items-center cursor-pointer">
                        <v-svg-icon icon="Visible" size="16" :fixed-color="false" :color="appStore.semanticColor.icon['static-0']" @click="open(index)" />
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
        </t-form-item>

        <t-form-item :label="$t('support.contact')" name="contractInfo">
          <t-input v-model="formData.contractInfo" :placeholder="$t('support.contactTip')">
            <template #prefixIcon>
              <v-svg-icon icon="MailSendEnvelope" size="24" :color="appStore.semanticColor.icon['950']" />
            </template>
          </t-input>
        </t-form-item>

        <t-form-item>
          <div class="w-full flex justify-end gap-12px">
            <t-button theme="default" variant="base" size="small" @click="handleClose">
              {{ $t('support.cancel') }}
            </t-button>
            <t-button theme="primary" type="submit" size="small">
              {{ $t('support.submit') }}
            </t-button>
          </div>
        </t-form-item>
      </t-form>
    </template>
    <template #footer>
      <div class="footer">
        <div class="footer-item text-body-3">
          <div class="flex items-center gap-8px">
            <v-svg-icon icon="MailSendEnvelope" size="24" :color="appStore.semanticColor.icon['950']" /> E-mail: support@valuescan.io
            <v-copy content="support@valuescan.io" />
          </div>
        </div>
        <a
          v-for="item in SOCIAL_LIST"
          :key="item.title"
          :href="item.url"
          target="_blank"
          class="footer-item text-body-3"
        >
          <div class="flex items-center gap-8px">
            <v-svg-icon :icon="item.icon" size="24" />
            {{ item.title }}
          </div>
          <NativeSvgIcon icon="LineArrowDiagonalUpperRightLarge" size="16" />
        </a>
      </div>
    </template>
  </t-dialog>
</template>

<style scoped lang="less">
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

.footer {
  display: flex;
  flex-direction: column;
  gap: 16px;
  &-item {
    padding: 8px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    color: var(--v-text-950);
    border: solid 1px var(--v-border-200);
    text-decoration: none;
  }
}
</style>
