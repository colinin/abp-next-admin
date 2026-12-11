using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using Volo.Abp.Domain.Entities;
using Volo.Abp.Domain.Repositories.EntityFrameworkCore;
using Volo.Abp.EntityFrameworkCore;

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
            ? await WithDetailsAsync(x => x.SpecialDates)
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
            ? await WithDetailsAsync(x => x.SpecialDates)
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

    public async virtual Task<WorkdayCalendar> GetWithDetailsAsync(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        var query = await WithDetailsAsync(x => x.SpecialDates);

        var calendar = await query
            .FirstOrDefaultAsync(x => x.Id == id, GetCancellationToken(cancellationToken));

        if (calendar == null)
        {
            throw new EntityNotFoundException(typeof(WorkdayCalendar), id);
        }

        return calendar;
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
}
