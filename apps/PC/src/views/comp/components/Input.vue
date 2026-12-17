<script setup lang="ts">

</script>

<template>
  <div class="flex flex-col gap-16px max-wdith-600px">
    <div>
      <div class="text-body-1b">
        尺寸
      </div>
      <t-space direction="vertical" class="p-y-16px">
        <t-input size="large" placeholder="请输入内容" />
        <t-input placeholder="请输入内容" />
        <t-input size="small" placeholder="请输入内容" />
      </t-space>
    </div>
    <div>
      <div class="text-body-1b">
        图标
      </div>
      <div class="p-y-16px">
        <t-input default-value="520 TDesign">
          <template #prefixIcon>
            X
          </template>
          <template #suffixIcon>
            <lock-on-icon />
          </template>
        </t-input>
      </div>
    </div>
    <div>
      <div class="text-body-1b">
        状态
      </div>
      <t-space direction="vertical" class="p-y-16px">
        <t-input placeholder="请输入内容" default-value="默认" />
        <t-input placeholder="请输入内容" default-value="禁用" disabled />
        <t-input status="success" default-value="成功状态" />
        <t-input status="error" default-value="错误状态" />
      </t-space>
    </div>
  </div>
</template>

<style scoped>

</style>
