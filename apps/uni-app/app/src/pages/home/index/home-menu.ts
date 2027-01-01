import type { AbpMenuDto } from '@abp/platform'

export interface HomeMenuEntry extends AbpMenuDto {
  readonly id: string
  readonly title: string
  readonly icon?: string
  readonly color?: string
}

export interface HomeMenuTreeNode extends HomeMenuEntry {
  readonly children: HomeMenuTreeNode[]
}

export interface HomeMenuSection {
  readonly id: string
  readonly title: string
  readonly items: HomeMenuEntry[]
}

export interface HomeMenuTab {
  readonly id: string
  readonly title: string
  readonly sections: HomeMenuSection[]
}

const FALLBACK_ORDER = Number.MAX_SAFE_INTEGER

function readMetaString(menu: AbpMenuDto, key: string): string | undefined {
  const value: unknown = menu.meta?.[key]
  if (typeof value !== 'string') {
    return undefined
  }
  return value.trim() || undefined
}

function readMenuOrder(menu: AbpMenuDto): number {
  const value: unknown = menu.meta?.order
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value
  }
  if (typeof value === 'string' && value.trim()) {
    const order = Number(value)
    if (Number.isFinite(order)) {
      return order
    }
  }
  return FALLBACK_ORDER
}

function resolveMenuTitle(menu: AbpMenuDto): string {
  return readMetaString(menu, 'title') ?? menu.displayName ?? menu.name ?? ''
}

function createTreeNodes(menus: readonly AbpMenuDto[]): HomeMenuTreeNode[] {
  return menus.map((menu, index) => ({
    ...menu,
    id: menu.id ?? `menu-${index}`,
    title: resolveMenuTitle(menu),
    icon: readMetaString(menu, 'icon'),
    color: readMetaString(menu, 'color'),
    children: [],
  }))
}

function sortTree(nodes: HomeMenuTreeNode[]): void {
  nodes.sort((left, right) => readMenuOrder(left) - readMenuOrder(right))
  for (const node of nodes) {
    sortTree(node.children)
  }
}

/** 按 AbpMenuDto.parentId 创建树；缺失父节点的菜单作为根节点。 */
export function buildMenuTree(menus: readonly AbpMenuDto[]): HomeMenuTreeNode[] {
  const nodes = createTreeNodes(menus)
  const nodeById = new Map(nodes.map((node) => [node.id, node]))
  const roots: HomeMenuTreeNode[] = []

  for (const node of nodes) {
    const parent = node.parentId ? nodeById.get(node.parentId) : undefined
    if (parent && parent !== node) {
      parent.children.push(node)
    } else {
      roots.push(node)
    }
  }

  sortTree(roots)
  return roots
}

function toEntry(node: HomeMenuTreeNode): HomeMenuEntry {
  return {
    id: node.id,
    path: node.path,
    name: node.name,
    displayName: node.displayName,
    description: node.description,
    redirect: node.redirect,
    meta: node.meta,
    code: node.code,
    component: node.component,
    framework: node.framework,
    parentId: node.parentId,
    layoutId: node.layoutId,
    isPublic: node.isPublic,
    startup: node.startup,
    title: node.title,
    icon: node.icon,
    color: node.color,
  }
}

/**
 * 转换为移动端最多三级的展示结构：一级 tab、二级 section、三级入口。
 * 二级菜单没有子节点时，归入以一级菜单标题命名的 section。
 */
export function buildHomeMenuTabs(menus: readonly AbpMenuDto[]): HomeMenuTab[] {
  return buildMenuTree(menus).map((root) => {
    const sections: HomeMenuSection[] = []
    const directItems: HomeMenuEntry[] = []

    for (const child of root.children) {
      if (child.children.length > 0) {
        sections.push({
          id: child.id,
          title: child.title,
          items: child.children.map(toEntry),
        })
      } else {
        directItems.push(toEntry(child))
      }
    }

    if (directItems.length > 0) {
      sections.push({
        id: `${root.id}:items`,
        title: root.title,
        items: directItems,
      })
    }
    if (sections.length === 0) {
      sections.push({
        id: `${root.id}:self`,
        title: root.title,
        items: [toEntry(root)],
      })
    }

    return {
      id: root.id,
      title: root.title,
      sections,
    }
  })
}
