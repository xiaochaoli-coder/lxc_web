<script setup lang="ts">
interface Props {
  nodes: string
}

const props = defineProps<Props>()
</script>

<template>
  <rich-text :nodes="props.nodes" v-bind="$attrs" />
</template>
