using LINGYUN.Abp.ProjectManagement.Localization;
using Volo.Abp.AspNetCore.Mvc;

namespace LINGYUN.Abp.ProjectManagement;

public abstract class AbpProjectManagementControllerBase : AbpControllerBase
{
    protected AbpProjectManagementControllerBase()
    {
        LocalizationResource = typeof(AbpProjectManagementResource);
    }
}
