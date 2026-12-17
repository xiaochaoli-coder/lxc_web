<script setup lang="ts">
import { api_favor } from '@valulu/api/analysis'
import SvgIcon from '@/components/SvgIcon'
import { useMark } from '@/hooks/useMark.ts'
import { useAppStore } from '@/stores/app.ts'
import { $t } from '@/utils'

interface Props {
  favor: boolean
  keyword?: number | string
  symbol?: string
}

const props = defineProps<Props>()

const favor = ref(false)

watch(() => props.favor, value => {
  favor.value = value
}, { immediate: true })

const { markChange, onMarkChange } = useMark()

onMarkChange(data => {
  if (data.keyword !== props.keyword) return
  favor.value = data.favor
})

let lock = false
let timer: NodeJS.Timeout

function setLock() {
  lock = true
  clearTimeout(timer)
  timer = setTimeout(() => {
    lock = false
  }, 1000)
}

async function handleMark() {
  if (lock) return setLock()
  setLock()
  const data = {
    favor: !favor.value,
    keyword: props.keyword,
    symbol: props.symbol
  }
  try {
    markChange(data)
    await api_favor(data)
  } catch (err) {
    markChange({
      ...data,
      favor: !data.favor
    })
  }
}

const appStore = useAppStore()
</script>

<template>
  <t-tooltip
    :content="favor ? $t('common.removeFromWatchlist') : $t('common.addToWatchlist')"
    :show-arrow="false"
  >
    <div class="render-mark" :class="favor && 'mark'" @click.stop="handleMark">
      <SvgIcon
        class="fill"
        icon="StarSFill"
        size="20"
        :color="appStore.semanticColor.icon['brand-1']"
      />
      <SvgIcon
        icon="StarSLine"
        size="20"
        :color="appStore.semanticColor.icon['brand-1']"
      />
    </div>
  </t-tooltip>
</template>

<style scoped lang="less">
.render-mark {
  width: 24px;
  height: 24px;
  cursor: pointer;
  position: relative;
  transition: transform 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;

  .svg-icon {
    position: absolute;
    transition: opacity 0.3s;
  }

  .fill {
    opacity: 0;
  }

  &:hover {
    .fill {
      opacity: 1;
    }
  }

  &:active {
    transform: scale(0.8);
  }

  &.mark {
    .fill {
      opacity: 1;
    }
  }
}
</style>
