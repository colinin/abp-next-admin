using Volo.Abp.AspNetCore.Mvc.UI.Bundling;
using Volo.Abp.AspNetCore.Mvc.UI.Packages.JQuery;
using Volo.Abp.Modularity;

namespace LINGYUN.Abp.AspNetCore.Mvc.UI.Packages.Wrapper;

[DependsOn(typeof(JQueryScriptContributor))]
public class AjaxWrapperScriptContributor : BundleContributor
{
    public override void ConfigureBundle(BundleConfigurationContext context)
    {
        context.Files.Add("/libs/abp/wrapper/abp-wrapper.js");
    }
}
