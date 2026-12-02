using Volo.Abp.Application.Dtos;

namespace LINGYUN.Abp.ProjectManagement.Projects;

public class GetProjectPagedListInput : PagedAndSortedResultRequestDto
{
    public string? Filter { get; set; }

    public System.Guid? TemplateId { get; set; }

    public BuildStatus? Status { get; set; }
}
