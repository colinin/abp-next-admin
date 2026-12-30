import { container } from '@abp/core'
import type { AbpValidationService } from '../services/validation.service'
import { ABP_VALIDATION } from '../tokens/validation.token'

/** 页面与业务代码的验证入口，返回容器中的验证服务。 */
export function useValidation(): AbpValidationService {
  return container.resolve(ABP_VALIDATION)
}
