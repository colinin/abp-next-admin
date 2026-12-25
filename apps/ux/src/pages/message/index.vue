<script setup lang="ts">
import { computed, ref } from 'vue'
import { useToast } from '@wot-ui/ui'
import AbpTabPage from '@/components/AbpTabPage.vue'

type MessageFilter = 'all' | 'unread'
type MessageTagType = 'primary' | 'success' | 'warning' | 'default' | 'lightblue'

interface MessageItem {
  readonly id: number
  readonly badge: string
  readonly category: string
  readonly title: string
  readonly excerpt: string
  readonly time: string
  readonly tagType: MessageTagType
  readonly accent: string
  readonly tint: string
  unread: boolean
}

const seedMessages: readonly MessageItem[] = [
  {
    id: 1,
    badge: '系',
    category: '系统',
    title: '欢迎使用 ABP uni-app workspace',
    excerpt: '底部导航已接入 4 个页面，H5、App 与微信小程序共用同一份配置。',
    time: '刚刚',
    tagType: 'primary',
    accent: '#146c5b',
    tint: '#e4f2ed',
    unread: true,
  },
  {
    id: 2,
    badge: '更',
    category: '更新',
    title: 'Core 已补齐配置与本地化能力',
    excerpt: 'ConfigState、Permission、Session、Localization、MultiTenancy 等服务已完成移植。',
    time: '10 分钟前',
    tagType: 'warning',
    accent: '#a65d10',
    tint: '#fff1df',
    unread: true,
  },
  {
    id: 3,
    badge: '协',
    category: '协作',
    title: '待办页新增 5 条示例任务',
    excerpt: '可以在「待办」页勾选复选框切换完成状态，并查看整体完成进度。',
    time: '今天 09:20',
    tagType: 'success',
    accent: '#1b7a65',
    tint: '#e4f2ed',
    unread: false,
  },
  {
    id: 4,
    badge: '安',
    category: '安全',
    title: '会话数据已持久化到 uni storage',
    excerpt: '语言与租户会话保存在 abpSession，接入敏感凭证前请继续使用安全存储方案。',
    time: '昨天 18:45',
    tagType: 'lightblue',
    accent: '#315b97',
    tint: '#e9effa',
    unread: false,
  },
]

const filterOptions = [{ value: 'all' }, { value: 'unread' }]
const toast = useToast()
const messages = ref<MessageItem[]>(seedMessages.map((message) => ({ ...message })))
const activeFilter = ref<MessageFilter>('all')

const unreadCount = computed(() => messages.value.filter((message) => message.unread).length)
const visibleMessages = computed(() =>
  activeFilter.value === 'unread'
    ? messages.value.filter((message) => message.unread)
    : messages.value,
)

function filterLabel(value: string | number): string {
  return String(value) === 'unread' ? '未读' : '全部'
}

function countByFilter(value: string | number): number {
  return String(value) === 'unread' ? unreadCount.value : messages.value.length
}

function onFilterChange(event: { value: string | number }): void {
  const next = String(event.value)
  if (next === 'all' || next === 'unread') {
    activeFilter.value = next
  }
}

function openMessage(message: MessageItem): void {
  if (!message.unread) {
    toast.info({ msg: '这条消息已经读过啦', duration: 1300 })
    return
  }
  message.unread = false
  toast.success({ msg: `已读：${message.title}`, duration: 1500 })
}

function markAllRead(): void {
  if (unreadCount.value === 0) {
    toast.info({ msg: '没有未读消息', duration: 1300 })
    return
  }
  for (const message of messages.value) {
    message.unread = false
  }
  toast.success({ msg: '全部消息已标记为已读', duration: 1600 })
}

function restoreMessages(): void {
  messages.value = seedMessages.map((message) => ({ ...message }))
  activeFilter.value = 'all'
  toast.success({ msg: '已恢复示例消息', duration: 1500 })
}
</script>

<template>
  <AbpTabPage
    eyebrow="INBOX / SIGNAL"
    title="消息中心"
    lead="重要动态，不错过任何一条。点击消息即可标记为已读。"
  >
    <view
      class="flex items-end justify-between gap-4 rounded-3xl bg-gradient-to-br from-brand-forest to-brand-deep p-5 text-white shadow-xl"
    >
      <view class="flex min-w-0 flex-col">
        <text class="font-mono text-[11px] tracking-widest text-[#a9d8c9]"> UNREAD MESSAGES </text>
        <view class="mt-1 flex items-baseline gap-2">
          <text class="font-mono text-[52px] font-extrabold leading-none text-gold">
            {{ unreadCount }}
          </text>
          <text class="text-sm font-bold text-white">条未读</text>
        </view>
        <text class="mt-2 text-xs leading-relaxed text-white/65">
          {{ unreadCount > 0 ? '花一分钟，看看最近的更新。' : '所有消息都已读，保持这份清爽。' }}
        </text>
      </view>
      <view
        class="shrink-0 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold leading-none text-white"
        @click="markAllRead"
      >
        全部已读
      </view>
    </view>

    <view class="mt-4 flex items-center gap-3">
      <view class="min-w-0 flex-1">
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
      <text class="shrink-0 text-xs text-muted">共 {{ messages.length }} 条</text>
    </view>

    <view v-if="visibleMessages.length > 0" class="mt-4 flex flex-col gap-3">
      <view v-for="message in visibleMessages" :key="message.id" @click="openMessage(message)">
        <wd-card
          custom-class="!mx-0 !my-0 !rounded-3xl"
          :custom-content-class="message.unread ? '!p-4' : '!p-4 !opacity-80'"
        >
          <view class="flex items-start gap-3">
            <wd-badge is-dot :hidden="!message.unread" type="danger" border>
              <wd-avatar
                :text="message.badge"
                :size="44"
                shape="square"
                :bg-color="message.tint"
                :color="message.accent"
              />
            </wd-badge>
            <view class="min-w-0 flex-1">
              <view class="flex items-start justify-between gap-2">
                <text
                  class="text-[15px] leading-snug"
                  :class="message.unread ? 'font-bold text-ink' : 'font-medium text-muted'"
                >
                  {{ message.title }}
                </text>
                <view class="shrink-0">
                  <wd-tag :type="message.tagType" variant="light" round size="small">
                    {{ message.category }}
                  </wd-tag>
                </view>
              </view>
              <text class="mt-1.5 block text-xs leading-relaxed text-muted">
                {{ message.excerpt }}
              </text>
              <view class="mt-2 flex justify-end">
                <text class="font-mono text-[11px] text-muted">{{ message.time }}</text>
              </view>
            </view>
          </view>
        </wd-card>
      </view>
    </view>

    <view v-else class="mt-4 rounded-3xl bg-card px-4 py-4 shadow">
      <wd-empty :icon-size="72" tip="没有未读消息">
        <template #bottom>
          <text class="block text-center text-xs leading-relaxed text-muted">
            所有消息都已读，可以切换到“全部”回看历史消息。
          </text>
        </template>
      </wd-empty>
    </view>

    <view class="mt-4">
      <wd-button type="primary" round block icon="refresh" @click="restoreMessages">
        恢复示例消息
      </wd-button>
    </view>

    <wd-toast />
  </AbpTabPage>
</template>
