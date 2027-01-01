import type { AbpUserFavoriteMenuDto } from '@abp/platform'

const MOCK_USER_ID = '00000000-0000-0000-0000-000000000000'

function createMockFavorite(
  id: string,
  menuId: string,
  title: string,
  icon: string,
): AbpUserFavoriteMenuDto {
  return {
    id,
    menuId,
    userId: MOCK_USER_ID,
    name: menuId,
    displayName: title,
    path: '',
    icon,
    framework: 'uni-app',
  }
}

/** 后端尚未配置常用菜单时的首页预览数据。 */
export const HOME_MOCK_FAVORITES: readonly AbpUserFavoriteMenuDto[] = [
  createMockFavorite('mock-favorite-attendance', 'mock-attendance', '考勤管理', 'clock-circle'),
  createMockFavorite('mock-favorite-approval', 'mock-approval', '审批管理', 'check-circle'),
  createMockFavorite('mock-favorite-report', 'mock-report', '工作汇报', 'file'),
  createMockFavorite('mock-favorite-write-report', 'mock-write-report', '写汇报', 'edit'),
]
