import type { AbpMenuDto } from '@abp/platform'

const MOCK_LAYOUT_ID = '00000000-0000-0000-0000-000000000000'

interface MockMenuOptions {
  readonly parentId?: string
  readonly path?: string
  readonly icon?: string
  readonly order: number
}

function createMockMenu(id: string, title: string, options: MockMenuOptions): AbpMenuDto {
  return {
    id,
    parentId: options.parentId,
    name: id,
    displayName: title,
    path: options.path ?? '',
    code: id,
    component: '',
    framework: 'uni-app',
    layoutId: MOCK_LAYOUT_ID,
    isPublic: false,
    startup: false,
    meta: {
      title,
      icon: options.icon,
      order: options.order,
    },
  }
}

/** 后端尚未配置 uni-app 菜单时的首页预览数据。 */
export const HOME_MOCK_MENUS: readonly AbpMenuDto[] = [
  createMockMenu('mock-office', '办公', { icon: 'home', order: 1 }),
  createMockMenu('mock-office-quick', '慧快速', {
    parentId: 'mock-office',
    order: 1,
  }),
  createMockMenu('mock-attendance', '考勤管理', {
    parentId: 'mock-office-quick',
    icon: 'clock-circle',
    order: 1,
  }),
  createMockMenu('mock-approval', '审批管理', {
    parentId: 'mock-office-quick',
    icon: 'check-circle',
    order: 2,
  }),
  createMockMenu('mock-report', '工作汇报', {
    parentId: 'mock-office-quick',
    icon: 'file',
    order: 3,
  }),
  createMockMenu('mock-write-report', '写汇报', {
    parentId: 'mock-office-quick',
    icon: 'edit',
    order: 4,
  }),
  createMockMenu('mock-office-work', '慧工作', {
    parentId: 'mock-office',
    order: 2,
  }),
  createMockMenu('mock-sales', '销售管理', {
    parentId: 'mock-office-work',
    icon: 'company',
    order: 1,
  }),
  createMockMenu('mock-service', '客服管理', {
    parentId: 'mock-office-work',
    icon: 'headset',
    order: 2,
  }),
  createMockMenu('mock-customer', '客户', {
    parentId: 'mock-office-work',
    icon: 'user',
    order: 3,
  }),
  createMockMenu('mock-sea', '公海', {
    parentId: 'mock-office-work',
    icon: 'folder',
    order: 4,
  }),
  createMockMenu('mock-business', '业务', { icon: 'apps', order: 2 }),
  createMockMenu('mock-business-customer', '客户经营', {
    parentId: 'mock-business',
    order: 1,
  }),
  createMockMenu('mock-customer-file', '客户档案', {
    parentId: 'mock-business-customer',
    icon: 'idcard',
    order: 1,
  }),
  createMockMenu('mock-opportunity', '商机管理', {
    parentId: 'mock-business-customer',
    icon: 'compass',
    order: 2,
  }),
  createMockMenu('mock-contract', '合同管理', {
    parentId: 'mock-business-customer',
    icon: 'file',
    order: 3,
  }),
  createMockMenu('mock-payment', '回款管理', {
    parentId: 'mock-business-customer',
    icon: 'history',
    order: 4,
  }),
  createMockMenu('mock-hr', '人事', { icon: 'organization', order: 3 }),
  createMockMenu('mock-hr-organization', '组织人事', {
    parentId: 'mock-hr',
    order: 1,
  }),
  createMockMenu('mock-staff', '员工档案', {
    parentId: 'mock-hr-organization',
    icon: 'idcard',
    order: 1,
  }),
  createMockMenu('mock-organization', '组织架构', {
    parentId: 'mock-hr-organization',
    icon: 'organization',
    order: 2,
  }),
  createMockMenu('mock-recruit', '招聘管理', {
    parentId: 'mock-hr-organization',
    icon: 'user',
    order: 3,
  }),
  createMockMenu('mock-performance', '绩效管理', {
    parentId: 'mock-hr-organization',
    icon: 'star',
    order: 4,
  }),
  createMockMenu('mock-system', '系统', { icon: 'settings', order: 4 }),
  createMockMenu('mock-system-settings', '系统设置', {
    parentId: 'mock-system',
    order: 1,
  }),
  createMockMenu('mock-message', '消息中心', {
    parentId: 'mock-system-settings',
    path: '/pages/home/message/index',
    icon: 'message',
    order: 1,
  }),
  createMockMenu('mock-notification', '通知订阅', {
    parentId: 'mock-system-settings',
    path: '/pages/settings/notifications/index',
    icon: 'notification',
    order: 2,
  }),
  createMockMenu('mock-appearance', '外观设置', {
    parentId: 'mock-system-settings',
    path: '/pages/settings/index',
    icon: 'skin',
    order: 3,
  }),
  createMockMenu('mock-about', '关于应用', {
    parentId: 'mock-system-settings',
    path: '/pages/public/about/index',
    icon: 'info-circle',
    order: 4,
  }),
  createMockMenu('mock-identity', '身份管理', { icon: 'user-group', order: 5 }),
  createMockMenu('mock-identity-access', '用户与权限', {
    parentId: 'mock-identity',
    order: 1,
  }),
  createMockMenu('mock-identity-users', '用户管理', {
    parentId: 'mock-identity-access',
    path: '/sub-pages/identity/users/index',
    icon: 'user',
    order: 1,
  }),
]
