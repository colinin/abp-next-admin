import type { AbpHttp } from '../models/http.models'
import { createToken } from './create-token'

export const ABP_HTTP = createToken<AbpHttp>('core.http')
