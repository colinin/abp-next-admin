import type { AbpHtmlEncodingService } from '../services/html-encoding.service'
import { createToken } from './create-token'

export const ABP_HTML_ENCODING = createToken<AbpHtmlEncodingService>('core.html-encoding')
