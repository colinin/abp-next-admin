using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Volo.Abp.BackgroundJobs;
using Volo.Abp.Guids;
using Volo.Abp.Json;
using Volo.Abp.MultiTenancy;
using Volo.Abp.Timing;
using Volo.Abp.Uow;

namespace LINGYUN.Abp.BackgroundTasks;

public class BackgroundJobManager : IBackgroundJobManager
{
    protected IClock Clock { get; }
    protected IJobStore JobStore { get; }
    protected IJobPublisher JobPublisher { get; }
    protected ICurrentTenant CurrentTenant { get; }
    protected IGuidGenerator GuidGenerator { get; }
    protected IJsonSerializer JsonSerializer { get; }
    protected AbpBackgroundTasksOptions TasksOptions { get; }
    protected AbpBackgroundJobOptions Options { get; }
    protected IUnitOfWorkManager UnitOfWorkManager { get; }
    public ILogger<BackgroundJobManager> Logger { protected get; set; } = NullLogger<BackgroundJobManager>.Instance;
    public BackgroundJobManager(
        IClock clock,
        IJobStore jobStore,
        IJobPublisher jobPublisher,
        ICurrentTenant currentTenant,
        IGuidGenerator guidGenerator,
        IJsonSerializer jsonSerializer,
        IOptions<AbpBackgroundJobOptions> options,
        IOptions<AbpBackgroundTasksOptions> taskOptions,
        IUnitOfWorkManager unitOfWorkManager)
    {
        Clock = clock;
        JobStore = jobStore;
        JobPublisher = jobPublisher;
        CurrentTenant = currentTenant;
        GuidGenerator = guidGenerator;
        JsonSerializer = jsonSerializer;
        Options = options.Value;
        TasksOptions = taskOptions.Value;
        UnitOfWorkManager = unitOfWorkManager;
    }

    public async virtual Task<string> EnqueueAsync<TArgs>(
        TArgs args,
        BackgroundJobPriority priority = BackgroundJobPriority.Normal,
        TimeSpan? delay = null)
    {
        var jobConfiguration = Options.GetJob<TArgs>();
        var transaction = UnitOfWorkManager.Current is
            { IsCompleted: false, IsDisposed: false, Options.IsTransactional: true } current ? current : null;
        // 事务提交后发布失败时, 由轮询重新入队
        var pollable = transaction != null && TasksOptions.JobFetchEnabled;
         // 用 BeginTime 表达延迟启动，避免与 JobInfo.Interval（重复间隔）语义混用。
         // 原实现使用 delay.Value.Seconds（仅取秒分量 0-59），
         // 会让 TimeSpan.FromMinutes(5) 这类整分钟/整小时的延迟退化为 0，导致任务立即执行。
         var now = Clock.Now;
         var beginTime = now;
         if (delay.HasValue && delay.Value > TimeSpan.Zero)
         {
             beginTime = now.Add(delay.Value);
         }
         var jobId = GuidGenerator.Create();
         var jobArgs = new Dictionary<string, object>
         {
             { nameof(TArgs), JsonSerializer.Serialize(args!) },
             { "ArgsType", jobConfiguration.ArgsType.AssemblyQualifiedName! },
             { "JobType", jobConfiguration.JobType.AssemblyQualifiedName! },
             { "JobName", jobConfiguration.JobName },
         };
         var jobInfo = new JobInfo
         {
             Id = jobId.ToString(),
             TenantId = CurrentTenant.Id,
             Name = jobId.ToString(),
             Group = "BackgroundJobs",
             Priority = ConverForm(priority),
             Source = JobSource.System,
             BeginTime = beginTime,
             Args = jobArgs,
             Description = "From the framework background jobs",
             JobType = JobType.Once,
             CreationTime = now,
            // 直接发布的作业不会被轮询入队
            Status = pollable ? JobStatus.Queuing : JobStatus.None,
            NodeName = TasksOptions.NodeName,
            Type = typeof(BackgroundJobAdapter<TArgs>).AssemblyQualifiedName!,
        };

        if (TasksOptions.JobDispatcherSelectors.IsMatch(jobConfiguration.JobType))
        {
            var selector = TasksOptions.JobDispatcherSelectors.GetJobTypeSelector(jobConfiguration.JobType);

            jobInfo.Interval = selector.Interval ?? jobInfo.Interval;
            jobInfo.LockTimeOut = selector.LockTimeOut ?? jobInfo.LockTimeOut;
            jobInfo.Priority = selector.Priority ?? jobInfo.Priority;
            jobInfo.MaxCount = selector.MaxCount ?? jobInfo.MaxCount;
            jobInfo.MaxTryCount = selector.MaxTryCount ?? jobInfo.MaxTryCount;

            if (!selector.NodeName.IsNullOrWhiteSpace())
            {
                jobInfo.NodeName = selector.NodeName;
            }

            if (!selector.Cron.IsNullOrWhiteSpace())
            {
                jobInfo.Cron = selector.Cron;
            }
        }

        // 存储状态
        await JobStore.StoreAsync(jobInfo);

        // 发布作业
        if (transaction == null)
        {
            await JobPublisher.PublishAsync(jobInfo);
        }
        else
        {
            // 事务提交之前作业不可见, 回滚后也不应执行
            transaction.OnCompleted(async () =>
            {
                try
                {
                    await JobPublisher.PublishAsync(jobInfo);
                }
                catch (Exception exception) when (pollable)
                {
                    Logger.LogWarning(exception, "Could not publish the committed background job {JobId}, it remains queued.", jobInfo.Id);
                }
            });
        }

        return jobInfo.Id;
    }

    private JobPriority ConverForm(BackgroundJobPriority priority)
    {
        return priority switch
        {
            BackgroundJobPriority.Low => JobPriority.Low,
            BackgroundJobPriority.High => JobPriority.High,
            BackgroundJobPriority.BelowNormal => JobPriority.BelowNormal,
            BackgroundJobPriority.AboveNormal => JobPriority.AboveNormal,
            _ => JobPriority.Normal,
        };
    }
}
