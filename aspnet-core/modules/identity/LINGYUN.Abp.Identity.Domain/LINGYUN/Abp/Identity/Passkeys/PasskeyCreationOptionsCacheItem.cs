using Volo.Abp.Caching;

namespace LINGYUN.Abp.Identity.Passkeys;

[CacheName("PasskeyCreationOptions")]
public class PasskeyCreationOptionsCacheItem
{
    public string State { get; set; } = default!;
    public PasskeyCreationOptionsCacheItem()
    {

    }

    public PasskeyCreationOptionsCacheItem(string state)
    {
        State = state;
    }
}

