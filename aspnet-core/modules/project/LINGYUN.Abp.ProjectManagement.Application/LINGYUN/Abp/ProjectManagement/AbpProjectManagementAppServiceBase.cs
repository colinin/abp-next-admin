using LINGYUN.Abp.ProjectManagement.Localization;
using Volo.Abp.Application.Services;

namespace LINGYUN.Abp.ProjectManagement;

public abstract class AbpProjectManagementAppServiceBase : ApplicationService
{
    protected AbpProjectManagementAppServiceBase()
    {
        LocalizationResource = typeof(AbpProjectManagementResource);
    }
}
