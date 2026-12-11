using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Dynamic.Core;
using System.Threading;
using System.Threading.Tasks;
using Volo.Abp.Domain.Repositories.EntityFrameworkCore;
using Volo.Abp.EntityFrameworkCore;
using Volo.Abp.Specifications;

namespace LINGYUN.Abp.CalendarManagement.EntityFrameworkCore;

public class EfCoreWorkdayCalendarRepository :
    EfCoreRepository<ICalendarManagementDbContext, WorkdayCalendar, Guid>,
    IWorkdayCalendarRepository
{
    public EfCoreWorkdayCalendarRepository(IDbContextProvider<ICalendarManagementDbContext> dbContextProvider)
        : base(dbContextProvider)
    {
    }

    public async virtual Task<WorkdayCalendar?> FindDefaultAsync(
        bool includeDetails = true,
        CancellationToken cancellationToken = default)
    {
        var query = includeDetails
            ? await WithDetailsAsync()
            : await GetQueryableAsync();

        return await query
            .FirstOrDefaultAsync(x => x.IsDefault, GetCancellationToken(cancellationToken));
    }

    public async virtual Task<WorkdayCalendar?> FindByNameAsync(
        string name,
        bool includeDetails = true,
        CancellationToken cancellationToken = default)
    {
        var query = includeDetails
            ? await WithDetailsAsync()
            : await GetQueryableAsync();

        return await query
            .FirstOrDefaultAsync(x => x.Name == name, GetCancellationToken(cancellationToken));
    }

    public async virtual Task<bool> IsNameExistsAsync(
        string name,
        Guid? excludeId = null,
        CancellationToken cancellationToken = default)
    {
        return await (await GetQueryableAsync())
            .AnyAsync(
                x => x.Name == name && (excludeId == null || x.Id != excludeId),
                GetCancellationToken(cancellationToken));
    }

    public async virtual Task<WorkdayCalendarSpecialDate?> FindSpecialDateAsync(
        DateOnly date,
        CancellationToken cancellationToken = default)
    {
        return await (await GetQueryableAsync())
            .Where(x => x.IsDefault)
            .SelectMany(x => x.SpecialDates)
            .FirstOrDefaultAsync(x => x.Date == date, GetCancellationToken(cancellationToken));
    }

    public async virtual Task UnsetDefaultAsync(
        Guid? excludeId = null,
        CancellationToken cancellationToken = default)
    {
        var query = await GetQueryableAsync();

        var calendars = await query
            .Where(x => x.IsDefault && (excludeId == null || x.Id != excludeId))
            .ToListAsync(GetCancellationToken(cancellationToken));

        if (!calendars.Any())
        {
            return;
        }

        foreach (var calendar in calendars)
        {
            calendar.SetDefault(false);
        }

        await UpdateManyAsync(
            calendars,
            autoSave: true,
            cancellationToken: GetCancellationToken(cancellationToken));
    }

    public async virtual Task<int> GetCountAsync(
        ISpecification<WorkdayCalendar> specification,
        CancellationToken cancellationToken = default)
    {
        return await (await GetQueryableAsync())
            .Where(specification.ToExpression())
            .CountAsync(GetCancellationToken(cancellationToken));
    }

    public async virtual Task<List<WorkdayCalendar>> GetListAsync(
        ISpecification<WorkdayCalendar> specification,
        string? sorting = nameof(WorkdayCalendar.Name),
        int maxResultCount = 10,
        int skipCount = 0,
        CancellationToken cancellationToken = default)
    {
        return await (await GetQueryableAsync())
            .Where(specification.ToExpression())
            .OrderBy(!sorting.IsNullOrWhiteSpace() ? sorting : nameof(WorkdayCalendar.Name))
            .PageBy(skipCount, maxResultCount)
            .ToListAsync(GetCancellationToken(cancellationToken));
    }
}
