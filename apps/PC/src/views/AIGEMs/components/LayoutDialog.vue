<script setup lang="tsx">
import type { AIGEMsType } from '@valulu/enums'
import type { TdCheckboxGroupProps } from 'tdesign-vue-next'
import type { FunctionalComponent } from 'vue'
import type { Option, Tag as OptionTag } from './useHeaderOptions.ts'
import type { TagValue } from '@/views/AIGEMs/types.ts'
import { useSortable } from '@vueuse/integrations/useSortable'
import Bowser from 'bowser'
import { withModifiers } from 'vue'
import ScrollView from '@/components/ScrollView'
import SvgIcon from '@/components/SvgIcon'
import Tag from '@/components/Tag'
import { useAppStore } from '@/stores/app.ts'
import { $t } from '@/utils'
import { useHeaderOptions } from './useHeaderOptions.ts'

interface Props {
  type: AIGEMsType
}

const props = defineProps<Props>()

const emit = defineEmits<{
  change: [Array<TagValue>]
}>()

const MAX = 15

const { loading, options, getTags } = useHeaderOptions(props.type)

const visible = ref(false)

const checkTagKeyList = ref<Array<TagValue | string>>([]) // 需要单独控制 checkbox 的勾选
const checkTagList = ref<Array<OptionTag>>([])

const appStore = useAppStore()

watch(() => appStore.locale, async () => {
  checkTagList.value = await getTags(checkTagKeyList.value)
})

async function open(tagList: Array<TagValue | string>) {
  visible.value = true
  checkTagKeyList.value = [...tagList]
  checkTagList.value = await getTags(tagList)
}

function close() {
  visible.value = false
  setTimeout(() => {
    checkTagKeyList.value.length = 0
    checkTagList.value.length = 0
  }, 300)
}

const tags = ref<Array<OptionTag>>([])

getTags().then(_tags => {
  tags.value = _tags
})

const expandSet = reactive<Set<string>>(new Set([...options.value.map(v => v.key)]))

watchEffect(async () => {
  if (loading.value) return
  options.value.map(v => expandSet.add(v.key))
})

function handleExpand(id: string) {
  if (expandSet.has(id)) {
    expandSet.delete(id)
  } else {
    expandSet.add(id)
  }
}

const onCheckboxChange: TdCheckboxGroupProps['onChange'] = (value, context) => {
  if (context.type === 'check') {
    const tag = tags.value.find(v => v.value === context.current as string)!
    checkTagList.value.push(tag)
  } else if (context.type === 'uncheck') {
    handleDelete(context.current as string)
  }
}

function handleDelete(key: string) {
  const index = checkTagList.value.findIndex(v => v.value === key)
  if (~index) checkTagList.value.splice(index, 1)
  const indexKey = checkTagKeyList.value.findIndex(v => v === key)
  if (~indexKey) checkTagKeyList.value.splice(indexKey, 1)
}

const sortRef = useTemplateRef<HTMLDivElement>('sort')

useSortable(sortRef, checkTagList, {
  animation: 150
})

function handleConfirm() {
  emit('change', [...checkTagList.value].map(v => v.value))
  close()
}

const dialogStyle = {
  backgroundColor: 'var(--v-bg-50)'
}

const parser = Bowser.getParser(navigator.userAgent)

const animationAble = ['Chrome', 'Microsoft Edge'].includes(parser.getBrowserName())

