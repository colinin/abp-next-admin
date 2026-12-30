import { describe, expect, it, vi } from 'vitest'
import type { AbpCrudListQuery, AbpCrudPageResult } from './types'
import { useAbpCrudList } from './use-abp-crud-list'

vi.mock('@abp/i18n', () => ({
  useI18n: () => ({ t: (key: string) => key }),
}))

interface TestItem {
  id: string
}

type TestSortField = 'userName' | 'name' | 'creationTime'

function setup() {
  const fetchPage =
    vi.fn<(query: AbpCrudListQuery) => Promise<AbpCrudPageResult<TestItem>>>()
  const onLoadError = vi.fn<(message: string) => void>()
  const list = useAbpCrudList<TestItem, TestSortField>({
    fetchPage,
    pageSize: 5,
    sortFields: ['userName', 'name', 'creationTime'],
    defaultSortField: 'userName',
    onLoadError,
  })
  return { fetchPage, list, onLoadError }
}

describe('useAbpCrudList', () => {
  it('paginates, sorts and resets the page when sorting changes', async () => {
    const { fetchPage, list } = setup()
    fetchPage.mockResolvedValue({
      totalCount: 12,
      items: [{ id: '1' }, { id: '2' }, { id: '3' }, { id: '4' }, { id: '5' }],
    })

    list.searchInput.value = '  a  '
    await list.search()
    expect(list.emptyText.value).toBe('components.crud.emptyFiltered')
    expect(fetchPage.mock.calls[0]?.[0]).toEqual({
      filter: 'a',
      skipCount: 0,
      maxResultCount: 5,
    })
    expect(fetchPage.mock.calls[0]?.[0]).not.toHaveProperty('sorting')
    expect(list.items.value.map(({ id }) => id)).toEqual(['1', '2', '3', '4', '5'])
    expect(list.totalCount.value).toBe(12)
    expect(list.currentPage.value).toBe(1)

    await list.changePage(2)
    expect(fetchPage.mock.calls[1]?.[0]).toMatchObject({
      skipCount: 5,
      maxResultCount: 5,
    })

    await list.setSortField('name')
    expect(fetchPage).toHaveBeenCalledTimes(2)
    expect(list.sortField.value).toBe('name')
    expect(list.currentPage.value).toBe(2)

    await list.setSortDirection(1)
    expect(fetchPage.mock.calls[2]?.[0]).toMatchObject({
      sorting: 'name asc',
      skipCount: 0,
      maxResultCount: 5,
    })
    expect(list.currentPage.value).toBe(1)

    await list.setSortField('creationTime')
    expect(fetchPage.mock.calls[3]?.[0]).toMatchObject({ sorting: 'creationTime asc' })

    await list.setSortDirection(-1)
    expect(fetchPage.mock.calls[4]?.[0]).toMatchObject({ sorting: 'creationTime desc' })

    await list.setSortDirection(0)
    expect(fetchPage.mock.calls[5]?.[0]).not.toHaveProperty('sorting')

    await list.changePage(99)
    expect(fetchPage.mock.calls[6]?.[0]).toMatchObject({ skipCount: 10, maxResultCount: 5 })
    expect(list.currentPage.value).toBe(3)
  })

  it('exposes load errors without clearing existing items', async () => {
    const { fetchPage, list, onLoadError } = setup()
    fetchPage
      .mockResolvedValueOnce({ totalCount: 1, items: [{ id: '1' }] })
      .mockRejectedValueOnce(new Error('Network error'))

    await list.refresh()
    await list.refresh()

    expect(list.items.value).toEqual([{ id: '1' }])
    expect(list.loadFailed.value).toBe(false)
    expect(onLoadError).toHaveBeenCalledWith('components.crud.loadFailed')
  })

  it('marks the initial load as failed and falls back to the previous page', async () => {
    const first = setup()
    first.fetchPage.mockRejectedValue(new Error('Network error'))
    await first.list.refresh()
    expect(first.list.loadFailed.value).toBe(true)
    expect(first.list.totalCount.value).toBe(0)
    expect(first.onLoadError).not.toHaveBeenCalled()

    const { fetchPage, list } = setup()
    const pageOne = [{ id: '1' }, { id: '2' }, { id: '3' }, { id: '4' }, { id: '5' }]
    fetchPage
      .mockResolvedValueOnce({ totalCount: 6, items: pageOne })
      .mockResolvedValueOnce({ totalCount: 6, items: [{ id: '6' }] })
      .mockResolvedValueOnce({ totalCount: 5, items: [] })
      .mockResolvedValueOnce({ totalCount: 5, items: pageOne })

    await list.refresh()
    await list.changePage(2)
    await list.refresh(false)

    expect(list.currentPage.value).toBe(1)
    expect(list.items.value).toEqual(pageOne)
    expect(fetchPage.mock.calls.map(([query]) => query?.skipCount)).toEqual([0, 5, 5, 0])
  })
})
