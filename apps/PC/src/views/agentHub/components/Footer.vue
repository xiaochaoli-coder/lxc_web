<script lang="ts" setup>
import Page from '@/components/Page'
import { useDirectives } from '@/hooks/useDirectives.ts'
import { $t } from '@/utils'

const { vSlideIn } = useDirectives()
</script>

<template>
  <Page safe-area-height="64">
    <div v-slide-in class="footer">
      <div class="title text-center color-text-brand-1">
        {{ $t('agentHub.footerTitle') }}
      </div>
      <div class="intro text-center color-text-950">
        {{ $t('agentHub.footerIntro') }}
      </div>
      <!--      <t-button size="large"> -->
      <!--        联系我们 -->
      <!--      </t-button> -->
    </div>
  </Page>
</template>

<style lang="less" scoped>
@import '@valulu/style/mixins.less';

.footer {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 48px;
  padding-bottom: 64px;
}

.xl,
.lg {
  .footer {
    gap: 48px;

    .title {
      .text-hero();
    }

    .intro {
      .text-headline-3();
    }
  }
}

.md {
  .footer {
    gap: 48px;

    .title {
      .text-headline-1();
    }

    .intro {
      .text-headline-4();
    }
  }
}

.sm {
  .footer {
    gap: 48px;

    .title {
      .text-headline-2();
    }

    .intro {
      .text-body-1b();
    }
  }
}
</style>
