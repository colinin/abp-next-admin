import type { AbpHttpErrorReporterService } from '../services/http-error-reporter.service'
import { createToken } from './create-token'

export const ABP_HTTP_ERROR_REPORTER = createToken<AbpHttpErrorReporterService>(
  'core.http-error-reporter',
)
