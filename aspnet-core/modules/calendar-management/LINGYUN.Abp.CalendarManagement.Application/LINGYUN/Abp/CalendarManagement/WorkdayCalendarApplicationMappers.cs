using System.Linq;
using LINGYUN.Abp.Calendar;
using Riok.Mapperly.Abstractions;
using Volo.Abp.Mapperly;

namespace LINGYUN.Abp.CalendarManagement;

[Mapper(RequiredMappingStrategy = RequiredMappingStrategy.Target)]
public partial class WorkdayCalendarToWorkdayCalendarDtoMapper : MapperBase<WorkdayCalendar, WorkdayCalendarDto>
{
    [MapPropertyFromSource(nameof(WorkdayCalendarDto.WorkTimes), Use = nameof(MapWorkTimes))]
    public override partial WorkdayCalendarDto Map(WorkdayCalendar source);

    [MapPropertyFromSource(nameof(WorkdayCalendarDto.WorkTimes), Use = nameof(MapWorkTimes))]
    public override partial void Map(WorkdayCalendar source, WorkdayCalendarDto destination);

    [UserMapping]
    private WorkTimeRangeDto[] MapWorkTimes(WorkdayCalendar source)
    {
        return source.GetWorkTimes()
            .Select(workTime => new WorkTimeRangeDto
            {
                StartTime = workTime.StartTime,
                EndTime = workTime.EndTime
            })
            .ToArray();
    }
}
