using LINGYUN.Abp.ProjectManagement.Projects;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Volo.Abp.Domain.Repositories.EntityFrameworkCore;
using Volo.Abp.EntityFrameworkCore;

namespace LINGYUN.Abp.ProjectManagement.EntityFrameworkCore;

public class EfCoreProjectLogRepository : EfCoreRepository<IProjectManagementDbContext, ProductBuildLog, int>, IProjectLogRepository
{
    public EfCoreProjectLogRepository(
        IDbContextProvider<IProjectManagementDbContext> dbContextProvider)
        : base(dbContextProvider)
    {
    }

    public async virtual Task<List<ProductBuildLog>> GetListAsync(
        Guid projectId,
        CancellationToken cancellationToken = default)
    {
        return await (await GetDbSetAsync())
            .Where(x => x.ProjectId == projectId)
            .OrderBy(x => x.CreationTime)
            .ThenBy(x => x.Id)
            .ToListAsync(GetCancellationToken(cancellationToken));
    }

    public async virtual Task DeleteByProjectIdAsync(
        Guid projectId,
        CancellationToken cancellationToken = default)
    {
        await DeleteAsync(
            x => x.ProjectId == projectId,
            autoSave: true,
            cancellationToken: GetCancellationToken(cancellationToken));
    }
}
