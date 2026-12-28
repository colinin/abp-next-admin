import type {
  AbpExtensibleAuditedEntityDto,
  AbpPagedAndSortedResultRequestDto,
} from './common.models'

export interface AbpEnterpriseDto extends AbpExtensibleAuditedEntityDto {
  tenantId?: string
  name: string
  englishName?: string
  logo?: string
  address?: string
  legalMan?: string
  taxCode?: string
  organizationCode?: string
  registrationCode?: string
  registrationDate?: string
  expirationDate?: string
  concurrencyStamp: string
}

export interface AbpEnterpriseCreateOrUpdateDto {
  tenantId?: string
  englishName?: string
  logo?: string
  address?: string
  legalMan?: string
  taxCode?: string
  organizationCode?: string
  registrationCode?: string
  registrationDate?: string
  expirationDate?: string
}

export interface AbpEnterpriseCreateDto extends AbpEnterpriseCreateOrUpdateDto {
  name: string
}

export interface AbpEnterpriseUpdateDto extends AbpEnterpriseCreateOrUpdateDto {
  concurrencyStamp: string
}

export interface AbpEnterpriseGetListInput extends AbpPagedAndSortedResultRequestDto {
  filter?: string
  beginRegistrationDate?: string
  endRegistrationDate?: string
  beginExpirationDate?: string
  endExpirationDate?: string
}
