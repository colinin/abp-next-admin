using LINGYUN.Abp.IP.Location;
using Microsoft.Extensions.Options;
using Shouldly;
using System;
using System.Net;
using System.Threading.Tasks;
using Xunit;

namespace LINGYUN.Abp.IP2LocationIO;

public class IP2LocationIOIPLocationResolver_Tests : AbpIP2LocationIOTestBase
{
    private readonly FakeIP2LocationIOHandler _handler;
    private readonly IIPLocationResolver _resolver;

    public IP2LocationIOIPLocationResolver_Tests()
    {
        _handler = GetRequiredService<FakeIP2LocationIOHandler>();
        _resolver = GetRequiredService<IIPLocationResolver>();
    }

    [Fact]
    public async Task Should_Resolve_Without_An_ApiKey()
    {
        var result = await _resolver.ResolveAsync("2001:4860:4860::8888");

        result.Location.ShouldNotBeNull();
        result.Location.Country.ShouldBe("United States of America");
        result.Location.Province.ShouldBe("California");
        result.Location.City.ShouldBe("Mountain View");
        result.Location.Remarks.ShouldBe("United States of America");
        result.AppliedResolvers.ShouldBe(new[] { IP2LocationIOIPLocationResolveContributor.ContributorName });

        var request = _handler.Requests.ShouldHaveSingleItem();
        request.RequestUri!.ToString().ShouldBe("https://api.ip2location.io/?ip=2001%3A4860%3A4860%3A%3A8888");
        request.Headers.Authorization.ShouldBeNull();
    }

    [Fact]
    public async Task Should_Send_Bearer_Token_With_An_ApiKey()
    {
        GetRequiredService<IOptions<AbpIP2LocationIOOptions>>().Value.ApiKey = "test-key";
        _handler.ResponseBody = """{"ip":"223.5.5.5","country_code":"CN","country_name":"China","region_name":"Zhejiang","city_name":"Hangzhou","latitude":30.29365,"longitude":120.16142}""";

        var result = await _resolver.ResolveAsync("223.5.5.5");

        result.Location.ShouldNotBeNull();
        result.Location.Country.ShouldBe("China");
        result.Location.Province.ShouldBe("Zhejiang");
        result.Location.City.ShouldBe("Hangzhou");
        result.Location.Remarks.ShouldBe("ZhejiangHangzhou");
        _handler.Requests[0].Headers.Authorization!.ToString().ShouldBe("Bearer test-key");
    }

    [Fact]
    public async Task Should_Query_An_Address_Once()
    {
        await _resolver.ResolveAsync("8.8.8.8");
        await _resolver.ResolveAsync("::ffff:8.8.8.8");

        _handler.Requests.Count.ShouldBe(1);
    }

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

        result.Location.ShouldNotBeNull();
        result.Location.Country.ShouldBeNull();
        result.Location.Remarks.ShouldBeNull();
        _handler.Requests.ShouldBeEmpty();
    }

    [Fact]
    public async Task Should_Return_An_Empty_Location_Without_A_Country()
    {
        _handler.ResponseBody = """{"ip":"240.0.0.1","country_code":null,"country_name":null,"region_name":null,"city_name":null}""";

        var result = await _resolver.ResolveAsync("240.0.0.1");

        result.Location.ShouldNotBeNull();
        result.Location.Country.ShouldBeNull();
        result.AppliedResolvers.Count.ShouldBe(1);
    }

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

    [Fact]
    public async Task Should_Leave_A_Json_Error_Payload_To_The_Next_Contributor()
    {
        _handler.StatusCode = HttpStatusCode.OK;
        _handler.ResponseBody = """{"error":{"error_code":10000,"error_message":"Invalid API key."}}""";

        (await _resolver.ResolveAsync("1.1.1.1")).Location!.Country.ShouldBe("next");

        _handler.ResponseBody = """{"ip":"1.1.1.1","country_code":"AU","country_name":"Australia","region_name":"Queensland","city_name":"South Brisbane"}""";

        (await _resolver.ResolveAsync("1.1.1.1")).Location!.Country.ShouldBe("Australia");
    }

    [Fact]
    public void Should_Cap_CacheDuration_At_30_Days()
    {
        var options = new AbpIP2LocationIOOptions
        {
            CacheDuration = TimeSpan.FromDays(90)
        };

        options.CacheDuration.ShouldBe(TimeSpan.FromDays(30));
        options.GetEffectiveCacheDuration().ShouldBe(TimeSpan.FromDays(30));
    }
}
