<script setup lang="ts">
import { api_getVersionInfo } from '@valulu/api/account'
import { StorageKeyType } from '@valulu/enums'
import { $t, parseI18nCarouselImages, parseI18nString } from '@/utils'
import { SubDialog } from '@/utils/layoutDialogQueue.ts'
import { VLocalStorage } from '@/utils/storage.ts'

interface Props {
  weight: number
}

const props = withDefaults(defineProps<Props>(), {})

const emit = defineEmits<{
  pass: []
}>()

const visible = ref(false)

const subDialog = new SubDialog({
  weight: props.weight,
  type: 'pending',
  onOpen: () => {
    visible.value = true
  }
})

const MOCK_VERSION = import.meta.env.VITE_APP_VERSION
const MOCK_NEW_HASH = 'abcde'
const INTERVAL = 5 * 60 * 1000

let timer: NodeJS.Timeout

function start() {
  checkUpdate()
  timer = setInterval(checkUpdate, INTERVAL)
}

function stop() {
  clearInterval(timer)
}

const version: string = import.meta.env.VITE_APP_VERSION
let newVersion: string | null = null
let localHash: string | null = null

onMounted(async () => {
  await getLocalHash()
  localHash && start()
})

onMounted(stop)

async function getHtmlText(cache = false) {
  if (import.meta.env.DEV) {
    return `
        <meta name="version" content="${cache ? version : MOCK_VERSION}" />
        <script type="module" crossorigin src="/assets/index-${MOCK_NEW_HASH ? Date.now() : 'HASH'}.js"><\/script>
      `
  }
  let url = location.origin
  if (cache) {
    url += `?timestamp=${Date.now()}`
  }
  const res = await fetch(url)
  return await res.text()
}

async function getLocalHash() {
  try {
    const htmlText = await getHtmlText(true)
    const match = htmlText.match(/assets\/index-(.*?)\.js/)
    localHash = match ? match[1] : null
  } catch (err) {
    console.error(err)
  }
}

async function getRemoteInfo() {
  try {
    const htmlText = await getHtmlText()
    const matchVersion = htmlText.match(/<meta name="version" content="(.*?)" \/>/)
    const remoteVersion = matchVersion ? matchVersion[1] : null
    const matchHash = htmlText.match(/assets\/index-(.*?)\.js/)
    const remoteHash = matchHash ? matchHash[1] : null
    return {
      remoteVersion,
      remoteHash
    }
  } catch (err) {
    console.error(err)
    throw err
  }
}

const newVersionInfo = ref<any>(null)
const formatContent = computed(() => {
  if (!newVersionInfo.value) return ''
  return parseI18nString(newVersionInfo.value.versionInfo)
})
const carouselImages = computed(() => parseI18nCarouselImages(newVersionInfo.value?.carouselImages))
const hasCarouselImages = computed(() => carouselImages.value.length > 0)
const isMultiCarousel = computed(() => carouselImages.value.length > 1)

function checkPass() {
  emit('pass')
  subDialog.setSkip()
}

async function checkUpdate() {
  try {
    const { remoteVersion, remoteHash } = await getRemoteInfo()
    if (!remoteVersion) return checkPass()
    newVersionInfo.value = await api_getVersionInfo({ versionNum: remoteVersion })
    if (!newVersionInfo.value) return checkPass()
    newVersion = newVersionInfo.value.versionNumber
    if (newVersion !== remoteVersion) return checkPass() // 也许回退过导致版本号不一样
    if (!formatContent.value) return reload()
    if (!VLocalStorage.get(StorageKeyType.READ_UPDATE_VERSION)) {
      VLocalStorage.set(StorageKeyType.READ_UPDATE_VERSION, version) // 首次打开，默认视为已读本版本号
      return checkPass()
    }
    if (VLocalStorage.get(StorageKeyType.READ_UPDATE_VERSION) === remoteVersion) return checkPass()
    stop()
    // visible.value = true
    subDialog.setOpen()
  } catch (err) {
    console.error(err)
  }
}

async function reload() {
  try {
    VLocalStorage.set(StorageKeyType.READ_UPDATE_VERSION, newVersion!)
    const isUpdate = newVersion !== version
    if (isUpdate) {
      await fetch('/', { cache: 'reload' })
      location.reload()
    } else {
      newVersion = null
      setTimeout(start, INTERVAL)
      checkPass()
    }
  } catch (err) {
    console.error('update error', err)
  }
}

function close() {
  visible.value = false
  subDialog.done()
  reload()
}
</script>

<template>
  <t-dialog
    v-model:visible="visible"
    width="660"
    destroy-on-close
    placement="center"
    @close="close"
  >
    <template v-if="newVersionInfo" #header>
      <div class="flex flex-items-center gap-16px">
        <div>
          {{ $t('layout.newVersionFound') }}
        </div>
        <div class="text-caption-1b">
          V {{ newVersionInfo?.versionNumber }}
        </div>
      </div>
    </template>
    <template v-if="newVersionInfo">
      <div class="update-dialog-body">
        <div v-if="formatContent" v-html="formatContent" />
        <img
          v-if="hasCarouselImages && !isMultiCarousel"
          class="update-dialog-image mt-16px"
          :src="carouselImages[0].url"
          alt=""
        >
        <t-swiper
          v-else-if="isMultiCarousel"
          style="margin-top: 16px;"
          class="update-dialog-carousel"
          :navigation="{ type: 'dots', placement: 'inside' }"
        >
          <t-swiper-item v-for="(item, index) in carouselImages" :key="`${item.url}-${index}`">
            <img class="update-dialog-image" :src="item.url" alt="">
          </t-swiper-item>
        </t-swiper>
      </div>
    </template>
    <template #footer>
      <t-button theme="primary" @click="close">
        {{ $t('layout.experienceNow') }}
      </t-button>
    </template>
  </t-dialog>
</template>

<style scoped lang="less">
.update-dialog-body {
  max-height: 60vh;
  overflow-y: auto;
}

.update-dialog-image {
  display: block;
  width: 100%;
  object-fit: contain;
}

.update-dialog-carousel {
  :deep(.t-swiper__navigation) {
    bottom: 8px;
  }
}
</style>
