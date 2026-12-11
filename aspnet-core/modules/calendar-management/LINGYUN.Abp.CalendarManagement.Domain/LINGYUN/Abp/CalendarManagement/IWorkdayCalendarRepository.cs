using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using Volo.Abp.Domain.Repositories;
using Volo.Abp.Specifications;

namespace LINGYUN.Abp.CalendarManagement;

public interface IWorkdayCalendarRepository : IBasicRepository<WorkdayCalendar, Guid>
{
    /// <summary>
    /// 获取默认工作日历
    /// </summary>
    Task<WorkdayCalendar?> FindDefaultAsync(
        bool includeDetails = true,
        CancellationToken cancellationToken = default);

    /// <summary>
    /// 根据名称获取工作日历
    /// </summary>
    Task<WorkdayCalendar?> FindByNameAsync(
        string name,
        bool includeDetails = true,
        CancellationToken cancellationToken = default);

    /// <summary>
    /// 工作日历名称是否存在
    /// </summary>
    Task<bool> IsNameExistsAsync(
        string name,
        Guid? excludeId = null,
        CancellationToken cancellationToken = default);

    /// <summary>
    /// 获取默认工作日历指定日期的特殊日期
    /// </summary>
    Task<WorkdayCalendarSpecialDate?> FindSpecialDateAsync(
        DateOnly date,
        CancellationToken cancellationToken = default);

    /// <summary>
    /// 取消默认工作日历
    /// </summary>
    Task UnsetDefaultAsync(
        Guid? excludeId = null,
        CancellationToken cancellationToken = default);

    Task<int> GetCountAsync(
        ISpecification<WorkdayCalendar> specification,
        CancellationToken cancellationToken = default);

    Task<List<WorkdayCalendar>> GetListAsync(
        ISpecification<WorkdayCalendar> specification,
        string? sorting = nameof(WorkdayCalendar.Name),
        int maxResultCount = 10,
        int skipCount = 0,
        CancellationToken cancellationToken = default);
}
