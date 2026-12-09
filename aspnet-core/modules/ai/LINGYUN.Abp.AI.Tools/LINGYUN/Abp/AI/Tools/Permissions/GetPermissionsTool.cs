using Microsoft.Extensions.Localization;
using System.Linq;
using System.Threading.Tasks;
using Volo.Abp.Authorization.Permissions;
using Volo.Abp.DependencyInjection;

namespace LINGYUN.Abp.AI.Tools.Permissions;

public class GetPermissionsTool : ITransientDependency
{
    public const string Name = "GetPermissions";
    private readonly IPermissionDefinitionManager _permissionDefinitionManager;
    private readonly IStringLocalizerFactory _stringLocalizerFactory;
    public GetPermissionsTool(
        IPermissionDefinitionManager permissionDefinitionManager,
        IStringLocalizerFactory stringLocalizerFactory)
    {
        _permissionDefinitionManager = permissionDefinitionManager;
        _stringLocalizerFactory = stringLocalizerFactory;
    }

    public async virtual Task<object?> InvokeAsync()
    {
        var permissions = await _permissionDefinitionManager.GetPermissionsAsync();

        return permissions.Select(WrapDefinition).ToArray();
    }

    protected virtual object WrapDefinition(PermissionDefinition permission)
    {
        return new
        {
            permission.Name,
            DisplayName = permission.DisplayName.Localize(_stringLocalizerFactory),
            permission.MultiTenancySide,
            Children = permission.Children.Select(WrapDefinition).ToArray(),
            permission.ResourceName,
            permission.Providers,
            permission.Properties,
            permission.IsEnabled,
            permission.ManagementPermissionName,
        };
    }
}
