<script setup lang="ts">
import type { ValueClawScheduleTask } from '@valulu/api/valueClaw'
import dayjs from 'dayjs'
import { useWotToast } from '@/hooks/useWotMessage'
import { $t } from '@/utils'

interface ScheduleTaskUpdatePayload {
  taskId: string
  displayName: string
  notifyOnEmpty: boolean
  startTime?: number | null
  endTime: number | null
}

interface Props {
  task: ValueClawScheduleTask | null
  loading?: boolean
  submitting?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  submitting: false
})

const emit = defineEmits<{
  submit: [payload: ScheduleTaskUpdatePayload]
  closed: []
}>()

const visible = defineModel<boolean>('visible', { required: true })

const toast = useWotToast()

const form = reactive({
  taskId: '',
  displayName: '',
  notifyOnEmpty: false,
  startTimeText: '',
  endTimeText: ''
})

function toTimestamp(value: string | number | null | undefined): number | null {
  if (value === undefined || value === null)
    return null
  if (typeof value === 'number' && Number.isFinite(value))
    return value < 1e12 ? value * 1000 : value
  const text = value.trim()
  if (!text)
    return null
  if (/^\d+$/.test(text)) {
    const n = Number(text)
    if (!Number.isFinite(n))
      return null
    return n < 1e12 ? n * 1000 : n
  }
  const time = dayjs(text)
  return time.isValid() ? time.valueOf() : null
}

function formatTaskTime(value: string | number | null | undefined) {
  const timestamp = toTimestamp(value)
  if (timestamp === null)
    return ''
  return dayjs(timestamp).format('YYYY-MM-DD HH:mm')
}

watch(
  () => props.task,
  task => {
    if (!task)
      return
    form.taskId = task.id
    form.displayName = task.displayName ?? ''
    form.notifyOnEmpty = !!task.notifyOnEmpty
    form.startTimeText = formatTaskTime(task.startTime)
    form.endTimeText = formatTaskTime(task.endTime)
  },
  { immediate: true }
)

function handleClose() {
  visible.value = false
  emit('closed')
}

function handleConfirm() {
  const displayName = form.displayName.trim()
  if (!displayName) {
    toast.warning({
      msg: $t('valueClaw.taskName'),
      duration: 1600,
      direction: 'vertical'
    })
    return
  }

  const startTime = toTimestamp(form.startTimeText)
  const endTime = toTimestamp(form.endTimeText)
  if (!endTime) {
    toast.warning({
      msg: $t('valueClaw.endTime'),
      duration: 1600,
      direction: 'vertical'
    })
    return
  }

  emit('submit', {
    taskId: form.taskId,
    displayName,
    notifyOnEmpty: form.notifyOnEmpty,
    startTime,
    endTime
  })
}
</script>

<template>
  <wd-popup v-model="visible" position="center" :z-index="130" @close="handleClose">
    <view class="task-edit-modal bg-bg-50 p-32rpx w-640rpx max-w-85vw">
      <view class="text-body-3b color-text-950">
        {{ $t('valueClaw.editTask') }}
      </view>

      <view v-if="loading" class="task-edit-loading">
        <wd-loading />
      </view>
      <view v-else class="task-edit-form">
        <view class="task-edit-field">
          <text class="task-edit-label">
            {{ $t('valueClaw.taskName') }}
          </text>
          <wd-input
            v-model="form.displayName"
            clearable
            no-border
            :maxlength="255"
            class="task-edit-input"
          />
        </view>

        <view class="task-edit-field task-edit-field--inline">
          <text class="task-edit-label">
            {{ $t('valueClaw.notifyOnEmpty') }}
          </text>
          <wd-switch
            :model-value="form.notifyOnEmpty"
            size="small"
            @change="form.notifyOnEmpty = typeof $event === 'boolean' ? $event : !!$event.value"
          />
        </view>

        <view class="task-edit-field">
          <text class="task-edit-label">
            {{ $t('valueClaw.startTime') }}
          </text>
          <wd-input
            v-model="form.startTimeText"
            clearable
            no-border
            placeholder="YYYY-MM-DD HH:mm"
            class="task-edit-input"
          />
        </view>

        <view class="task-edit-field">
          <text class="task-edit-label">
            {{ $t('valueClaw.endTime') }}
          </text>
          <wd-input
            v-model="form.endTimeText"
            clearable
            no-border
            placeholder="YYYY-MM-DD HH:mm"
            class="task-edit-input"
          />
        </view>
      </view>

      <view class="mt-32rpx flex gap-24rpx">
        <wd-button class="flex-1" variant="plain" size="large" type="info" @click="handleClose">
          {{ $t('common.cancel') }}
        </wd-button>
        <wd-button class="flex-1" size="large" :loading="submitting" @click="handleConfirm">
          {{ $t('common.confirm') }}
        </wd-button>
      </view>
    </view>
  </wd-popup>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.task-edit-modal {
  box-sizing: border-box;
}

.task-edit-loading {
  min-height: 360rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.task-edit-form {
  margin-top: 32rpx;
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.task-edit-field {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.task-edit-field--inline {
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
}

.task-edit-label {
  .text-caption-1();
  color: var(--v-text-700);
}

.task-edit-input {
  min-height: 80rpx;
  padding: 0 24rpx;
  border: 1px solid var(--v-border-200);
  background: var(--v-bg-000);
}
</style>
