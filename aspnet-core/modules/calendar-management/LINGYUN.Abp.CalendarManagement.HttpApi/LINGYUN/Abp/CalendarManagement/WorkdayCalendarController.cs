using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Threading.Tasks;
using Volo.Abp;
using Volo.Abp.Application.Dtos;
using Volo.Abp.AspNetCore.Mvc;

namespace LINGYUN.Abp.CalendarManagement;

[Authorize]
[Controller]
[Area(CalendarManagementRemoteServiceConsts.ModuleName)]
[RemoteService(Name = CalendarManagementRemoteServiceConsts.RemoteServiceName)]
[Route($"api/{CalendarManagementRemoteServiceConsts.ModuleName}/workday-calendars")]
public class WorkdayCalendarController : AbpControllerBase, IWorkdayCalendarAppService
{
    protected IWorkdayCalendarAppService CalendarAppService { get; }

    public WorkdayCalendarController(IWorkdayCalendarAppService calendarAppService)
    {
        CalendarAppService = calendarAppService;
    }

    [HttpGet]
    public virtual Task<PagedResultDto<WorkdayCalendarDto>> GetListAsync(GetWorkdayCalendarsInput input)
    {
        return CalendarAppService.GetListAsync(input);
    }

    [HttpGet]
    [Route("{id}")]
    public virtual Task<WorkdayCalendarDto> GetAsync(Guid id)
    {
        return CalendarAppService.GetAsync(id);
    }

    [HttpPost]
    public virtual Task<WorkdayCalendarDto> CreateAsync(CreateUpdateWorkdayCalendarDto input)
    {
        return CalendarAppService.CreateAsync(input);
    }

    [HttpPut]
    [Route("{id}")]
    public virtual Task<WorkdayCalendarDto> UpdateAsync(Guid id, CreateUpdateWorkdayCalendarDto input)
    {
        return CalendarAppService.UpdateAsync(id, input);
    }

    [HttpDelete]
    [Route("{id}")]
    public virtual Task DeleteAsync(Guid id)
    {
        return CalendarAppService.DeleteAsync(id);
    }
}
