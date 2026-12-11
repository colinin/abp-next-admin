using System;
using System.Linq;
using System.Threading.Tasks;
using LINGYUN.Abp.Calendar;
using Microsoft.AspNetCore.Authorization;
using Volo.Abp;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Application.Services;

namespace LINGYUN.Abp.CalendarManagement;

[Authorize(CalendarManagementPermissions.Calendars.Default)]
public class WorkdayCalendarAppService : ApplicationService, IWorkdayCalendarAppService
{
    protected IWorkdayCalendarRepository CalendarRepository { get; }

    public WorkdayCalendarAppService(IWorkdayCalendarRepository calendarRepository)
    {
        CalendarRepository = calendarRepository;
    }

    public async virtual Task<PagedResultDto<WorkdayCalendarDto>> GetListAsync(GetWorkdayCalendarsInput input)
    {
        var query = await CalendarRepository.WithDetailsAsync(x => x.SpecialDates);

        query = query
            .WhereIf(!input.Filter.IsNullOrWhiteSpace(), x => x.Name.Contains(input.Filter!))
            .WhereIf(input.IsDefault.HasValue, x => x.IsDefault == input.IsDefault);

        var totalCount = await AsyncExecuter.CountAsync(query);
        var items = await AsyncExecuter.ToListAsync(
            ApplySorting(query, input.Sorting).PageBy(input));

        return new PagedResultDto<WorkdayCalendarDto>(
            totalCount,
            items.Select(MapToDto).ToList());
    }

    protected virtual IQueryable<WorkdayCalendar> ApplySorting(
        IQueryable<WorkdayCalendar> query,
        string? sorting)
    {
        if (sorting.IsNullOrWhiteSpace())
        {
            return query.OrderBy(x => x.Name);
        }

        var sortingParts = sorting.Split(' ', StringSplitOptions.RemoveEmptyEntries);
        var isDescending = sortingParts.Length > 1 &&
                           "desc".Equals(sortingParts[1], StringComparison.OrdinalIgnoreCase);

        if ("creationTime".Equals(sortingParts[0], StringComparison.OrdinalIgnoreCase))
        {
            return isDescending
                ? query.OrderByDescending(x => x.CreationTime)
                : query.OrderBy(x => x.CreationTime);
        }

        return isDescending
            ? query.OrderByDescending(x => x.Name)
            : query.OrderBy(x => x.Name);
    }

    public async virtual Task<WorkdayCalendarDto> GetAsync(Guid id)
    {
        var calendar = await CalendarRepository.GetWithDetailsAsync(id);

        return MapToDto(calendar);
    }

    [Authorize(CalendarManagementPermissions.Calendars.Create)]
    public async virtual Task<WorkdayCalendarDto> CreateAsync(CreateUpdateWorkdayCalendarDto input)
    {
        if (await CalendarRepository.IsNameExistsAsync(input.Name))
        {
            throw new BusinessException(CalendarManagementErrorCodes.Calendar.NameAlreadyExists)
                .WithData("Name", input.Name);
        }

        if (input.IsDefault)
        {
            await CalendarRepository.UnsetDefaultAsync();
        }

        var calendar = new WorkdayCalendar(
            GuidGenerator.Create(),
            input.Name,
            input.IsDefault,
            input.EnableWorkTimeRestriction,
            input.Workdays,
            input.WorkTimes.Select(x => new WorkTimeRange(x.StartTime, x.EndTime)));

        foreach (var specialDate in input.SpecialDates)
        {
            calendar.AddSpecialDate(
                GuidGenerator.Create(),
                specialDate.Date,
                specialDate.Type,
                specialDate.Description);
        }

        await CalendarRepository.InsertAsync(calendar, autoSave: true);

        return MapToDto(calendar);
    }

    [Authorize(CalendarManagementPermissions.Calendars.Update)]
    public async virtual Task<WorkdayCalendarDto> UpdateAsync(Guid id, CreateUpdateWorkdayCalendarDto input)
    {
        var calendar = await CalendarRepository.GetWithDetailsAsync(id);

        if (await CalendarRepository.IsNameExistsAsync(input.Name, calendar.Id))
        {
            throw new BusinessException(CalendarManagementErrorCodes.Calendar.NameAlreadyExists)
                .WithData("Name", input.Name);
        }

        if (input.IsDefault)
        {
            await CalendarRepository.UnsetDefaultAsync(calendar.Id);
        }

        calendar.SetName(input.Name);
        calendar.SetDefault(input.IsDefault);
        calendar.SetWorkTimeRestriction(input.EnableWorkTimeRestriction);
        calendar.SetWorkdays(input.Workdays);
        calendar.SetWorkTimes(input.WorkTimes.Select(x => new WorkTimeRange(x.StartTime, x.EndTime)));

        calendar.ClearSpecialDates();
        foreach (var specialDate in input.SpecialDates)
        {
            calendar.AddSpecialDate(
                GuidGenerator.Create(),
                specialDate.Date,
                specialDate.Type,
                specialDate.Description);
        }

        await CalendarRepository.UpdateAsync(calendar, autoSave: true);

        return MapToDto(calendar);
    }

    [Authorize(CalendarManagementPermissions.Calendars.Delete)]
    public async virtual Task DeleteAsync(Guid id)
    {
        await CalendarRepository.DeleteAsync(id);
    }

    protected virtual WorkdayCalendarDto MapToDto(WorkdayCalendar calendar)
    {
        return new WorkdayCalendarDto
        {
            Id = calendar.Id,
            Name = calendar.Name,
            IsDefault = calendar.IsDefault,
            EnableWorkTimeRestriction = calendar.EnableWorkTimeRestriction,
            Workdays = calendar.Workdays.ToArray(),
            WorkTimes = calendar.GetWorkTimes()
                .Select(x => new WorkTimeRangeDto
                {
                    StartTime = x.StartTime,
                    EndTime = x.EndTime
                })
                .ToArray(),
            SpecialDates = calendar.SpecialDates
                .Select(x => new SpecialDateDto
                {
                    Date = x.Date,
                    Type = x.Type,
                    Description = x.Description
                })
                .ToArray(),
            CreationTime = calendar.CreationTime,
            LastModificationTime = calendar.LastModificationTime
        };
    }
}
