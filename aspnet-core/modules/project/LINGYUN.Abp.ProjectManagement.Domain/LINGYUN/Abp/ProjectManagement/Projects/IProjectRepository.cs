using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using Volo.Abp.Domain.Repositories;

namespace LINGYUN.Abp.ProjectManagement.Projects;

public interface IProjectRepository : IRepository<Project, Guid>
{
    Task<bool> CheckNameAsync(
        string name,
        Guid? excludedId = null,
        CancellationToken cancellationToken = default);

    Task<Project?> FindByNameAsync(
        string name,
        CancellationToken cancellationToken = default);

    Task<long> GetCountAsync(
        string? filter = null,
        Guid? templateId = null,
        BuildStatus? status = null,
        CancellationToken cancellationToken = default);

    Task<List<Project>> GetListAsync(
        string? filter = null,
        Guid? templateId = null,
        BuildStatus? status = null,
        string? sorting = null,
        int maxResultCount = 10,
        int skipCount = 0,
        CancellationToken cancellationToken = default);
}
