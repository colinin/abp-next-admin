import type { AbpInternetConnectionService } from '../services/internet-connection.service'
import { createToken } from './create-token'

export const ABP_INTERNET_CONNECTION = createToken<AbpInternetConnectionService>(
  'core.internet-connection',
)
