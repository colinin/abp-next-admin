import { injectable } from 'tsyringe'
import type {
  AbpErrorEnvelope,
  AbpRemoteErrorInfo,
  AbpValidationError,
  AbpHttpInterceptor,
  AbpRawResponse,
} from '../models/http.models'
import {
  decodeBody,
  isRecord,
  isTrueHeader,
  optionalRecord,
  optionalText,
  readField,
  readHeader,
} from './response-reader'

const ERROR_HEADER = '_AbpErrorFormat'
const INVALID_ERROR = '[abp.http] Invalid _AbpErrorFormat response body.'

function decodeValidationErrors(value: unknown): AbpValidationError[] | undefined {
  if (!Array.isArray(value)) {
    return undefined
  }
  return value.flatMap((item): AbpValidationError[] => {
    if (!isRecord(item)) {
      return []
    }
    const message = readField(item, 'message')
    const members = readField(item, 'members')
    return [
      {
        message: typeof message === 'string' ? message : '',
        members: Array.isArray(members)
          ? members.filter((member): member is string => typeof member === 'string')
          : [],
      },
    ]
  })
}

function decodeError(data: unknown): AbpErrorEnvelope | undefined {
  const body = decodeBody(data)
  const error = body ? readField(body, 'error') : undefined
  if (!isRecord(error)) {
    return undefined
  }
  const code = readField(error, 'code')
  const message = readField(error, 'message')
  const info: AbpRemoteErrorInfo = {
    code: typeof code === 'string' || code === null ? code : undefined,
    message: typeof message === 'string' || message === null ? message : undefined,
    details: optionalText(readField(error, 'details')),
    data: optionalRecord(readField(error, 'data')),
    validationErrors: decodeValidationErrors(readField(error, 'validationErrors')),
  }
  return { error: info }
}

/** `_AbpErrorFormat: true` 的 ABP RemoteServiceErrorResponse 异常。 */
export class AbpRemoteError extends Error {
  public readonly code: AbpRemoteErrorInfo['code']
  public readonly details: AbpRemoteErrorInfo['details']
  public readonly data: AbpRemoteErrorInfo['data']
  public readonly validationErrors: AbpRemoteErrorInfo['validationErrors']
  public readonly envelope: AbpErrorEnvelope
  public readonly response: AbpRawResponse

  public constructor(envelope: AbpErrorEnvelope, response: AbpRawResponse) {
    super(envelope.error.message || '[abp.http] ABP remote service error.')
    this.name = 'AbpRemoteError'
    this.code = envelope.error.code
    this.details = envelope.error.details
    this.data = envelope.error.data
    this.validationErrors = envelope.error.validationErrors
    this.envelope = envelope
    this.response = response
  }
}

/** 当响应头 `_AbpErrorFormat: true` 时解码 RemoteServiceErrorResponse 并抛出 AbpRemoteError。 */
@injectable()
export class AbpRemoteErrorInterceptor implements AbpHttpInterceptor {
  public onResponse(response: AbpRawResponse): AbpRawResponse {
    if (!isTrueHeader(readHeader(response, ERROR_HEADER))) {
      return response
    }
    const envelope = decodeError(response.data)
    if (!envelope) {
      throw new Error(INVALID_ERROR)
    }
    throw new AbpRemoteError(envelope, response)
  }
}
