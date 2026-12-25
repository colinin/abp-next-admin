<script setup lang="ts">
import { computed, ref } from 'vue'
import { useToast } from '@wot-ui/ui'
import AbpTabPage from '@/components/AbpTabPage.vue'

type TodoPriority = 'high' | 'medium' | 'low'
type TodoFilter = 'all' | 'open' | 'done'
type PriorityTagType = 'danger' | 'warning' | 'default'

interface TodoItem {
  readonly id: number
  readonly title: string
  readonly note: string
  readonly due: string
  readonly tag: string
  readonly priority: TodoPriority
  done: boolean
}

const seedTodos: readonly TodoItem[] = [
  {
    id: 1,
    title: '梳理 core 服务的注册链路',
    note: 'Session → Config → Localization 的依赖顺序',
    due: '今天 10:30',
    tag: 'core',
    priority: 'high',
    done: true,
  },
  {
    id: 2,
    title: '补齐已移植能力的单测',
    note: '覆盖配置、权限、本地化与多租户',
    due: '今天 14:00',
    tag: 'test',
    priority: 'high',
    done: false,
  },
  {
    id: 3,
    title: '检查三端 tabBar 图标',
    note: 'H5 / App / 微信小程序的实际显示效果',
    due: '今天 17:30',
    tag: 'app',
    priority: 'medium',
    done: false,
  },
  {
    id: 4,
    title: '整理发布前的环境变量',
    note: '确认 API 地址、AppID 与生产标记',
    due: '明天 09:00',
    tag: 'release',
    priority: 'medium',
    done: false,
  },
  {
    id: 5,
    title: '回顾 App.ku.vue 全局挂载',
    note: '确认 KuRootView 外层状态的常驻表现',
    due: '本周五',
    tag: 'ui',
    priority: 'low',
    done: true,
  },
]

const filterOptions = [{ value: 'all' }, { value: 'open' }, { value: 'done' }]
const toast = useToast()
const todos = ref<TodoItem[]>(seedTodos.map((todo) => ({ ...todo })))
const activeFilter = ref<TodoFilter>('all')

const total = computed(() => todos.value.length)
const completed = computed(() => todos.value.filter((todo) => todo.done).length)
const openCount = computed(() => total.value - completed.value)
const progress = computed(() =>
  total.value === 0 ? 0 : Math.round((completed.value / total.value) * 100),
)
const visibleTodos = computed(() => {
  if (activeFilter.value === 'open') {
    return todos.value.filter((todo) => !todo.done)
  }
  if (activeFilter.value === 'done') {
    return todos.value.filter((todo) => todo.done)
  }
  return todos.value
})

function filterLabel(value: string | number): string {
  const key = String(value)
  if (key === 'open') return '进行中'
  if (key === 'done') return '已完成'
  return '全部'
}

function countByFilter(value: string | number): number {
  const key = String(value)
  if (key === 'open') return openCount.value
  if (key === 'done') return completed.value
  return total.value
}

function onFilterChange(event: { value: string | number }): void {
  const next = String(event.value)
  if (next === 'all' || next === 'open' || next === 'done') {
    activeFilter.value = next
  }
}

function priorityLabel(priority: TodoPriority): string {
  if (priority === 'high') return '高优先'
  if (priority === 'medium') return '中优先'
  return '低优先'
}

function priorityTag(priority: TodoPriority): PriorityTagType {
  if (priority === 'high') return 'danger'
  if (priority === 'medium') return 'warning'
  return 'default'
}

function setTodoDone(todo: TodoItem, value: string | number | boolean): void {
  const done = Boolean(value)
  if (todo.done === done) return
  todo.done = done
  if (done) {
    toast.success({ msg: `已完成：${todo.title}`, duration: 1600 })
  } else {
    toast.info({ msg: '已恢复为待办', duration: 1400 })
  }
}

