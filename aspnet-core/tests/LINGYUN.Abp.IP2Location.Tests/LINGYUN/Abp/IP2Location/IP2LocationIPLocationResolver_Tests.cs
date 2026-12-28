using LINGYUN.Abp.IP.Location;
using Shouldly;
using System;
using System.IO;
using System.Net;
using System.Threading.Tasks;
using Xunit;

namespace LINGYUN.Abp.IP2Location;

public class IP2LocationIPLocationResolver_Tests : AbpIP2LocationTestBase
{
    private readonly FakeIP2LocationReader _reader;
    private readonly IIPLocationResolver _resolver;

    public IP2LocationIPLocationResolver_Tests()
    {
        _reader = GetRequiredService<FakeIP2LocationReader>();
        _resolver = GetRequiredService<IIPLocationResolver>();
    }

    [Fact]
    public async Task Should_Resolve_Country_Region_And_City()
    {
        _reader.NextRecord = new IP2LocationRecord
        {
            CountryCode = "CN",
            Country = "China",
            Region = "Zhejiang",
            City = "Hangzhou",
        };

        var result = await _resolver.ResolveAsync("223.5.5.5");

        result.Location.ShouldNotBeNull();
        result.Location.Country.ShouldBe("China");
        result.Location.Province.ShouldBe("Zhejiang");
        result.Location.City.ShouldBe("Hangzhou");
        result.Location.Remarks.ShouldBe("ZhejiangHangzhou");
        result.AppliedResolvers.ShouldBe(new[] { IP2LocationIPLocationResolveContributor.ContributorName });
    }

    [Fact]
    public async Task Should_Normalize_Dash_Invalid_And_NotSupported_Fields()
    {
        _reader.NextRecord = new IP2LocationRecord
        {
            CountryCode = "US",
            Country = "United States of America",
            Region = "This method is not applicable for current IP2Location binary data file. Please upgrade your subscription package to install new data file.",
            City = "-",
        };

        var result = await _resolver.ResolveAsync("8.8.8.8");

        result.Location.ShouldNotBeNull();
        result.Location.Country.ShouldBe("United States of America");
        result.Location.Province.ShouldBeNull();
        result.Location.City.ShouldBeNull();
        result.Location.Remarks.ShouldBe("United States of America");

        IP2LocationDatabaseReader.Normalize("INVALID_IP_ADDRESS").ShouldBeNull();
        IP2LocationDatabaseReader.Normalize("?").ShouldBeNull();
        IP2LocationDatabaseReader.Normalize("-").ShouldBeNull();
    }

    [Fact]
    public async Task Should_Map_IPv4Mapped_IPv6_Address()
    {
        var result = await _resolver.ResolveAsync("::ffff:8.8.8.8");

        result.Location.ShouldNotBeNull();
        result.Location.Country.ShouldBe("United States of America");
        _reader.QueriedAddresses.ShouldHaveSingleItem().ToString().ShouldBe("8.8.8.8");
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
    public async Task Should_Not_Query_Private_Addresses(string ip)
    {
        var result = await _resolver.ResolveAsync(ip);

        result.Location.ShouldNotBeNull();
        result.Location.Country.ShouldBeNull();
        result.Location.Remarks.ShouldBeNull();
        _reader.QueriedAddresses.ShouldBeEmpty();
    }

    [Fact]
    public async Task Should_Return_Empty_Location_For_Reserved_Address()
    {
        _reader.NextRecord = new IP2LocationRecord
        {
            CountryCode = "-",
            Country = "-",
            Region = "-",
            City = "-",
        };

        var result = await _resolver.ResolveAsync("240.0.0.1");

        result.Location.ShouldNotBeNull();
        result.Location.Country.ShouldBeNull();
        result.AppliedResolvers.Count.ShouldBe(1);
    }

    [Fact]
    public async Task Should_Fall_Through_When_Reader_Returns_Null()
    {
        _reader.NextRecord = null;

        var result = await _resolver.ResolveAsync("8.8.8.8");

        result.Location.ShouldNotBeNull();
        result.Location.Country.ShouldBe("next");
    }

    [Fact]
    public async Task Should_Fall_Through_When_Reader_Throws()
    {
        _reader.ExceptionToThrow = new InvalidOperationException("corrupted bin");

        var result = await _resolver.ResolveAsync("8.8.8.8");

        result.Location.ShouldNotBeNull();
        result.Location.Country.ShouldBe("next");
    }

    [Fact]
    public void Empty_Reader_Should_Return_Null()
    {
        using var emptyReader = new EmptyIP2LocationReader();
        emptyReader.Query(IPAddress.Parse("8.8.8.8")).ShouldBeNull();
    }

    [Fact]
    public void Should_Query_Physical_Bin_File_When_Configured()
    {
        var binPath = Environment.GetEnvironmentVariable("IP2LOCATION_TEST_BIN");
        if (string.IsNullOrWhiteSpace(binPath) || !File.Exists(binPath))
        {
            return;
        }

        using var dbReader = new IP2LocationDatabaseReader(binPath, useMemoryMappedFile: true);

        var google = dbReader.Query(IPAddress.Parse("8.8.8.8"));
        google.ShouldNotBeNull();
        google.CountryCode.ShouldBe("US");
        google.Country.ShouldBe("United States of America");

        var reserved = dbReader.Query(IPAddress.Parse("240.0.0.1"));
        reserved.ShouldNotBeNull();
        reserved.Country.ShouldBeNull();
    }
}
