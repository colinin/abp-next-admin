using System.Threading.Tasks;
using Volo.Abp.Authorization.Permissions;
using Volo.Abp.DependencyInjection;

namespace LINGYUN.Abp.AI.Tools.Permissions;

public class CheckPermissionTool : ITransientDependency
{
    public const string Name = "CheckPermission";
    private readonly IPermissionChecker _permissionChecker;
    public CheckPermissionTool(
        IPermissionChecker permissionChecker)
    {
        _permissionChecker = permissionChecker;
    }

    public async virtual Task<object?> InvokeAsync(params string[] names)
    {
        return await _permissionChecker.IsGrantedAsync(names);
    }
}
