import { useI18n } from '@abp/i18n'
import { computed, ref, shallowRef } from 'vue'
import type { ComputedRef, Ref } from 'vue'
import type { AbpCrudListQuery, AbpCrudPageResult, AbpCrudSortDirection } from './types'

/** 分页列表配置。 */
export interface UseAbpCrudListOptions<TItem, TSortField extends string = string> {
  /** 服务端分页查询；无排序时不要传入 sorting。 */
  fetchPage: (query: AbpCrudListQuery) => Promise<AbpCrudPageResult<TItem>>
  /** 每页条数。 */
  pageSize: number
  /** 字段为后端 sorting 参数中使用的属性名。 */
  sortFields: readonly TSortField[]
  /** 默认排序字段。 */
  defaultSortField: TSortField
  /** 列表已有数据但刷新失败时触发；首次加载失败通过 loadFailed 暴露。 */
  onLoadError?: (message: string) => void
}

/** 分页列表状态与方法。 */
export interface UseAbpCrudListReturn<TItem, TSortField extends string = string> {
  /** 当前页数据。 */
  readonly items: Ref<TItem[]>
  /** 数据总数。 */
  readonly totalCount: Ref<number>
  /** 当前页码。 */
  readonly currentPage: Ref<number>
  /** 每页条数。 */
  readonly pageSize: number
  /** 搜索框输入值。 */
  readonly searchInput: Ref<string>
  /** 已应用的搜索关键字。 */
  readonly queryFilter: Ref<string>
  /** 是否正在加载。 */
  readonly loading: Ref<boolean>
  /** 首次加载是否失败。 */
  readonly loadFailed: Ref<boolean>
  /** 当前排序字段。 */
  readonly sortField: Ref<TSortField>
  /** 当前排序方向。 */
  readonly sortDirection: Ref<AbpCrudSortDirection>
  /** 空状态文案。 */
  readonly emptyText: ComputedRef<string>
  /** 刷新当前页。 */
  readonly refresh: (showError?: boolean) => Promise<void>
  /** 应用搜索并回到第一页。 */
  readonly search: () => Promise<void>
  /** 重试加载。 */
  readonly retryLoad: () => Promise<void>
  /** 切换页码。 */
  readonly changePage: (page: number) => Promise<void>
  /** 切换排序字段。 */
  readonly setSortField: (value: string | number) => Promise<void>
  /** 切换排序方向。 */
  readonly setSortDirection: (value: number) => Promise<void>
}

function isSortDirection(value: number): value is AbpCrudSortDirection {
  return value === -1 || value === 0 || value === 1
}

/**
 * 通用 CRUD 列表逻辑：搜索、服务端分页、排序、加载状态和越界页回退。
 * 默认不应用排序，只有显式切换排序方向后才会传递 `sorting`。
 */
export function useAbpCrudList<TItem, TSortField extends string = string>(
  options: UseAbpCrudListOptions<TItem, TSortField>,
): UseAbpCrudListReturn<TItem, TSortField> {
  const { t } = useI18n()
  const items: Ref<TItem[]> = shallowRef<TItem[]>([])
  const totalCount = ref(0)
  const currentPage = ref(1)
  const searchInput = ref('')
  const queryFilter = ref('')
  const loading = ref(true)
  const loadFailed = ref(false)
  const sortField: Ref<TSortField> = shallowRef<TSortField>(options.defaultSortField)
  const sortDirection = ref<AbpCrudSortDirection>(0)
  let requestSequence = 0

  const emptyText = computed(() =>
    queryFilter.value ? t('components.crud.emptyFiltered') : t('components.crud.empty'),
  )

  function isSortField(value: string | number): value is TSortField {
    return typeof value === 'string' && options.sortFields.some((field) => field === value)
  }

  function buildListInput(page: number): AbpCrudListQuery {
    const input = {
      filter: queryFilter.value || undefined,
      skipCount: (page - 1) * options.pageSize,
      maxResultCount: options.pageSize,
    }
    if (sortDirection.value === 0) {
      return input
    }
    return {
      ...input,
      sorting: `${sortField.value} ${sortDirection.value === 1 ? 'asc' : 'desc'}`,
    }
  }

  async function loadPage(page: number, showError: boolean): Promise<void> {
    const sequence = ++requestSequence
    loading.value = true
    loadFailed.value = false
    try {
      let targetPage = page
      let result = await options.fetchPage(buildListInput(targetPage))
      if (sequence !== requestSequence) {
        return
      }
      let received = result.items ?? []
      let total = result.totalCount ?? (targetPage - 1) * options.pageSize + received.length
      const totalPages = Math.max(1, Math.ceil(total / options.pageSize))
      if (targetPage > totalPages) {
        targetPage = totalPages
        result = await options.fetchPage(buildListInput(targetPage))
        if (sequence !== requestSequence) {
          return
        }
        received = result.items ?? []
        total = result.totalCount ?? (targetPage - 1) * options.pageSize + received.length
      }
      currentPage.value = targetPage
      items.value = received
      totalCount.value = total
    } catch {
      if (sequence !== requestSequence) {
        return
      }
      if (items.value.length === 0) {
        loadFailed.value = true
        totalCount.value = 0
      } else if (showError) {
        options.onLoadError?.(t('components.crud.loadFailed'))
      }
    } finally {
      if (sequence === requestSequence) {
        loading.value = false
      }
    }
  }

  async function refresh(showError = true): Promise<void> {
    await loadPage(currentPage.value, showError)
  }

  async function search(): Promise<void> {
    queryFilter.value = searchInput.value.trim()
    currentPage.value = 1
    items.value = []
    totalCount.value = 0
    await loadPage(1, true)
  }

  function retryLoad(): Promise<void> {
    return refresh()
  }

  async function changePage(page: number): Promise<void> {
    if (loading.value || !Number.isFinite(page)) {
      return
    }
    const totalPages = Math.max(1, Math.ceil(totalCount.value / options.pageSize))
    const nextPage = Math.min(Math.max(1, Math.floor(page)), totalPages)
    if (nextPage === currentPage.value) {
      return
    }
    await loadPage(nextPage, true)
  }

  async function resetListAndLoad(): Promise<void> {
    currentPage.value = 1
    items.value = []
    totalCount.value = 0
    await loadPage(1, true)
  }

  async function setSortField(value: string | number): Promise<void> {
    if (!isSortField(value) || value === sortField.value) {
      return
    }
    sortField.value = value
    if (sortDirection.value === 0) {
      return
    }
    await resetListAndLoad()
  }

  async function setSortDirection(value: number): Promise<void> {
    if (!isSortDirection(value) || value === sortDirection.value) {
      return
    }
    sortDirection.value = value
    await resetListAndLoad()
  }

  return {
    items,
    totalCount,
    currentPage,
    pageSize: options.pageSize,
    searchInput,
    queryFilter,
    loading,
    loadFailed,
    sortField,
    sortDirection,
    emptyText,
    refresh,
    search,
    retryLoad,
    changePage,
    setSortField,
    setSortDirection,
  }
}
