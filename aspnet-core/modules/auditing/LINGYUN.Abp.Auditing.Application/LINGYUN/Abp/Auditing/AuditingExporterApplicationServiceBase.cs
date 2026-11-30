using LINGYUN.Abp.Exporter;
using Volo.Abp.AuditLogging.Localization;

namespace LINGYUN.Abp.Auditing;

public abstract class AuditingExporterApplicationServiceBase<TEntity, TEntityExportDto, TEntityListGetInput> :
    ExporterAppService<TEntity, TEntityExportDto, TEntityListGetInput>
    where TEntityExportDto : class, new()
{
    protected AuditingExporterApplicationServiceBase(
        IExcelExporterProvider exporterProvider) 
        : base(exporterProvider)
    {
        LocalizationResource = typeof(AuditLoggingResource);
        ObjectMapperContext = typeof(AbpAuditingApplicationModule);
    }
}
