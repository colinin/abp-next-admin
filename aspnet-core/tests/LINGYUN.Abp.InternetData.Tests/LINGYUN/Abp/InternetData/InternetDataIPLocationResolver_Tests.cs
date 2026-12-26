using LINGYUN.Abp.IP.Location;
using Microsoft.Extensions.Options;
using Shouldly;
using System.Net;
using System.Threading.Tasks;
using Xunit;

namespace LINGYUN.Abp.InternetData;

public class InternetDataIPLocationResolver_Tests : AbpInternetDataTestBase
{
    private readonly FakeInternetDataHandler _handler;
    private readonly IIPLocationResolver _resolver;

    public InternetDataIPLocationResolver_Tests()
    {
        _handler = GetRequiredService<FakeInternetDataHandler>();
        _resolver = GetRequiredService<IIPLocationResolver>();
    }

    /// <summary>
    /// 未配置 API Key 时仅返回国家
    /// </summary>
    [Fact]
    public async Task Should_Return_The_Country_Without_An_ApiKey()
    {
        var result = await _resolver.ResolveAsync("2001:4860:4860::8888");

        result.Location.ShouldNotBeNull();
        result.Location.Remarks.ShouldBe("United States");
        result.Location.City.ShouldBeNull();
        result.AppliedResolvers.ShouldBe(new[] { InternetDataIPLocationResolveContributor.ContributorName });

        var request = _handler.Requests.ShouldHaveSingleItem();
        request.RequestUri!.ToString().ShouldBe("https://api.internetdata.io/2001:4860:4860::8888");
        request.Headers.Authorization.ShouldBeNull();
    }

    /// <summary>
    /// 付费套餐的 API Key 返回省份与城市, 国家匹配到移除列表时备注使用省份与城市
    /// </summary>
    [Fact]
    public async Task Should_Use_The_Region_And_City_With_An_ApiKey()
    {
        GetRequiredService<IOptions<AbpInternetDataOptions>>().Value.ApiKey = "a-key";
        _handler.Location = """{"country":"CN","country_name":"China","region":"Zhejiang","city":"Hangzhou"}""";

        var result = await _resolver.ResolveAsync("223.5.5.5");

        result.Location!.Country.ShouldBe("China");
        result.Location.Remarks.ShouldBe("ZhejiangHangzhou");
        _handler.Requests[0].Headers.Authorization!.ToString().ShouldBe("Bearer a-key");
    }

    /// <summary>
    /// 同一地址在缓存时间内仅查询一次
    /// </summary>
    [Fact]
    public async Task Should_Query_An_Address_Once()
    {
        await _resolver.ResolveAsync("8.8.8.8");
        await _resolver.ResolveAsync("::ffff:8.8.8.8");

        _handler.Requests.Count.ShouldBe(1);
    }

    /// <summary>
    /// 内网地址不发送到接口
    /// </summary>
    [Theory]
    [InlineData("10.0.0.1")]
    [InlineData("172.31.0.1")]
    [InlineData("192.168.1.1")]
    [InlineData("::ffff:192.168.1.1")]
    [InlineData("169.254.0.1")]
    [InlineData("100.64.0.1")]
    [InlineData("fe80::1")]
    [InlineData("fd00::1")]
    public async Task Should_Not_Send_A_Private_Address(string ip)
    {
        var result = await _resolver.ResolveAsync(ip);

        result.Location!.Country.ShouldBeNull();
        result.Location.Remarks.ShouldBeNull();
        _handler.Requests.ShouldBeEmpty();
    }

    /// <summary>
    /// 接口没有国家数据的地址(保留地址)返回空位置
    /// </summary>
    [Fact]
    public async Task Should_Return_An_Empty_Location_Without_A_Country()
    {
        _handler.Location = """{"country":"","country_name":""}""";

        var result = await _resolver.ResolveAsync("240.0.0.1");

        result.Location!.Country.ShouldBeNull();
        result.AppliedResolvers.Count.ShouldBe(1);
    }

    /// <summary>
    /// 接口异常时由下一个贡献者处理, 且不缓存失败结果
    /// </summary>
    [Theory]
    [InlineData(HttpStatusCode.TooManyRequests)]
    [InlineData(HttpStatusCode.Unauthorized)]
    [InlineData(HttpStatusCode.InternalServerError)]
    public async Task Should_Leave_A_Failure_To_The_Next_Contributor(HttpStatusCode statusCode)
    {
        _handler.StatusCode = statusCode;

        (await _resolver.ResolveAsync("8.8.8.8")).Location!.Country.ShouldBe("next");

        _handler.StatusCode = HttpStatusCode.OK;

        (await _resolver.ResolveAsync("8.8.8.8")).Location!.Country.ShouldNotBe("next");
    }
}
