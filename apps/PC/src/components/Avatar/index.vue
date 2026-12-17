<script setup lang="tsx">
const props = defineProps<{
  size: string | number
  image?: string
}>()

const defaultAvatar = new URL('@/assets/images/common/avatar.svg', import.meta.url).href

const imageProps = {
  loading: () => <img class="w-100% h-100%" src={defaultAvatar} alt="" />,
  error: () => <img class="w-100% h-100%" src={defaultAvatar} alt="" />
}

const size = computed(() => {
  if (typeof props.size === 'number' || /^\d*$/.test(props.size)) {
    return `${props.size}px`
  } else {
    return props.size
  }
})
</script>

<template>
  <t-avatar :image="image || defaultAvatar" v-bind="$attrs" :image-props="imageProps" :size="size" />
</template>

<style scoped lang="less"></style>
