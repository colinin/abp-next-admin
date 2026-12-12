using System.Threading.Tasks;

namespace LINGYUN.Abp.OperationRateLimitingManagement;

/// <summary>
/// Persists the statically defined operation rate limiting policies to the host database.
/// </summary>
public interface IStaticOperationRateLimitingPolicySaver
{
    Task SaveAsync();
}
