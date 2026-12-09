using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using Volo.Abp.Domain.Entities;
using Volo.Abp.Domain.Repositories;

namespace LINGYUN.Abp.ProjectManagement.Projects;

public interface IProjectLogRepository : IRepository<ProductBuildLog, int>
{
    Task<List<ProductBuildLog>> GetListAsync(
        Guid projectId,
        CancellationToken cancellationToken = default);

    Task DeleteByProjectIdAsync(
        Guid projectId,
        CancellationToken cancellationToken = default);
}
