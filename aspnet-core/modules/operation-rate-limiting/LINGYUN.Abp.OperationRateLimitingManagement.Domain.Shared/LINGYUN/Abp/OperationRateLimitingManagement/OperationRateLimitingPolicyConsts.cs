namespace LINGYUN.Abp.OperationRateLimitingManagement;

public static class OperationRateLimitingPolicyConsts
{
    public static int MaxNameLength { get; set; } = 128;

    public static int MaxDisplayNameLength { get; set; } = 256;

    public static int MaxErrorCodeLength { get; set; } = 128;

    public static int MaxAlgorithmLength { get; set; } = 64;

    public static int MaxRuleNameLength { get; set; } = 128;

    public static int MaxPartitionResolverNameLength { get; set; } = 128;
}
