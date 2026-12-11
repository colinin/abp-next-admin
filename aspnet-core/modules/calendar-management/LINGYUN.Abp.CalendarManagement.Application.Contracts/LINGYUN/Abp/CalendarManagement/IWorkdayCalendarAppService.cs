using System;
using System.Threading.Tasks;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Application.Services;

namespace LINGYUN.Abp.CalendarManagement;

public interface IWorkdayCalendarAppService : IApplicationService
{
    Task<PagedResultDto<WorkdayCalendarDto>> GetListAsync(GetWorkdayCalendarsInput input);

    Task<WorkdayCalendarDto> GetAsync(Guid id);

    Task<WorkdayCalendarDto> CreateAsync(CreateUpdateWorkdayCalendarDto input);

    Task<WorkdayCalendarDto> UpdateAsync(Guid id, CreateUpdateWorkdayCalendarDto input);

    Task DeleteAsync(Guid id);
}
