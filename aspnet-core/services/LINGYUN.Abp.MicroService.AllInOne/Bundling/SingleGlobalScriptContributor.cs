using Volo.Abp.AspNetCore.Mvc.UI.Packages.JQuery;

namespace LINGYUN.Abp.MicroService.AllInOne.Bundling;

[DependsOn(typeof(AjaxWrapperScriptContributor))]
public class SingleGlobalScriptContributor : BundleContributor
{
}
