using System;
using System.Threading.Tasks;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Application.Services;
using Volo.Abp.Content;

namespace LINGYUN.Abp.ProjectManagement.Projects;

public interface IProjectAppService : IApplicationService
{
    Task<ProjectDto> GetAsync(Guid id);

    Task<PagedResultDto<ProjectDto>> GetListAsync(GetProjectPagedListInput input);

    Task<ProjectDto> CreateAsync(CreateProjectDto input);

    Task<ProjectDto> UpdateAsync(Guid id, UpdateProjectDto input);

    Task DeleteAsync(Guid id);

    /// <summary>
    /// 构建项目
    /// </summary>
    Task<ProjectBuildResultDto> BuildAsync(Guid id);

    /// <summary>
    /// 获取项目构建日志
    /// </summary>
    Task<ListResultDto<ProjectBuildLogDto>> GetBuildLogsAsync(Guid id);

    /// <summary>
    /// 获取项目产物文件列表
    /// </summary>
    Task<ListResultDto<ProjectItemDto>> GetItemsAsync(Guid id);

    /// <summary>
    /// 下载项目产物(zip)
    /// </summary>
    Task<IRemoteStreamContent> DownloadAsync(Guid id);
}
