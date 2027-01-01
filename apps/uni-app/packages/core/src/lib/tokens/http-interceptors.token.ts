import type { AbpHttpInterceptor } from '../models/http.models'
import { createToken } from './create-token'

export const ABP_HTTP_INTERCEPTORS = createToken<AbpHttpInterceptor>('core.http.interceptor')