function resetTodos(): void {
  todos.value = seedTodos.map((todo) => ({ ...todo }))
  activeFilter.value = 'all'
  toast.success({ msg: '已恢复示例待办', duration: 1500 })
}
</script>

<template>
  <AbpTabPage
    eyebrow="TODAY / TODO"
    title="待办清单"
    lead="把要做的事，一条条落地。勾选复选框即可切换完成状态。"
  >
    <view
      class="rounded-3xl bg-gradient-to-br from-brand-forest to-brand-deep p-5 text-white shadow-xl"
    >
      <view class="flex items-end justify-between gap-4">
        <view class="flex flex-col">
          <text class="font-mono text-[11px] tracking-widest text-[#a9d8c9]">完成进度</text>
          <text class="mt-1 font-mono text-[46px] font-extrabold leading-none text-gold">
            {{ progress }}%
          </text>
        </view>
        <view class="flex flex-col items-end pb-1">
          <text class="font-mono text-lg font-bold leading-tight text-white">
            {{ completed }} / {{ total }}
          </text>
          <text class="mt-1 text-xs text-white/55">已完成</text>
        </view>
      </view>
      <wd-progress :percentage="progress" :hide-text="true" color="#f4dc8a" custom-class="!mt-4" />
      <view class="mt-3 flex items-center justify-between gap-3 text-xs text-white/70">
        <text>还有 {{ openCount }} 项待完成</text>
        <text class="font-mono text-[10px] tracking-wider text-white/35">KEEP THE RHYTHM</text>
      </view>
    </view>

    <view class="mt-4">
      <wd-segmented
        :value="activeFilter"
        :options="filterOptions"
        custom-class="!bg-[#e8e5dc]"
        @change="onFilterChange"
      >
        <template #label="{ option }">
          <text class="text-[13px] font-bold">
            {{ filterLabel(option.value) }} · {{ countByFilter(option.value) }}
          </text>
        </template>
      </wd-segmented>
    </view>

    <view v-if="visibleTodos.length > 0" class="mt-4 flex flex-col gap-3">
      <wd-card
        v-for="todo in visibleTodos"
        :key="todo.id"
        custom-class="!mx-0 !my-0 !rounded-3xl"
        :custom-content-class="todo.done ? '!p-4 !opacity-70' : '!p-4'"
      >
        <view class="flex items-start gap-3">
          <view class="pt-0.5">
            <wd-checkbox
              :model-value="todo.done"
              shape="circle"
              checked-color="#146c5b"
              @update:model-value="setTodoDone(todo, $event)"
            />
          </view>
          <view class="min-w-0 flex-1">
            <text
              class="block text-[15px] font-bold leading-snug"
              :class="todo.done ? 'text-muted line-through' : 'text-ink'"
            >
              {{ todo.title }}
            </text>
            <text class="mt-1 block text-xs leading-relaxed text-muted">{{ todo.note }}</text>
            <view class="mt-3 flex flex-wrap items-center gap-2">
              <wd-tag :type="priorityTag(todo.priority)" variant="light" round size="small">
                {{ priorityLabel(todo.priority) }}
              </wd-tag>
              <wd-tag type="default" variant="light" round size="small">
                {{ todo.tag }}
              </wd-tag>
              <text class="ml-auto font-mono text-[11px] text-muted">{{ todo.due }}</text>
            </view>
          </view>
        </view>
      </wd-card>
    </view>

    <view v-else class="mt-4 rounded-3xl bg-card px-4 py-4 shadow">
      <wd-empty :icon-size="72" tip="这里暂时没有待办">
        <template #bottom>
          <text class="block text-center text-xs text-muted">
            切换筛选条件，或恢复示例数据继续体验。
          </text>
        </template>
      </wd-empty>
    </view>

    <view class="mt-4">
      <wd-button type="primary" round block icon="refresh" @click="resetTodos">
        重置示例待办
      </wd-button>
    </view>

    <wd-toast />
  </AbpTabPage>
</template>
