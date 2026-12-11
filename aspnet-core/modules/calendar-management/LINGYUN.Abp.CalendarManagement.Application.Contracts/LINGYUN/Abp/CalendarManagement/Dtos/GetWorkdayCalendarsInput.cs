using System.ComponentModel;
using System.ComponentModel.DataAnnotations;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Validation;

namespace LINGYUN.Abp.CalendarManagement;

public class GetWorkdayCalendarsInput : PagedAndSortedResultRequestDto
{
    [DynamicStringLength(typeof(CalendarManagementConsts), nameof(CalendarManagementConsts.MaxNameLength))]
    [DisplayName("Name")]
    public string? Filter { get; set; }

    [DisplayName("IsDefault")]
    public bool? IsDefault { get; set; }
}
