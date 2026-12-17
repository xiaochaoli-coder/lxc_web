<script setup lang="tsx">
import locales from '@valulu/locale'
import { UniText } from '@/components/TsxHelper'
import { i18n } from '@/plugins/i18n'

interface Props {
  keypath: string
}

const props = defineProps<Props>()

const locale = computed(() => locales[i18n.global.locale.value as unknown as keyof typeof locales])

function getValueByPath(obj: { [key: string]: any }, path: any) {
  return path.split('.').reduce((v: { [key: string]: any }, key: string) => {
    return v && v[key] !== void 0 ? v[key] : ''
  }, obj)
}

const slot = useSlots()

function Message() {
  const message = getValueByPath(locale.value, props.keypath)
  if (!message) return <UniText>{props.keypath}</UniText>
  const list: Array<string> = message.split(/(\{.*?})/)
  return (
    <UniText>
      {list.map(v => {
        const regExpMatch = v.match(/\{(.*?)}/)
        if (regExpMatch) {
          const [, slotKey] = regExpMatch
          if (slot[slotKey]) return slot[slotKey]()
          else return v
        } else {
          return v
        }
      })}
    </UniText>
  )
}
</script>

<template>
  <Message />
</template>

<style scoped lang="less">

</style>
