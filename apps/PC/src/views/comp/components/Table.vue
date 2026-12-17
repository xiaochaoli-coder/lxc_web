<script setup lang="ts">
import { ref, watch } from 'vue'

const activeRowType = ref('single')
const hover = ref(false)

const tableData = getTableData()
const columns = [
  { colKey: 'applicant', title: '申请人', width: '100' },
  { colKey: 'channel', title: '签署方式' },
  { colKey: 'detail.email', title: '邮箱地址', ellipsis: true },
  { colKey: 'createTime', title: '申请时间' }
]

function onActiveChange(highlightRowKeys, ctx) {
  console.log(highlightRowKeys, ctx)
}

watch([activeRowType], ([activeRowType]) => {
  if (!activeRowType) {
    hover.value = true
  }
})

function getTableData(total = 5) {
  const data = []
  for (let i = 0; i < total; i++) {
    data.push({
      key: i + 1,
      applicant: ['贾明', '张三', '王芳'][i % 3],
      status: i % 3,
      channel: ['电子签署', '纸质签署', '纸质签署'][i % 3],
      detail: {
        email: ['w.cezkdudy@lhll.au', 'r.nmgw@peurezgn.sl', 'p.cumx@rampblpa.ru'][i % 3]
      },
      matters: ['宣传物料制作费用', 'algolia 服务报销', '相关周边制作费', '激励奖品快递费'][i % 4],
      time: [2, 3, 1, 4][i % 4],
      createTime: ['2022-01-01', '2022-02-01', '2022-03-01', '2022-04-01', '2022-05-01'][i % 4]
    })
  }
  return data
}
</script>

<template>
  <div class="flex flex-col gap-16px max-wdith-600px">
    <div>
      <div class="text-body-1b">
        尺寸
      </div>
      <t-space direction="vertical" class="p-y-16px">
        <t-table row-key="key" :data="tableData" :columns="columns" :active-row-type="activeRowType" :hover="hover" lazy-load @active-change="onActiveChange" />
        <t-table
          row-key="key"
          :data="tableData"
          :columns="columns"
          :active-row-type="activeRowType"
          lazy-load
          size="small"
          @active-change="onActiveChange"
        />
      </t-space>
    </div>
    <div>
      <div class="text-body-1b">
        斑马纹
      </div>
      <t-space direction="vertical" class="p-y-16px">
        <t-table
          row-key="key"
          :data="tableData"
          :columns="columns"
          :active-row-type="activeRowType"
          stripe
          lazy-load
          @active-change="onActiveChange"
        />
      </t-space>
    </div>
    <div>
      <div class="text-body-1b">
        Hover
      </div>
      <t-space direction="vertical" class="p-y-16px">
        <t-table
          row-key="key"
          :data="tableData"
          :columns="columns"
          :active-row-type="activeRowType"
          stripe
          lazy-load
          hover
          @active-change="onActiveChange"
        />
      </t-space>
    </div>
  </div>
</template>

<style scoped></style>
