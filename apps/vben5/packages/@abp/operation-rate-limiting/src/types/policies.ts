import type {
  AuditedEntityDto,
  PagedAndSortedResultRequestDto,
} from '@abp/core';

enum OperationRateLimitingPartitionType {
  Parameter = 0,
  CurrentUser = 10,
  CurrentTenant = 20,
  ClientIp = 30,
  Email = 40,
  PhoneNumber = 50,
  Custom = 100,
}

const OperationRateLimitingAlgorithms = {
  Concurrency: 'Concurrency',
  FixedWindow: 'FixedWindow',
  SlidingWindow: 'SlidingWindow',
  TokenBucket: 'TokenBucket',
} as const;

type OperationRateLimitingAlgorithm =
  (typeof OperationRateLimitingAlgorithms)[keyof typeof OperationRateLimitingAlgorithms];

interface OperationRateLimitingRuleDto {
  algorithm: string;
  duration: string;
  errorCode?: string;
  isMultiTenancyEnabled: boolean;
  maxCount: number;
  name: string;
  partitionResolverName?: string;
  partitionType: OperationRateLimitingPartitionType;
  properties: Record<string, string>;
}

interface OperationRateLimitingPolicyDto extends AuditedEntityDto<string> {
  displayName?: string;
  errorCode?: string;
  isEnabled: boolean;
  name: string;
  rules: OperationRateLimitingRuleDto[];
}

interface CreateUpdateOperationRateLimitingPolicyDto {
  displayName?: string;
  errorCode?: string;
  isEnabled: boolean;
  name: string;
  rules: OperationRateLimitingRuleDto[];
}

interface GetOperationRateLimitingPoliciesInput
  extends PagedAndSortedResultRequestDto {
  filter?: string;
}

interface OperationRateLimitingRuleFormValue {
  algorithm: string;
  duration: string;
  errorCode?: string;
  isMultiTenancyEnabled: boolean;
  maxCount: number;
  name: string;
  partitionResolverName?: string;
  partitionType: OperationRateLimitingPartitionType;
  properties: Record<string, string>;
}

interface OperationRateLimitingPolicyFormValues {
  displayName?: string;
  errorCode?: string;
  isEnabled: boolean;
  name: string;
  rules: OperationRateLimitingRuleFormValue[];
}

function createDefaultRule(index = 1): OperationRateLimitingRuleFormValue {
  return {
    algorithm: OperationRateLimitingAlgorithms.FixedWindow,
    duration: '00:01:00',
    isMultiTenancyEnabled: false,
    maxCount: 10,
    name: `rule-${index}`,
    partitionType: OperationRateLimitingPartitionType.Parameter,
    properties: {},
  };
}

export {
  createDefaultRule,
  OperationRateLimitingAlgorithms,
  OperationRateLimitingPartitionType,
};

export type {
  CreateUpdateOperationRateLimitingPolicyDto,
  GetOperationRateLimitingPoliciesInput,
  OperationRateLimitingAlgorithm,
  OperationRateLimitingPolicyDto,
  OperationRateLimitingPolicyFormValues,
  OperationRateLimitingRuleDto,
  OperationRateLimitingRuleFormValue,
};
