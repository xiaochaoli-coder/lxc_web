<script setup lang="ts">

</script>

<template>
  <div class="flex flex-col gap-16px">
    <div>
      <div class="text-body-1b">
        尺寸
      </div>
      <div class="p-y-16px flex items-center gap-16px">
        <t-button size="small">
          小号
        </t-button>
        <t-button>默认</t-button>
        <t-button size="large">
          大号
        </t-button>
      </div>
    </div>
    <div>
      <div class="text-body-1b">
        类型
      </div>
      <div class="p-y-16px flex items-center gap-16px">
        <t-button theme="default" variant="base">
          填充按钮
        </t-button>
        <t-button theme="default" variant="outline">
          描边按钮
        </t-button>
        <t-button theme="default" variant="text">
          文字按钮
        </t-button>
      </div>
      <div class="p-y-16px flex items-center gap-16px">
        <t-button variant="base">
          填充按钮
        </t-button>
        <t-button theme="primary" variant="outline">
          描边按钮
        </t-button>
        <t-button theme="primary" variant="text">
          文字按钮
        </t-button>
      </div>
    </div>
    <div>
      <div class="text-body-1b">
        禁用
      </div>
      <div class="p-y-16px flex items-center gap-16px">
        <t-button theme="default" variant="base" disabled>
          填充按钮
        </t-button>
        <t-button theme="default" variant="outline" disabled>
          描边按钮
        </t-button>
        <t-button theme="default" variant="text" disabled>
          文字按钮
        </t-button>
      </div>
      <div class="p-y-16px flex items-center gap-16px">
        <t-button variant="base" disabled>
          填充按钮
        </t-button>
        <t-button theme="primary" variant="outline" disabled>
          描边按钮
        </t-button>
        <t-button theme="primary" variant="text" disabled>
          文字按钮
        </t-button>
      </div>
    </div>
  </div>
</template>

<style scoped>

</style>
