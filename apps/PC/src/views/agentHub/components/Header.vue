<script setup lang="ts">
interface Props {
  title?: string
  intro?: string
}

const props = defineProps<Props>()
</script>

<template>
  <div>
    <div v-if="props.title" class="color-text-brand-1 text-center title">
      {{ props.title }}
    </div>
    <div v-if="props.intro" class="color-text-950 text-center intro">
      {{ props.intro }}
    </div>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.xl,
.lg {
  .title {
    .text-headline-2();
  }

  .intro {
    margin-top: 16px;
    .text-body-1();
  }
}

.md {
  .title {
    .text-headline-3();
  }

  .intro {
    margin-top: 16px;
    .text-body-1();
  }
}

.sm {
  .title {
    .text-headline-4();
  }

  .intro {
    margin-top: 8px;
    .text-body-3();
  }
}
</style>
