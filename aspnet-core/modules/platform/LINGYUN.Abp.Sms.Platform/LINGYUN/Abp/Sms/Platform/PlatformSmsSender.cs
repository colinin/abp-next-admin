using LINGYUN.Abp.OperationRateLimiting;
using LINGYUN.Platform.Messages;
using LINGYUN.Platform.Messages.Integration;
using Microsoft.Extensions.DependencyInjection;
using System.Threading.Tasks;
using Volo.Abp.Data;
using Volo.Abp.DependencyInjection;
using Volo.Abp.Sms;

namespace LINGYUN.Abp.Sms.Platform;

[Dependency(ServiceLifetime.Transient, ReplaceServices = true)]
public class PlatformSmsSender : ISmsSender
{
    private readonly ISmsMessageIntegrationService _service;
    private readonly IOperationRateLimitingChecker _operationRateLimitingChecker;
    public PlatformSmsSender(
        ISmsMessageIntegrationService service,
        IOperationRateLimitingChecker operationRateLimitingChecker)
    {
        _service = service;
        _operationRateLimitingChecker = operationRateLimitingChecker;
    }

    public async virtual Task SendAsync(SmsMessage smsMessage)
    {
        await _operationRateLimitingChecker.CheckAsync("SendSmsCode", smsMessage.PhoneNumber);

        var createInput = new SmsMessageCreateDto(
            smsMessage.PhoneNumber,
            smsMessage.Text);

        if (smsMessage.Properties != null)
        {
            createInput.ExtraProperties = new ExtraPropertyDictionary();
            foreach (var property in smsMessage.Properties)
            {
                createInput.ExtraProperties[property.Key] = property.Value;
            }
        }
        
        await _service.CreateAsync(createInput);
    }
}