const Collapse: FunctionalComponent<{
  id: string
  title: string
  options: Option['options']
}> = ({ id, title, options }) => {
  const isExpanded = expandSet.has(id)
  return (
    <div class="collapse">
      {animationAble
        ? (
            <div
              class="collapse-header cursor-pointer"
              {...{
                onClick: withModifiers(() => handleExpand(id), ['stop'])
              }}
            >
              {title}
              <SvgIcon
                class={{ 'icon-expand': isExpanded }}
                icon="TaillessLineArrowDown1"
                size="16"
                color={appStore.semanticColor.icon['600']}
              />
            </div>
          )
        : <div class="collapse-header">{title}</div>}
      <div
        style={animationAble ? '' : 'height: initial;'}
        class={{
          'collapse-body': true,
          'expand': animationAble ? isExpanded : false
        }}
      >
        <div class="flex flex-wrap gap-y-8px pt-16px">
          {options.map(item => (
            <div class="min-w-50% flex flex-items-center">
              <t-checkbox value={item.value}>{item.label}</t-checkbox>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

defineExpose({
  open,
  close
})
</script>

<template>
  <t-dialog
    v-model:visible="visible"
    :dialog-style="dialogStyle"
    :cancel-btn="$t('common.cancel')"
    :confirm-btn="$t('common.confirm')"
    width="688"
    @close="close"
    @confirm="handleConfirm"
  >
    <template #closeBtn>
      <SvgIcon icon="Delete1" size="24" :color="appStore.semanticColor.icon['950']" />
    </template>
    <template #cancelBtn>
      <t-button theme="default" variant="outline" @click="close">
        {{ $t('common.cancel') }}
      </t-button>
    </template>
    <template #header>
      <i18n-t keypath="common.maxFieldsLimit">
        <template #tag>
          <Tag class="mx-8px" theme="primary">
            {{ checkTagKeyList.length }}/{{ MAX }}
          </Tag>
        </template>
      </i18n-t>
    </template>
    <div class="text-body-3 color-text-600">
      {{ $t('common.fieldsManageTip') }}
    </div>
    <t-divider />
    <div class="layout-dialog">
      <div class="box">
        <div class="box_title">
          {{ $t('AIGEMs.selectFields') }}
        </div>
        <ScrollView class="mt-16px">
          <t-checkbox-group
            v-model="checkTagKeyList"
            :max="MAX"
            style="display: block"
            @change="onCheckboxChange"
          >
            <Collapse
              v-for="item in options"
              :id="item.key"
              :key="item.key"
              :title="item.title"
              :options="item.options"
            />
          </t-checkbox-group>
        </ScrollView>
      </div>
      <div class="box">
        <div class="box_title">
          {{ $t('AIGEMs.sortSettings') }}
        </div>
        <ScrollView class="mt-16px">
          <div ref="sort" class="sort">
            <div
              v-for="item in checkTagList"
              :key="item.value"
              class="sort_item"
            >
              <div class="flex flex-items-center gap-8px">
                <SvgIcon icon="HamburgerMenu1" size="16" :color="appStore.semanticColor.icon['600']" />
                <div>{{ item.label() }}</div>
              </div>
              <SvgIcon
                class="cursor-pointer"
                icon="Delete1"
                size="16"
                :color="appStore.semanticColor.icon['600']"
                @click="handleDelete(item.value)"
              />
            </div>
          </div>
        </ScrollView>
      </div>
    </div>
  </t-dialog>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.layout-dialog {
  display: flex;
  gap: 16px;

  .box {
    flex: 1;
    height: 480px;
    border: 1px solid var(--v-border-200);
    background: var(--v-bg-000);
    padding: 16px;

    &_title {
      height: 32px;
      padding: 0 12px;
      display: flex;
      align-items: center;
      background: var(--v-bg-brand-1-light);
      .text-caption-1b();
      color: var(--v-text-brand-1);
    }

    .scroll-view {
      height: calc(100% - 32px - 16px);
    }

    :deep(.collapse) {
      .collapse-header {
        height: 32px;
        padding: 0 12px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        background: var(--v-bg-100);
        .text-caption-1b();
        color: var(--v-text-600);

        .svg-icon {
          transition: all 0.3s;

          &.icon-expand {
            transform: rotate(180deg);
          }
        }
      }

      .collapse-body {
        height: 0;
        transition: height 0.3s;
        overflow: hidden;

        &.expand {
          height: calc-size(auto, size);
        }

        .t-checkbox__label {
          .text-caption-1();
          color: var(--v-text-600);
        }
      }
    }

    .collapse {
      margin-top: 16px;

      &:first-child {
        margin-top: 0;
      }
    }

    .sort {
      &_item {
        margin-top: 8px;
        height: 32px;
        padding: 0 8px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        background: var(--v-bg-100);
        .text-caption-1();
        color: var(--v-text-600);
        cursor: move;

        &:first-child {
          margin-top: 0;
        }
      }
    }
  }
}
</style>
