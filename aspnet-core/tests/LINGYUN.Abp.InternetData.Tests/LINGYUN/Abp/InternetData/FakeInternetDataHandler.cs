using System.Collections.Generic;
using System.Net;
using System.Net.Http;
using System.Threading;
using System.Threading.Tasks;

namespace LINGYUN.Abp.InternetData;

/// <summary>
/// 模拟 InternetData 接口
/// </summary>
public class FakeInternetDataHandler : HttpMessageHandler
{
    public List<HttpRequestMessage> Requests { get; } = new();

    public HttpStatusCode StatusCode { get; set; } = HttpStatusCode.OK;

    public string Location { get; set; } = """{"country":"US","country_name":"United States"}""";

    protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
    {
        Requests.Add(request);

        return Task.FromResult(new HttpResponseMessage(StatusCode)
        {
            Content = new StringContent($$"""{"location":{{Location}}}""")
        });
    }
}
