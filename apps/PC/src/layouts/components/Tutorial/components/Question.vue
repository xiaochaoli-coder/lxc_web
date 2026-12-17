<script lang="ts" setup>
interface Props {
  title?: string
  subTitle?: string
  answers?: Array<string>
  showNext?: boolean // todo
}

const props = withDefaults(defineProps<Props>(), {
  answers: () => []
})

const emit = defineEmits<{
  next: []
}>()

function handleNext() {
  emit('next')
}
</script>

<template>
  <div class="question">
    <div class="text-headline-4 color-[var(--v-neutral-950)]">
      {{ props.title }}
    </div>
    <div class="mt-16px text-body-2 color-[var(--v-neutral-500)]">
      {{ props.subTitle }}
    </div>
    <div class="mt-64px max-w-600px">
      <div v-for="item in props.answers" :key="item" class="item" @click="handleNext">
        {{ item }}
      </div>
      <!--      <div class="mt-16px flex flex-row-reverse"> -->
      <!--        <t-button @click="handleNext">下一题</t-button> -->
      <!--      </div> -->
    </div>
  </div>
</template>

<style lang="less" scoped>
@import '@valulu/style/mixins.less';

.question {
  .item {
    margin-top: 16px;
    border: 1px solid var(--v-neutral-200);
    background: var(--v-neutral-0);
    padding: calc(10px - 1px) 12px;
    display: flex;
    align-items: center;
    color: var(--v-neutral-950);
    .text-body-2();
    cursor: pointer;
    transition: all 0.3s;

    &:first-child {
      margin-top: 0;
    }

    &:hover {
      background: var(--v-primitive-brand-primary-50);
    }

    &:active {
      background: var(--v-primitive-brand-primary-500);
      color: var(--v-neutral-0);
    }
  }
}
</style>
