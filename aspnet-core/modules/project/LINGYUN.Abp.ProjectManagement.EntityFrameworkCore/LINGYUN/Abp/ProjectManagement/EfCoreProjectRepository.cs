using LINGYUN.Abp.ProjectManagement.Projects;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Dynamic.Core;
using System.Threading;
using System.Threading.Tasks;
using Volo.Abp.Domain.Repositories.EntityFrameworkCore;
using Volo.Abp.EntityFrameworkCore;

namespace LINGYUN.Abp.ProjectManagement.EntityFrameworkCore;

public class EfCoreProjectRepository : EfCoreRepository<IProjectManagementDbContext, Project, Guid>, IProjectRepository
{
    public EfCoreProjectRepository(
        IDbContextProvider<IProjectManagementDbContext> dbContextProvider)
        : base(dbContextProvider)
    {
    }

    public async virtual Task<bool> CheckNameAsync(
        string name,
        Guid? excludedId = null,
        CancellationToken cancellationToken = default)
    {
        return await (await GetDbSetAsync())
            .WhereIf(excludedId.HasValue, x => x.Id != excludedId)
            .AnyAsync(x => x.Name == name, GetCancellationToken(cancellationToken));
    }

    public async virtual Task<Project?> FindByNameAsync(
        string name,
        CancellationToken cancellationToken = default)
    {
        return await (await GetDbSetAsync())
            .Where(x => x.Name == name)
            .FirstOrDefaultAsync(GetCancellationToken(cancellationToken));
    }

    public async virtual Task<long> GetCountAsync(
        string? filter = null,
        Guid? templateId = null,
        BuildStatus? status = null,
        CancellationToken cancellationToken = default)
    {
        return await (await GetDbSetAsync())
            .WhereIf(!filter.IsNullOrWhiteSpace(), x =>
                x.Name.Contains(filter!) ||
                x.TemplateName.Contains(filter!) ||
                x.TemplateDisplayName.Contains(filter!))
            .WhereIf(templateId.HasValue, x => x.TemplateId == templateId)
            .WhereIf(status.HasValue, x => x.Status == status)
            .LongCountAsync(GetCancellationToken(cancellationToken));
    }

    public async virtual Task<List<Project>> GetListAsync(
        string? filter = null,
        Guid? templateId = null,
        BuildStatus? status = null,
        string? sorting = null,
        int maxResultCount = 10,
        int skipCount = 0,
        CancellationToken cancellationToken = default)
    {
        if (sorting.IsNullOrWhiteSpace())
        {
            sorting = nameof(Project.CreationTime) + " DESC";
        }

        return await (await GetDbSetAsync())
            .WhereIf(!filter.IsNullOrWhiteSpace(), x =>
                x.Name.Contains(filter!) ||
                x.TemplateName.Contains(filter!) ||
                x.TemplateDisplayName.Contains(filter!))
            .WhereIf(templateId.HasValue, x => x.TemplateId == templateId)
            .WhereIf(status.HasValue, x => x.Status == status)
            .OrderBy(sorting)
            .PageBy(skipCount, maxResultCount)
            .ToListAsync(GetCancellationToken(cancellationToken));
    }
}
