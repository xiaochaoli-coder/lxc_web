<script setup lang="ts">
import type { ValueClawScheduleTask } from '@valulu/api/valueClaw'

interface ScheduleTaskUpdatePayload {
  taskId: string
  displayName: string
  notifyOnEmpty: boolean
  startTime?: number
  endTime?: number
}

interface Props {
  task: ValueClawScheduleTask | null
  loading?: boolean
  submitting?: boolean
  overlayZIndex: number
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

const form = reactive<ScheduleTaskUpdatePayload>({
  taskId: '',
  displayName: '',
  notifyOnEmpty: false,
  startTime: undefined,
  endTime: undefined
})

function toTimestampMillis(value: ValueClawScheduleTask['startTime']) {
  if (value === null || value === undefined || value === '')
    return undefined
  const time = new Date(value).getTime()
  return Number.isFinite(time) ? time : undefined
}

watch(
  () => props.task,
  task => {
    if (!task)
      return
    form.taskId = task.id
    form.displayName = task.displayName ?? ''
    form.notifyOnEmpty = !!task.notifyOnEmpty
    form.startTime = toTimestampMillis(task.startTime)
    form.endTime = toTimestampMillis(task.endTime)
  },
  { immediate: true }
)

function handleClose() {
  visible.value = false
  emit('closed')
}

function handleConfirm() {
  emit('submit', {
    taskId: form.taskId,
    displayName: form.displayName.trim(),
    notifyOnEmpty: form.notifyOnEmpty,
    startTime: form.startTime,
    endTime: form.endTime
  })
}
</script>

<template>
  <t-dialog
    v-model:visible="visible"
    :header="$t('valueClaw.editTask')"
    width="480px"
    placement="center"
    :z-index="overlayZIndex"
    :confirm-btn="$t('common.confirm')"
    :cancel-btn="$t('common.cancel')"
    :confirm-loading="submitting"
    attach="body"
    destroy-on-close
    @close="handleClose"
    @confirm="handleConfirm"
  >
    <div class="task-edit-dialog">
      <div v-if="loading" class="task-edit-dialog__loading">
        <t-loading size="small" />
      </div>
      <div v-else class="task-edit-dialog__form">
        <div class="task-edit-dialog__field">
          <span class="task-edit-dialog__label">{{ $t('valueClaw.taskName') }}</span>
          <t-input v-model="form.displayName" :maxlength="255" />
        </div>
        <div class="task-edit-dialog__field task-edit-dialog__field--inline">
          <span class="task-edit-dialog__label">{{ $t('valueClaw.notifyOnEmpty') }}</span>
          <t-switch v-model="form.notifyOnEmpty" size="small" />
        </div>
        <div class="task-edit-dialog__field">
          <span class="task-edit-dialog__label">{{ $t('valueClaw.startTime') }}</span>
          <t-date-picker
            v-model="form.startTime"
            enable-time-picker
            format="YYYY-MM-DD HH:mm"
            value-type="time-stamp"
          />
        </div>
        <div class="task-edit-dialog__field">
          <span class="task-edit-dialog__label">{{ $t('valueClaw.endTime') }}</span>
          <t-date-picker
            v-model="form.endTime"
            enable-time-picker
            format="YYYY-MM-DD HH:mm"
            value-type="time-stamp"
          />
        </div>
      </div>
    </div>
  </t-dialog>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.task-edit-dialog {
  min-height: 240px;

  &__loading {
    min-height: 240px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__form {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  &__field {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  &__field--inline {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }

  &__label {
    .text-caption-1();
    color: var(--v-text-700);
  }
}
</style>
