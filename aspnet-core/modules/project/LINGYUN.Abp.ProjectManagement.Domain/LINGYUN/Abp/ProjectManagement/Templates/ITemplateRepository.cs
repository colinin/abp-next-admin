using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using Volo.Abp.Domain.Repositories;

namespace LINGYUN.Abp.ProjectManagement.Templates;

public interface ITemplateRepository : IRepository<Template, Guid>
{
    Task<Template?> FindByNameAsync(
        string name,
        CancellationToken cancellationToken = default);

    Task<bool> CheckNameAsync(
        string name,
        Guid? excludedId = null,
        CancellationToken cancellationToken = default);

    Task<long> GetCountAsync(
        string? filter = null,
        bool? enabled = null,
        CancellationToken cancellationToken = default);

    Task<List<Template>> GetListAsync(
        string? filter = null,
        bool? enabled = null,
        string? sorting = null,
        int maxResultCount = 10,
        int skipCount = 0,
        CancellationToken cancellationToken = default);
}
