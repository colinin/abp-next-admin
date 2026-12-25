<script setup lang="ts">
import { computed, ref } from 'vue'
import { useToast } from '@wot-ui/ui'
import {
  ABP_CLOCK,
  ABP_ENVIRONMENT,
  ABP_HTTP,
  HttpStatusError,
  container,
  type AbpApplicationConfiguration,
  type AbpCurrentUser,
} from '@abp/core'

interface LayerItem {
  readonly index: string
  readonly tag: string
  readonly title: string
  readonly description: string
}

type NetworkTagType = 'default' | 'primary' | 'success' | 'danger'

const toast = useToast()
const environmentService = container.resolve(ABP_ENVIRONMENT)
const clock = container.resolve(ABP_CLOCK)
const http = container.resolve(ABP_HTTP)
const environment = environmentService.environment$
const apiBaseUrl = environmentService.getApiUrl() || '未配置 VITE_API_DEFAULT_URL'

const resolutionCount = ref(1)
const resolvedAt = ref(clock.now())
const appName = computed(() => environment.value.application.name || 'ABP')
const environmentMode = computed(() =>
  environment.value.production ? 'production' : 'development',
)
const resolvedAtText = computed(() => formatTime(resolvedAt.value))

const networkLoading = ref(false)
const networkError = ref('')
const networkUser = ref<AbpCurrentUser | null>(null)
const networkRequestedAt = ref<Date | null>(null)
const networkStatus = computed(() => {
  if (networkLoading.value) return '请求中'
  if (networkError.value) return '请求失败'
  if (networkUser.value) return '请求成功'
  return '待测试'
})
const networkTagType = computed<NetworkTagType>(() => {
  if (networkLoading.value) return 'primary'
  if (networkError.value) return 'danger'
  if (networkUser.value) return 'success'
  return 'default'
})
const networkHint = computed(() => {
  if (networkLoading.value) return '正在携带访问令牌请求 ABP 后端…'
  if (networkError.value) return '请求失败，请确认 ABP 后端已启动并且接口地址配置正确'
  if (networkRequestedAt.value) return `请求完成 · ${formatTime(networkRequestedAt.value)}`
  return '点击按钮，使用当前 OAuth 会话访问 ABP 后端'
})

const layers: readonly LayerItem[] = [
  {
    index: '01',
    tag: 'models',
    title: '契约先行',
    description: 'Environment、配置、会话、权限与 HTTP 的契约，全部用类型表达。',
  },
  {
    index: '02',
    tag: 'tokens',
    title: '面向 Token 编程',
    description:
      'ABP_CONFIG_STATE、ABP_LOCALIZATION 等标识由 createToken 生成，业务代码只解析契约。',
  },
  {
    index: '03',
    tag: 'services',
    title: '可替换的实现',
    description: '配置、权限、会话、本地化、网络状态、时区与时间等 17 个服务开箱即用。',
  },
  {
    index: '04',
    tag: 'providers',
    title: '用 provider 组合',
    description:
      'defineAbpModule() 声明依赖，provideAbpCore() 注册默认能力，createAbpApp() 收集并完成注册。',
  },
]

const treeLines = [
  '├─ lib/app/         // createAbpApp',
  '├─ lib/clients/     // API 客户端',
  '├─ lib/models/      // 类型契约',
  '├─ lib/tokens/      // 服务标识',
  '├─ lib/services/    // 默认实现',
  '├─ lib/interceptors/ // 拦截器',
  '├─ lib/validators/  // 校验器',
  '└─ lib/providers/   // 模块组装',
] as const

const metrics = [
  { value: '03', label: '跨端平台' },
  { value: '17', label: '核心服务' },
  { value: '02', label: '独立 packages' },
] as const

const platforms = ['H5', 'App', 'MP'] as const

function resolveAgain(): void {
  const nextEnvironmentService = container.resolve(ABP_ENVIRONMENT)
  resolutionCount.value += 1
  resolvedAt.value = clock.now()
  toast.success({
    msg:
      nextEnvironmentService === environmentService
        ? '解析成功：仍是同一个 AbpEnvironmentService 实例'
        : '解析成功：实例已更新',
    duration: 2200,
  })
}

