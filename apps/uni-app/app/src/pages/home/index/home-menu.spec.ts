import type { AbpMenuDto } from '@abp/platform'
import { describe, expect, it } from 'vitest'
import { buildHomeMenuTabs, buildMenuTree } from './home-menu'
import { HOME_MOCK_MENUS } from './mock-menus'

function createMenu(id: string, title: string, parentId?: string, order?: number): AbpMenuDto {
  return {
    id,
    parentId,
    name: id,
    displayName: title,
    path: '',
    code: id,
    component: '',
    framework: 'uni-app',
    layoutId: '00000000-0000-0000-0000-000000000000',
    isPublic: false,
    startup: false,
    meta: {
      title,
      ...(order === undefined ? {} : { order }),
    },
  }
}

describe('home menu', () => {
  it('builds a tree by parentId and limits display to three levels', () => {
    const menus = [
      createMenu('root', '办公', undefined, 1),
      createMenu('section', '慧快速', 'root', 1),
      createMenu('item', '考勤管理', 'section', 1),
      createMenu('deeper', '四级菜单', 'item', 1),
    ]

    const tree = buildMenuTree(menus)
    expect(tree).toHaveLength(1)
    expect(tree[0]?.children[0]?.children[0]?.children[0]?.id).toBe('deeper')

    const tabs = buildHomeMenuTabs(menus)
    expect(tabs).toHaveLength(1)
    expect(tabs[0]?.sections[0]?.items.map(({ id }) => id)).toEqual(['item'])
    expect(tabs[0]?.sections[0]?.items[0]).not.toHaveProperty('children')
  })

  it('sorts tabs, sections and entries by meta.order', () => {
    const tabs = buildHomeMenuTabs([
      createMenu('second', '系统', undefined, 2),
      createMenu('first', '办公', undefined, 1),
      createMenu('section-b', 'Section B', 'first', 2),
      createMenu('section-a', 'Section A', 'first', 1),
      createMenu('item-b', 'Item B', 'section-a', 2),
      createMenu('item-a', 'Item A', 'section-a', 1),
      createMenu('item-c', 'Item C', 'section-b', 1),
    ])

    expect(tabs.map(({ id }) => id)).toEqual(['first', 'second'])
    expect(tabs[0]?.sections.map(({ id }) => id)).toEqual(['section-a', 'section-b'])
    expect(tabs[0]?.sections[0]?.items.map(({ id }) => id)).toEqual(['item-a', 'item-b'])
  })

  it('groups direct leaf children under the root section and keeps orphan menus', () => {
    const tabs = buildHomeMenuTabs([
      createMenu('root', '快捷入口', undefined, 1),
      createMenu('leaf', '销售管理', 'root', 1),
      createMenu('orphan', '孤立菜单', 'missing'),
    ])

    expect(tabs[0]?.sections).toEqual([
      expect.objectContaining({
        id: 'root:items',
        title: '快捷入口',
        items: [expect.objectContaining({ id: 'leaf' })],
      }),
    ])
    expect(tabs[1]?.id).toBe('orphan')
    expect(tabs[1]?.sections[0]?.items[0]?.id).toBe('orphan')
  })

  it('provides an identity user management entry', () => {
    const tabs = buildHomeMenuTabs(HOME_MOCK_MENUS)
    const identityTab = tabs.find(({ title }) => title === '身份管理')
    const entries = identityTab?.sections.flatMap(({ items }) => items) ?? []

    expect(entries).toContainEqual(
      expect.objectContaining({
        path: '/sub-pages/identity/users/index',
        title: '用户管理',
      }),
    )
  })
})
