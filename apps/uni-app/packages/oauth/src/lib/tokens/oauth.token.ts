import { createToken } from '@abp/core'
import type { StateStore, UserManager } from 'oidc-client-ts'
import type { AbpOAuthOptions } from '../models/oauth.models'
import type { AbpOAuthService } from '../services/oauth.service'

export const ABP_OAUTH_OPTIONS = createToken<AbpOAuthOptions>('oauth.options')
export const ABP_OAUTH_USER_STORE = createToken<StateStore>('oauth.user-store')
export const ABP_OAUTH_STATE_STORE = createToken<StateStore>('oauth.state-store')
export const ABP_OAUTH_USER_MANAGER = createToken<UserManager>('oauth.user-manager')
export const ABP_OAUTH = createToken<AbpOAuthService>('oauth.service')