async function requestApplicationConfiguration(): Promise<void> {
  if (networkLoading.value) return

  networkLoading.value = true
  networkError.value = ''
  networkUser.value = null

  try {
    const configuration = await http.get<AbpApplicationConfiguration>(
      '/api/abp/application-configuration',
      {
        params: { includeLocalizationResources: false },
        timeout: 15000,
      },
    )
    networkUser.value = configuration.currentUser ?? { isAuthenticated: false }
  } catch (error) {
    if (error instanceof HttpStatusError) {
      networkError.value = `HTTP ${error.statusCode} · 请求失败`
    } else if (error instanceof Error) {
      networkError.value = error.message
    } else {
      networkError.value = '网络请求失败，请稍后重试'
    }
  } finally {
    networkRequestedAt.value = new Date()
    networkLoading.value = false
  }
}

function padNumber(part: number): string {
  return String(part).padStart(2, '0')
}

function formatTime(value: Date): string {
  return `${value.getFullYear()}-${padNumber(value.getMonth() + 1)}-${padNumber(value.getDate())} ${padNumber(value.getHours())}:${padNumber(value.getMinutes())}:${padNumber(value.getSeconds())}`
}
</script>

<template>
  <view class="relative min-h-screen overflow-hidden bg-paper pb-28 pt-3">
    <view class="relative z-1 mx-auto w-full max-w-[920px] box-border px-4">
      <view class="mb-4 flex items-center justify-between gap-3 px-1">
        <view class="flex min-w-0 items-center gap-3">
          <view
            class="h-[44px] w-[44px] flex shrink-0 items-center justify-center rounded-2xl bg-brand-dark text-[13px] font-extrabold tracking-wide text-gold shadow-lg"
          >
            ABP
          </view>
          <view class="flex min-w-0 flex-col">
            <text class="text-[15px] font-extrabold leading-tight tracking-wider text-ink">
              ABP / UNI-APP
            </text>
            <text class="mt-1 font-mono text-[11px] leading-tight text-muted">
              uni-app workspace
            </text>
          </view>
        </view>
        <view class="flex shrink-0 items-center gap-2 font-mono text-[11px] text-muted">
          <view class="h-1.5 w-1.5 rounded-full bg-[#2f9e7c]" />
          <text>v0.1.0 · 2 packages</text>
        </view>
      </view>

      <view
        class="relative overflow-hidden rounded-[36px] bg-gradient-to-br from-brand-deep via-brand-forest to-[#195a49] p-6 text-white shadow-2xl"
      >
        <view
          class="pointer-events-none absolute -right-10 -top-16 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(244,220,138,0.24)_0%,rgba(244,220,138,0)_68%)]"
        />
        <text
          class="pointer-events-none absolute -bottom-12 right-0 select-none text-[150px] font-black leading-none text-white/5"
        >
          ABP
        </text>

        <view class="relative z-1">
          <view
            class="flex items-center gap-3 font-mono text-[11px] font-semibold tracking-widest text-[#a9d8c9]"
          >
            <view class="h-0.5 w-5 bg-gold" />
            <text>UNI-APP / MONOREPO / CORE</text>
          </view>
          <view class="mt-4">
            <text class="block text-[48px] font-black leading-[1.08] tracking-tight text-white">
              把底座，
            </text>
            <text class="block text-[48px] font-black leading-[1.08] tracking-tight text-gold">
              做稳。
            </text>
          </view>
          <text class="mt-4 block max-w-[520px] text-sm leading-relaxed text-white/75">
            模块、环境与网络请求，收拢进一个可测试、可替换的 core 子包。业务，只管向前。
          </text>
          <view class="mt-5 flex flex-wrap gap-2">
            <view
              v-for="platform in platforms"
              :key="platform"
              class="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-bold text-[#eef8f2]"
            >
              {{ platform }}
            </view>
          </view>
          <view
            class="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4"
          >
            <text class="font-mono text-[10px] tracking-widest text-white/40">CORE PACK</text>
            <text class="font-mono text-sm font-semibold text-gold">@abp/core</text>
          </view>
        </view>
      </view>

      <wd-grid :column="3" border :gutter="0" custom-class="!mt-4 !rounded-3xl !overflow-hidden">
        <wd-grid-item v-for="metric in metrics" :key="metric.label">
          <view class="flex flex-col items-center py-1">
            <text class="font-mono text-2xl font-extrabold leading-tight text-ink">
              {{ metric.value }}
            </text>
            <text class="mt-1 text-xs text-muted">{{ metric.label }}</text>
          </view>
        </wd-grid-item>
      </wd-grid>

      <view class="mt-8 flex flex-wrap items-end justify-between gap-2 px-1">
        <view>
          <text class="block font-mono text-[11px] font-bold tracking-widest text-[#a35b32]">
            CORE PLAYGROUND
          </text>
          <text class="mt-1 block text-3xl font-black leading-tight text-ink">让底座跑起来</text>
        </view>
        <text class="pb-1 text-xs text-muted">所有能力，从组合根解析</text>
      </view>

      <view class="mt-4 flex flex-col gap-4 md:flex-row">
        <view class="min-w-0 flex-1">
          <wd-card custom-class="!mx-0 !my-0 !h-full !rounded-3xl" custom-content-class="!p-5">
            <view class="flex items-center gap-3">
              <view
                class="h-11 w-11 flex shrink-0 items-center justify-center rounded-2xl bg-brand-soft"
              >
                <wd-icon name="code" size="20px" color="#146c5b" />
              </view>
              <view class="min-w-0 flex-1">
                <text class="block font-mono text-[10px] tracking-wide text-muted">
                  DEPENDENCY INJECTION
                </text>
                <text class="mt-0.5 block text-lg font-extrabold leading-snug text-ink">
                  tsyringe 容器自检
                </text>
              </view>
              <wd-tag type="success" variant="light" round size="small">Online</wd-tag>
            </view>
            <text class="mt-4 block text-[13px] leading-relaxed text-muted">
              页面通过 container.resolve(ABP_ENVIRONMENT) 取回环境服务；provideAbpCore()
              负责把实现注册进容器。
            </text>
            <view class="mt-4 rounded-2xl border border-[#dde8e1] bg-[#f2f6f3] px-4 py-3 font-mono">
              <text class="block text-[11px] leading-normal text-muted">
                // 所有解析都经过组合根初始化的 container
              </text>
              <text class="mt-1 block text-[11px] font-semibold leading-relaxed text-[#1a4338]">
                <text class="text-[#ac5e30]">const</text>
                env = container.resolve(ABP_ENVIRONMENT)
              </text>
            </view>
            <wd-cell-group :border="false" custom-class="!mt-2">
              <wd-cell title="application.name" :value="appName" />
              <wd-cell title="mode" :value="environmentMode" />
              <wd-cell title="last resolved" :value="resolvedAtText" />
            </wd-cell-group>
            <view class="mt-4 flex flex-wrap items-center justify-between gap-3">
              <view class="flex items-baseline gap-1.5">
                <text class="font-mono text-2xl font-extrabold text-brand">
                  {{ resolutionCount }}
                </text>
                <text class="text-[11px] text-muted">次解析 / 始终同一实例</text>
              </view>
              <wd-button type="primary" size="small" round icon="refresh" @click="resolveAgain">
                重新解析
              </wd-button>
            </view>
          </wd-card>
        </view>

        <view class="min-w-0 flex-1">
          <wd-card custom-class="!mx-0 !my-0 !h-full !rounded-3xl" custom-content-class="!p-5">
            <view class="flex items-center gap-3">
              <view
                class="h-11 w-11 flex shrink-0 items-center justify-center rounded-2xl bg-[#fff0e5]"
              >
                <wd-icon name="link" size="20px" color="#b4562e" />
              </view>
              <view class="min-w-0 flex-1">
                <text class="block font-mono text-[10px] tracking-wide text-muted">
                  ALOVA HTTP
                </text>
                <text class="mt-0.5 block text-lg font-extrabold leading-snug text-ink">
                  网络请求实测
                </text>
              </view>
              <wd-tag :type="networkTagType" variant="light" round size="small">
                {{ networkStatus }}
              </wd-tag>
            </view>
            <text class="mt-4 block text-[13px] leading-relaxed text-muted">
              ABP_HTTP 由 AlovaHttpService 实现，并通过 OAuth 拦截器携带 Bearer Token。
            </text>
            <view
              class="mt-4 flex flex-wrap items-center gap-2 rounded-2xl bg-[#172e29] px-3 py-2.5 text-white"
            >
              <text
                class="rounded bg-gold px-2 py-0.5 font-mono text-[10px] font-extrabold leading-snug text-[#1b3d33]"
              >
                GET
              </text>
              <text class="min-w-0 break-all font-mono text-[13px] font-semibold">
                /api/abp/application-configuration
              </text>
            </view>
            <text class="mt-2 block break-all font-mono text-[10px] text-muted">
              {{ apiBaseUrl }}
            </text>
            <view class="mt-3 min-h-[150px] flex flex-col justify-center">
              <wd-cell-group v-if="networkUser" :border="false">
                <wd-cell
                  title="isAuthenticated"
                  :value="networkUser.isAuthenticated ? 'true' : 'false'"
                />
                <wd-cell title="userName" :value="networkUser.userName || '—'" />
                <wd-cell title="email" :value="networkUser.email || '—'" />
              </wd-cell-group>
              <wd-notice-bar
                v-else-if="networkError"
                type="danger"
                :text="networkError"
                :scrollable="false"
                wrapable
              />
              <view v-else class="rounded-2xl border border-dashed border-[#d7d6c9] bg-[#fbfaf4]">
                <wd-empty :icon-size="52" tip="等待第一次请求">
                  <template #bottom>
                    <text
                      class="block max-w-[260px] text-center text-xs leading-relaxed text-muted"
                    >
                      点击下方按钮，用当前 OAuth 会话访问 ABP 后端。
                    </text>
                  </template>
                </wd-empty>
              </view>
            </view>
            <text class="mb-3 mt-3 block min-h-[18px] text-[11px] leading-normal text-muted">
              {{ networkHint }}
            </text>
            <wd-button
              type="primary"
              round
              block
              icon="link"
              :loading="networkLoading"
              :disabled="networkLoading"
              @click="requestApplicationConfiguration"
            >
              发送 GET 请求
            </wd-button>
          </wd-card>
        </view>
      </view>

      <view class="mt-9 flex flex-wrap items-end justify-between gap-2 px-1">
        <view>
          <text class="block font-mono text-[11px] font-bold tracking-widest text-[#a35b32]">
            PACK ANATOMY
          </text>
          <text class="mt-1 block text-3xl font-black leading-tight text-ink">
            像 npm 包一样组织能力
          </text>
        </view>
        <text class="pb-1 text-xs text-muted">ABP 风格的 pack / token / provider</text>
      </view>

      <view class="mt-4 flex flex-col gap-4 md:flex-row">
        <view
          class="min-w-0 flex-1 rounded-3xl bg-gradient-to-br from-brand-forest to-brand-deep p-5 text-white shadow-xl"
        >
          <text class="font-mono text-[11px] font-semibold tracking-widest text-gold">
            PACKAGES / CORE + OAUTH
          </text>
          <text class="mt-2 block font-mono text-xl font-bold leading-snug text-white">
            packages/core → packages/oauth
          </text>
          <text class="mt-3 block text-[13px] leading-relaxed text-white/70">
            core 提供 DI、配置、HTTP 与 AbpStorage；oauth 作为独立 pack 依赖 core，用 oidc-client-ts
            实现 OIDC，并将 userStore / stateStore 落到 AbpStorage。
          </text>
          <view
            class="mt-4 rounded-2xl border border-white/10 bg-white/10 px-4 py-3 font-mono text-[11px] leading-loose text-[#aecfc0]"
          >
            <text class="block font-semibold text-gold">packages/core/src</text>
            <text v-for="line in treeLines" :key="line" class="block whitespace-pre">
              {{ line }}
            </text>
          </view>
        </view>

        <view class="min-w-0 flex-1">
          <wd-card custom-class="!mx-0 !my-0 !h-full !rounded-3xl" custom-content-class="!p-5">
            <view
              v-for="(layer, index) in layers"
              :key="layer.index"
              class="flex gap-3 py-3.5"
              :class="index < layers.length - 1 ? 'border-b border-line' : ''"
            >
              <view class="min-w-0 flex-1">
                <view class="flex items-center justify-between gap-2">
                  <text class="text-[15px] font-extrabold leading-snug text-ink">
                    {{ layer.index }} · {{ layer.title }}
                  </text>
                  <view class="shrink-0">
                    <wd-tag type="success" variant="light" round size="small">
                      {{ layer.tag }}
                    </wd-tag>
                  </view>
                </view>
                <text class="mt-1.5 block text-xs leading-relaxed text-muted">
                  {{ layer.description }}
                </text>
              </view>
            </view>
          </wd-card>
        </view>
      </view>

      <view class="mt-8 flex flex-wrap items-center justify-between gap-2 px-1 pb-2">
        <text class="text-xs font-bold tracking-wide text-muted">ABP · @abp/core + @abp/oauth</text>
        <text class="text-[11px] text-muted">uni-app · Vue 3 · pnpm workspace</text>
      </view>
    </view>

    <wd-toast />
  </view>
</template>
