<script lang="ts" setup>
import { api_list } from '@valulu/api/openApp'
import { useRequest } from 'alova/client'
import Empty from '@/components/Empty'
import ScrollView from '@/components/ScrollView'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app.ts'
import { useUserStore } from '@/stores/user.ts'
import { $t } from '@/utils'
import Item from './components/Item.vue'

const userStore = useUserStore()

const { loading, data, send } = useRequest(api_list, {
  initialData: () => [],
  middleware: (context, next) => {
    if (!userStore.isLogin) return
    next()
  }
})

const CreatProjectDialog = defineAsyncComponent(() => import('../components/CreatProjectDialog.vue'))
const creatProjectDialogRef = useTemplateRef<InstanceType<typeof CreatProjectDialog>>('creatProjectDialog')

function openDialog() {
  creatProjectDialogRef.value?.open()
}

const appStore = useAppStore()
</script>

<template>
  <div class="project">
    <div class="flex flex-items-center flex-justify-between">
      <div class="text-body-3b color-text-950">
        {{ $t('devPortal.logProject') }}
      </div>
      <t-button theme="primary" @click="openDialog">
        <div class="flex flex-items-center gap-8px">
          <SvgIcon :color="appStore.semanticColor.icon['static-0']" icon="Add1" />
          <div>{{ $t('devPortal.createNewProject') }}</div>
        </div>
      </t-button>
    </div>
    <ScrollView class="mt-20px">
      <div v-if="data.length || loading" class="list">
        <Item
          v-for="item in data"
          :key="item.apiKey"
          :data="item"
          @success="send"
        />
      </div>
      <Empty v-else />
    </ScrollView>
    <CreatProjectDialog ref="creatProjectDialog" @success="send" />
  </div>
</template>

<style lang="less" scoped>
.project {
  height: 100%;
  overflow: hidden;

  .scroll-view {
    margin-top: 20px;
    height: calc(100% - 36px - 20px);
  }

  .list {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 20px;
  }
}

.xs,
.sm {
  .project {
    .list {
      grid-template-columns: repeat(1, 1fr);
    }
  }
}
</style>
