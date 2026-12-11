using LINGYUN.Abp.Calendar;
using Microsoft.AspNetCore.Authorization;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Expressions;
using System.Threading.Tasks;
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
        var specification = new GetWorkdayCalendarsSpecification(input);

        var totalCount = await CalendarRepository.GetCountAsync(specification);
        var workdayCalendars = await CalendarRepository.GetListAsync(specification,
            input.Sorting, input.MaxResultCount, input.SkipCount);

        return new PagedResultDto<WorkdayCalendarDto>(
            totalCount,
            ObjectMapper.Map<List<WorkdayCalendar>, List<WorkdayCalendarDto>>(workdayCalendars));
    }

    public async virtual Task<WorkdayCalendarDto> GetAsync(Guid id)
    {
        var calendar = await CalendarRepository.GetAsync(id);

        return ObjectMapper.Map<WorkdayCalendar, WorkdayCalendarDto>(calendar);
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

        return ObjectMapper.Map<WorkdayCalendar, WorkdayCalendarDto>(calendar);
    }

    [Authorize(CalendarManagementPermissions.Calendars.Update)]
    public async virtual Task<WorkdayCalendarDto> UpdateAsync(Guid id, CreateUpdateWorkdayCalendarDto input)
    {
        var calendar = await CalendarRepository.GetAsync(id);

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

        UpdateSpecialDates(calendar, input.SpecialDates ?? []);

        calendar = await CalendarRepository.UpdateAsync(calendar, autoSave: true);

        return ObjectMapper.Map<WorkdayCalendar, WorkdayCalendarDto>(calendar);
    }

    protected virtual void UpdateSpecialDates(
        WorkdayCalendar calendar,
        IEnumerable<SpecialDateDto> specialDates)
    {
        var existingSpecialDates = calendar.SpecialDates.ToDictionary(x => x.Date);
        var specialDateList = specialDates.ToList();
        var inputDates = specialDateList.Select(x => x.Date).ToHashSet();

        foreach (var specialDate in specialDateList)
        {
            if (existingSpecialDates.TryGetValue(specialDate.Date, out var existing))
            {
                if (existing.Type != specialDate.Type ||
                    !string.Equals(existing.Description, specialDate.Description, StringComparison.Ordinal))
                {
                    existing.Update(specialDate.Date, specialDate.Type, specialDate.Description);
                }
            }
            else
            {
                calendar.AddSpecialDate(
                    GuidGenerator.Create(),
                    specialDate.Date,
                    specialDate.Type,
                    specialDate.Description);
            }
        }

        var removedSpecialDates = calendar.SpecialDates
            .Where(x => !inputDates.Contains(x.Date))
            .ToList();
        foreach (var specialDate in removedSpecialDates)
        {
            calendar.RemoveSpecialDate(specialDate.Id);
        }
    }

    [Authorize(CalendarManagementPermissions.Calendars.Delete)]
    public async virtual Task DeleteAsync(Guid id)
    {
        await CalendarRepository.DeleteAsync(id);
    }

    private class GetWorkdayCalendarsSpecification : Volo.Abp.Specifications.Specification<WorkdayCalendar>
    {
        protected GetWorkdayCalendarsInput Input { get; }
        public GetWorkdayCalendarsSpecification(GetWorkdayCalendarsInput input)
        {
            Input = input;
        }

        public override Expression<Func<WorkdayCalendar, bool>> ToExpression()
        {
            Expression<Func<WorkdayCalendar, bool>> expression = _ => true;

            return expression
                .AndIf(!Input.Filter.IsNullOrWhiteSpace(), x => x.Name.Contains(Input.Filter!))
                .AndIf(Input.IsDefault.HasValue, x => x.IsDefault == Input.IsDefault);
        }
    }
}
