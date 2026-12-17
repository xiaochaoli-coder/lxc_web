<script setup lang="ts">
interface Props {
  id: string | number
}

const props = defineProps<Props>()

const cost = ref<string | number>(0)

onMounted(() => {
  setTimeout(() => {
    cost.value = props.id
  }, 5000)
})
</script>

<template>
  <span>
    {{ cost }}
  </span>
</template>

<style scoped lang="less">

</style>
