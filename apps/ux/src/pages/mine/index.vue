<script setup lang="ts">
import { computed } from 'vue'
import { useToast } from '@wot-ui/ui'
import { ABP_ENVIRONMENT, ABP_SESSION_STATE } from '@abp/core'
import AbpTabPage from '@/components/AbpTabPage.vue'
import { abpApp } from '@/kernel'

interface StackItem {
  readonly name: string
  readonly role: string
  readonly version: string
  readonly badge: string
}

interface RuntimeRow {
  readonly label: string
  readonly value: string
}

const stackItems: readonly StackItem[] = [
  { name: 'tsyringe', role: '依赖注入', version: '4.10.0', badge: 'DI' },
  { name: 'Alova', role: '网络请求', version: '3.5.5', badge: 'HTTP' },
  { name: 'Wot UI', role: '组件库', version: '2.5.1', badge: 'UI' },
  { name: 'UnoCSS', role: '原子化 CSS', version: '66.0.0', badge: 'CSS' },
]

const platform = detectPlatform()
const toast = useToast()
const environment = abpApp.resolve(ABP_ENVIRONMENT)
const session = abpApp.resolve(ABP_SESSION_STATE)

const runtimeRows = computed<readonly RuntimeRow[]>(() => {
  const env = environment.snapshot
  return [
    { label: 'application.name', value: env.application.name || 'ABP' },
    { label: 'mode', value: env.production ? 'production' : 'development' },
    { label: 'platform', value: platform },
    { label: 'api.default', value: env.apis.default.url || '未配置' },
  ]
})

function stackMeta(item: StackItem): string {
  return `${item.version} · ${item.badge}`
}

function checkEnvironment(): void {
  const env = environment.snapshot
  toast.success({
    msg: `${env.application.name || 'ABP'} · ${env.production ? 'production' : 'development'} · ${platform}`,
    duration: 1800,
  })
}

function clearSession(): void {
  session.clear()
  toast.success({ msg: '已清除本地会话（abpSession）', duration: 1600 })
}

function showAbout(): void {
  toast.info({ msg: 'ABP · @abp/core 0.1.0 · uni-app', duration: 1800 })
}

function detectPlatform(): string {
  let label = 'uni-app'
  // #ifdef H5
  label = 'H5'
  // #endif
  // #ifdef APP-PLUS
  label = 'App'
  // #endif
  // #ifdef MP-WEIXIN
  label = '微信小程序'
  // #endif
  return label
}
</script>

<template>
  <AbpTabPage
    eyebrow="PROFILE / WORKSPACE"
    title="我的"
    lead="你的工作台、技术栈与当前运行环境，集中在这里。"
  >
    <view
      class="rounded-3xl bg-gradient-to-br from-brand-forest via-brand-dark to-brand-deep p-5 text-white shadow-xl"
    >
      <view class="flex items-center gap-3">
        <wd-avatar
          text="AB"
          :size="56"
          shape="square"
          bg-color="rgba(244, 220, 138, 0.14)"
          color="#f4dc8a"
        />
        <view class="flex min-w-0 flex-1 flex-col">
          <text class="text-xl font-extrabold leading-tight text-white">ABP 开发者</text>
          <text class="mt-1 font-mono text-[11px] leading-snug text-white/55">
            @abp/core · maintainer
          </text>
        </view>
        <wd-tag type="success" variant="dark" round>在线</wd-tag>
      </view>
    </view>

    <wd-grid :column="3" border :gutter="0" custom-class="!mt-3 !rounded-3xl !overflow-hidden">
      <wd-grid-item>
        <view class="flex flex-col items-center py-1">
          <text class="font-mono text-2xl font-extrabold text-brand">04</text>
          <text class="mt-1 text-xs text-muted">页面入口</text>
        </view>
      </wd-grid-item>
      <wd-grid-item>
        <view class="flex flex-col items-center py-1">
          <text class="font-mono text-2xl font-extrabold text-brand">17</text>
          <text class="mt-1 text-xs text-muted">核心服务</text>
        </view>
      </wd-grid-item>
      <wd-grid-item>
        <view class="flex flex-col items-center py-1">
          <text class="font-mono text-2xl font-extrabold text-brand">03</text>
          <text class="mt-1 text-xs text-muted">运行平台</text>
        </view>
      </wd-grid-item>
    </wd-grid>

    <wd-cell-group
      title="运行栈"
      insert
      :border="false"
      custom-class="!mx-0 !mt-4 !rounded-3xl !overflow-hidden"
    >
      <wd-cell
        v-for="item in stackItems"
        :key="item.name"
        :title="item.name"
        :label="item.role"
        :value="stackMeta(item)"
      />
    </wd-cell-group>

    <wd-cell-group
      title="当前运行环境"
      insert
      :border="false"
      custom-class="!mx-0 !mt-4 !rounded-3xl !overflow-hidden"
    >
      <wd-cell v-for="row in runtimeRows" :key="row.label" :title="row.label" :value="row.value" />
    </wd-cell-group>

    <view class="mt-3">
      <wd-button type="primary" round block icon="refresh" @click="checkEnvironment">
        环境自检
      </wd-button>
    </view>

    <wd-cell-group
      title="快捷操作"
      insert
      :border="false"
      custom-class="!mx-0 !mt-4 !rounded-3xl !overflow-hidden"
    >
      <wd-cell
        title="关于 ABP"
        label="@abp/core 0.1.0 · uni-app monorepo"
        is-link
        clickable
        @click="showAbout"
      />
      <wd-cell
        title="清除本地会话"
        label="移除 abpSession 中的语言与租户状态"
        is-link
        clickable
        @click="clearSession"
      />
    </wd-cell-group>

    <wd-toast />
  </AbpTabPage>
</template>
