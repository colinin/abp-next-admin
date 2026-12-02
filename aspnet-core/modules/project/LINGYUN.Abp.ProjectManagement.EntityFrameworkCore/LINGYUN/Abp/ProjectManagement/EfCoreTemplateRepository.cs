using LINGYUN.Abp.ProjectManagement.Templates;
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

public class EfCoreTemplateRepository : EfCoreRepository<IProjectManagementDbContext, Template, Guid>, ITemplateRepository
{
    public EfCoreTemplateRepository(
        IDbContextProvider<IProjectManagementDbContext> dbContextProvider)
        : base(dbContextProvider)
    {
    }

    public async virtual Task<Template?> FindByNameAsync(
        string name,
        CancellationToken cancellationToken = default)
    {
        return await (await GetDbSetAsync())
            .Where(x => x.Name == name)
            .FirstOrDefaultAsync(GetCancellationToken(cancellationToken));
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

    public async virtual Task<long> GetCountAsync(
        string? filter = null,
        bool? enabled = null,
        CancellationToken cancellationToken = default)
    {
        return await (await GetDbSetAsync())
            .WhereIf(!filter.IsNullOrWhiteSpace(), x =>
                x.Name.Contains(filter!) ||
                x.DisplayName.Contains(filter!) ||
                (x.Description != null && x.Description.Contains(filter!)))
            .WhereIf(enabled.HasValue, x => x.Enabled == enabled)
            .LongCountAsync(GetCancellationToken(cancellationToken));
    }

    public async virtual Task<List<Template>> GetListAsync(
        string? filter = null,
        bool? enabled = null,
        string? sorting = null,
        int maxResultCount = 10,
        int skipCount = 0,
        CancellationToken cancellationToken = default)
    {
        if (sorting.IsNullOrWhiteSpace())
        {
            sorting = nameof(Template.Sort) + " ASC, " + nameof(Template.Name) + " ASC";
        }

        return await (await GetDbSetAsync())
            .WhereIf(!filter.IsNullOrWhiteSpace(), x =>
                x.Name.Contains(filter!) ||
                x.DisplayName.Contains(filter!) ||
                (x.Description != null && x.Description.Contains(filter!)))
            .WhereIf(enabled.HasValue, x => x.Enabled == enabled)
            .OrderBy(sorting)
            .PageBy(skipCount, maxResultCount)
            .ToListAsync(GetCancellationToken(cancellationToken));
    }
}
