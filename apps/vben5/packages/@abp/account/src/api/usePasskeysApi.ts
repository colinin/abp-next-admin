import type { ListResultDto } from '@abp/core';

import type {
  CreateIdentityUserPasskeyDto,
  IdentityUserPasskeyDto,
  PasskeyCreationOptionsDto,
  PasskeyRegistrationInput,
  UpdateIdentityUserPasskeyDto,
} from '../types/passkeys';

import { useRequest } from '@abp/request';

export function usePasskeysApi() {
  const { cancel, request } = useRequest();

  function getListApi(): Promise<ListResultDto<IdentityUserPasskeyDto>> {
    return request<ListResultDto<IdentityUserPasskeyDto>>(
      '/api/account/my-passkeys',
      {
        method: 'GET',
      },
    );
  }

  function createApi(
    input: CreateIdentityUserPasskeyDto,
  ): Promise<IdentityUserPasskeyDto> {
    return request<IdentityUserPasskeyDto>('/api/account/my-passkeys', {
      data: input,
      method: 'POST',
    });
  }

  function updateApi(
    credentialId: string,
    input: UpdateIdentityUserPasskeyDto,
  ): Promise<IdentityUserPasskeyDto> {
    return request<IdentityUserPasskeyDto>(
      `/api/account/my-passkeys/${encodeURIComponent(credentialId)}`,
      {
        data: input,
        method: 'PUT',
      },
    );
  }

  function deleteApi(credentialId: string): Promise<void> {
    return request(
      `/api/account/my-passkeys/${encodeURIComponent(credentialId)}`,
      {
        method: 'DELETE',
      },
    );
  }

  function getCreationOptionsApi(): Promise<PasskeyCreationOptionsDto> {
    return request<PasskeyCreationOptionsDto>(
      '/api/account/my-passkeys/creation-options',
      {
        method: 'POST',
      },
    );
  }

  function registerApi(input: PasskeyRegistrationInput): Promise<void> {
    return request('/api/account/my-passkeys/register', {
      data: input,
      method: 'POST',
    });
  }

  return {
    cancel,
    createApi,
    deleteApi,
    getCreationOptionsApi,
    getListApi,
    registerApi,
    updateApi,
  };
}
