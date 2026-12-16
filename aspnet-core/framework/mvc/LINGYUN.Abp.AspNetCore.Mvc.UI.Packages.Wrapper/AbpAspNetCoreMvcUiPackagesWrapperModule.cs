using Volo.Abp.AspNetCore.Mvc.UI.Packages;
using Volo.Abp.Modularity;
using Volo.Abp.VirtualFileSystem;

namespace LINGYUN.Abp.AspNetCore.Mvc.UI.Packages.Wrapper;

[DependsOn(typeof(AbpAspNetCoreMvcUiPackagesModule))]
public class AbpAspNetCoreMvcUiPackagesWrapperModule : AbpModule
{
    public override void ConfigureServices(ServiceConfigurationContext context)
    {
        Configure<AbpVirtualFileSystemOptions>(options =>
        {
            options.FileSets.AddEmbedded<AbpAspNetCoreMvcUiPackagesWrapperModule>("LINGYUN.Abp.AspNetCore.Mvc.UI.Packages.Wrapper");
        });
    }
}
