<script setup lang="ts">
import type { DropdownOption, TdPopupProps } from 'tdesign-vue-next'
import { LocaleType } from '@valulu/enums'
import { NativeSvgIcon } from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'

interface Props {
  /** 嵌套在浮层/弹窗内时传入，确保下拉层高于父级 */
  popupZIndex?: number
}

const props = defineProps<Props>()

const appStore = useAppStore()

const route = useRoute()

const languageList = [
  {
    content: 'English',
    value: LocaleType.EN_US
  },
  {
    content: '简体中文',
    value: LocaleType.ZH_CN
  },
  {
    content: '繁體中文',
    value: LocaleType.ZH_TW
  },
  {
    content: 'Tiếng Việt',
    value: LocaleType.VI_VN
  }
]

function handleSelect(dropdownItem: DropdownOption) {
  appStore.setLocale(dropdownItem.value as LocaleType)

  if (route.path === '/token') {
    location.reload()
  }
}

const visible = ref(false)

const popupProps = computed<TdPopupProps>(() => ({
  onVisibleChange: v => {
    visible.value = v
  },
  ...(props.popupZIndex != null
    ? { attach: 'body' as const, zIndex: props.popupZIndex }
    : {})
}))

const locale = computed(() => {
  return languageList.find(v => v.value === appStore.locale)!
})
</script>

<template>
  <t-dropdown
    :options="languageList"
    :popup-props="popupProps"
    @click="handleSelect"
  >
    <slot :locale="locale.content">
      <div class="flex flex-items-center gap-4px cursor-pointer">
        {{ locale.content }}
        <NativeSvgIcon
          class="icon"
          :class="visible && 'icon-expand'"
          size="16"
          icon="TaillessLineArrowRight1"
        />
      </div>
    </slot>
  </t-dropdown>
</template>

<style scoped lang="less">
.icon {
  transition: all 0.3s;

  &.icon-expand {
    transform: rotate(90deg);
  }
}
</style>
