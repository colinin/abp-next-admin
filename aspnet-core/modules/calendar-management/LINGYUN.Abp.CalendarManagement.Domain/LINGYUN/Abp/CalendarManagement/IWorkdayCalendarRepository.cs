using System;
using System.Threading;
using System.Threading.Tasks;
using Volo.Abp.Domain.Repositories;

namespace LINGYUN.Abp.CalendarManagement;

public interface IWorkdayCalendarRepository : IRepository<WorkdayCalendar, Guid>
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
    /// 获取工作日历(包含特殊日期)
    /// </summary>
    Task<WorkdayCalendar> GetWithDetailsAsync(
        Guid id,
        CancellationToken cancellationToken = default);

    /// <summary>
    /// 取消默认工作日历
    /// </summary>
    Task UnsetDefaultAsync(
        Guid? excludeId = null,
        CancellationToken cancellationToken = default);
}
