<script lang="ts" setup>
import { useStorage } from '@vueuse/core'
import SvgIcon from '@/components/SvgIcon'
import { FadeTransition } from '@/components/Transition'
import { useAppStore } from '@/stores/app.ts'
import { useUserStore } from '@/stores/user.ts'
import { $t } from '@/utils'
import { SubDialog } from '@/utils/layoutDialogQueue.ts'
import Home from './components/Home.vue'
import Intro from './components/Intro.vue'
import Question from './components/Question.vue'
import Result from './components/Result.vue'
import { useTutorial } from './hooks.ts'

interface Props {
  weight: number
}

const props = withDefaults(defineProps<Props>(), {})

const visible = ref(false)

const subDialog = new SubDialog({
  weight: props.weight,
  type: 'pending',
  onOpen: () => {
    visible.value = true
  }
})

const userStore = useUserStore()

const hasRead = useStorage<boolean>('tutorial', false)
const step = ref(0)
const closeable = ref(true)

const { setupTutorial, questionMap, introMap } = useTutorial()

const stepKeys = ref<Array<string>>([])
const stepKey = computed(() => stepKeys.value[step.value])
const DEFAULT_STEPS = ['home', 'Q1', 'intro1', 'Q2', 'intro2', 'Q3', 'intro3', 'Q4', 'intro4', 'result']

watch(() => userStore.isLogin, value => {
  if (!value) return subDialog.setSkip()
  if (hasRead.value) return subDialog.setSkip()
  open()
}, { immediate: true })

setupTutorial(steps => {
  open(steps)
})

function open(steps = DEFAULT_STEPS) {
  // visible.value = true
  subDialog.setOpen()
  step.value = 0
  stepKeys.value = steps
}

const router = useRouter()

async function close() {
  visible.value = false

  hasRead.value = true
  if (JSON.stringify(stepKeys.value) === JSON.stringify(DEFAULT_STEPS)) {
    try {
      await router.push({ name: 'LongInflowAlert' })
      await nextTick()
      setTimeout(() => {
        subDialog.done()
      }, 0)
    } catch {
      // 重复导航、导航被取消等仍应推进弹窗队列
      subDialog.done()
    }
  } else {
    subDialog.done()
  }
}

const questionProps = computed(() => {
  if (questionMap.has(stepKey.value)) {
    return questionMap.get(stepKey.value)!()
  } else {
    return {}
  }
})

const introProps = computed(() => {
  if (introMap.has(stepKey.value)) {
    return introMap.get(stepKey.value)!()
  } else {
    return {}
  }
})

const appStore = useAppStore()
</script>

<template>
  <div class="tutorial">
    <t-dialog
      v-model:visible="visible"
      :close-btn="false"
      :footer="false"
      :header="false"
      :close-on-esc-keydown="closeable"
      :close-on-overlay-click="closeable"
      destroy-on-close
      width="1002"
      @close="close"
    >
      <SvgIcon
        v-if="closeable"
        class="pos-absolute right-20px top-20px cursor-pointer"
        icon="Delete1"
        size="24"
        :color="appStore.semanticColor.icon['950']"
        @click="close"
      />
      <FadeTransition>
        <Home v-if="stepKey === 'home'" @next="step++" />
        <Result v-else-if="stepKey === 'result'" @close="close" />
        <Question
          v-else-if="questionMap.has(stepKey)"
          :show-next="step !== stepKeys.length - 1"
          v-bind="questionProps"
          @next="step++"
        />
        <Intro
          v-else-if="introMap.has(stepKey)"
          :show-next="step !== stepKeys.length - 1"
          :next-text="JSON.stringify(stepKeys) === JSON.stringify(DEFAULT_STEPS) ? $t('tutorial.next') : $t('welcome.nextStep')"
          v-bind="introProps"
          @next="step++"
          @close="close"
        />
      </FadeTransition>
    </t-dialog>
  </div>
</template>

<style lang="less" scoped>
.tutorial {
  :deep(.t-dialog) {
    //background: linear-gradient(180deg, var(--v-bg-brand-1-light) 0%, var(--v-bg-dialog-000) 100%);
    background:
      url('@/assets/images/tutorial/valulu.png') no-repeat top right,
      linear-gradient(180deg, var(--v-primitive-brand-primary-50) 0%, rgba(235, 240, 255, 0) 100%),
      var(--v-primitive-neutral-dialog-0);

    .t-dialog__body {
      padding: 60px 40px 40px;
    }
  }
}
</style>
