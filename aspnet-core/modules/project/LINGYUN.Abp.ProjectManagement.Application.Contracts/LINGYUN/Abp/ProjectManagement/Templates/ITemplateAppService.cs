using System;
using System.Threading.Tasks;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Application.Services;

namespace LINGYUN.Abp.ProjectManagement.Templates;

public interface ITemplateAppService : IApplicationService
{
    Task<TemplateDto> GetAsync(Guid id);

    Task<PagedResultDto<TemplateDto>> GetListAsync(GetTemplatePagedListInput input);

    Task<TemplateDto> CreateAsync(TemplateCreateDto input);

    Task<TemplateDto> UpdateAsync(Guid id, TemplateUpdateDto input);

    Task DeleteAsync(Guid id);
}
