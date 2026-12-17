<script setup lang="ts">
import Button from './components/Button.vue'
import Checkbox from './components/Checkbox.vue'
import CoinSelect from './components/CoinSelect.vue'
import Confirm from './components/Confirm.vue'
import DatePicker from './components/DatePicker.vue'
import Input from './components/Input.vue'
import Pagination from './components/Pagination.vue'
import Progress from './components/Progress.vue'
import Radio from './components/Radio.vue'
import Skeleton from './components/Skeleton.vue'
import Switch from './components/Switch.vue'
import Table from './components/Table.vue'
import Timeline from './components/Timeline.vue'
import TradingView from './components/TradingView.vue'

const value = ref('button')
</script>

<template>
  <div class="flex bg-bg-000">
    <t-menu v-model="value" style="min-height: 100vh">
      <t-menu-item value="button">
        按钮
      </t-menu-item>
      <t-menu-item value="input">
        输入框
      </t-menu-item>
      <t-menu-item value="switch">
        开关
      </t-menu-item>
      <t-menu-item value="checkbox">
        复选框
      </t-menu-item>
      <t-menu-item value="radio">
        单选框
      </t-menu-item>
      <t-menu-item value="progress">
        进度条
      </t-menu-item>
      <t-menu-item value="pagination">
        分页
      </t-menu-item>
      <t-menu-item value="date-picker">
        日期选择器
      </t-menu-item>
      <t-menu-item value="table">
        表格
      </t-menu-item>
      <t-menu-item value="confirm">
        确认框
      </t-menu-item>
      <t-menu-item value="skeleton">
        骨架屏
      </t-menu-item>
      <t-menu-item value="coin-select">
        币种选择器
      </t-menu-item>
      <t-menu-item value="trading-view">
        TradingView
      </t-menu-item>
      <t-menu-item value="timeline">
        时间线
      </t-menu-item>
    </t-menu>

    <div class="p-16px flex-1">
      <Button v-if="value === 'button'" />
      <Input v-if="value === 'input'" />
      <Switch v-if="value === 'switch'" />
      <Checkbox v-if="value === 'checkbox'" />
      <Radio v-if="value === 'radio'" />
      <Progress v-if="value === 'progress'" />
      <Pagination v-if="value === 'pagination'" />
      <DatePicker v-if="value === 'date-picker'" />
      <Table v-if="value === 'table'" />
      <Confirm v-if="value === 'confirm'" />
      <Skeleton v-if="value === 'skeleton'" />
      <CoinSelect v-if="value === 'coin-select'" />
      <TradingView v-if="value === 'trading-view'" />
      <Timeline v-if="value === 'timeline'" />
    </div>
  </div>
</template>

<style scoped lang="less"></style>
