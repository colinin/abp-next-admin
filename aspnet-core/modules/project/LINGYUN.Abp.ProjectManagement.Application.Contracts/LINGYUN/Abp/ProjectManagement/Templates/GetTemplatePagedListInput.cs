using Volo.Abp.Application.Dtos;

namespace LINGYUN.Abp.ProjectManagement.Templates;

public class GetTemplatePagedListInput : PagedAndSortedResultRequestDto
{
    public string? Filter { get; set; }

    public bool? Enabled { get; set; }
}
