namespace LINGYUN.Abp.OperationRateLimitingManagement;

/// <summary>
/// Options for the operation rate limiting policy management module.
/// </summary>
public class OperationRateLimitingManagementOptions
{
    /// <summary>
    /// When enabled, the dynamic policy store is used and its cache is pre-loaded.
    /// </summary>
    public bool IsDynamicOperationRateLimitingPolicyStoreEnabled { get; set; } = true;

    /// <summary>
    /// When enabled, statically defined policies are written to the host database.
    /// </summary>
    public bool SaveStaticOperationRateLimitingPoliciesToDatabase { get; set; }
}
