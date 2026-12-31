using System.Net;

using Shared.Exceptions;
using Shared.Requests;
using Shared.Responses;
using Shared.Services.UC;

using Tests.Utilities;

namespace Tests.Endpoints
{
[TestFixture]
internal class UnitTestIP
{
    private readonly IPUCService _service = DI.GetService<IPUCService>()!;

    [Test]
    public async Task FromToAdvertisesAWorkingExample()
    {
        var units = await _service.FromTo();
        Assert.That(units.FromTo, Is.EqualTo(new[] { "IPv4", "Integer" }));
        Assert.That(units.DefaultFrom, Is.EqualTo("IPv4"));
        Assert.That(units.DefaultTo, Is.EqualTo("Integer"));

        var response = await _service.Convert(new IPRequest {
            From = units.DefaultFrom, To = units.DefaultTo, Values = [units.DefaultFromValue]
        });
        Assert.That(response.Type, Is.EqualTo(BaseResponse.EType.IP));
        Assert.That(response.Values.Single(), Is.EqualTo(units.DefaultToValue));
    }

    [Test]
    public async Task ConvertsInNetworkOrderAndPreservesBatchOrderInBothDirections()
    {
        List<string> addresses = ["0.0.0.0", "0.0.0.1", "1.2.3.4", "128.0.0.0", "255.255.255.255", "1.2.3.4"];
        List<string> integers = ["0", "1", "16909060", "2147483648", "4294967295", "16909060"];
        var forward = await _service.Convert(new IPRequest { From = "ipv4", To = "INTEGER", Values = addresses });
        Assert.That(forward.Values, Is.EqualTo(integers));

        var reverse = await _service.Convert(new IPRequest { From = "Integer", To = "IPv4", Values = integers });
        Assert.That(reverse.Values, Is.EqualTo(addresses));
    }

    [TestCase("127.1")]
    [TestCase("127.0.1")]
    [TestCase("1.2.3.4.5")]
    [TestCase("192.0.2.256")]
    [TestCase("192.0.02.1")]
    [TestCase("0xFF.0.0.1")]
    [TestCase("2130706433")]
    [TestCase("::ffff:192.0.2.1")]
    [TestCase("192.0.2.1/24")]
    [TestCase("")]
    [TestCase(null)]
    public void RejectsAnInvalidAddressInABatch(string? value)
    {
        var exception = Assert.ThrowsAsync<ValueException>(() => _service.Convert(
            new IPRequest { From = "IPv4", To = "Integer", Values = ["127.0.0.1", value!, "0.0.0.0"] }));
        Assert.That(exception!.Error.Code, Is.EqualTo(HttpStatusCode.BadRequest));
        Assert.That(exception.Message, Does.StartWith("Value 2 "));
    }

    [TestCase("4294967296")]
    [TestCase("-1")]
    [TestCase("+1")]
    [TestCase("1.5")]
    [TestCase("1e3")]
    [TestCase("0xFF")]
    [TestCase("1\0")]
    [TestCase("")]
    [TestCase(null)]
    public void RejectsInvalidOrOutOfRangeIntegers(string? value)
    {
        Assert.ThrowsAsync<ValueException>(() => _service.Convert(
            new IPRequest { From = "Integer", To = "IPv4", Values = [value!] }));
    }

    [Test]
    public void RejectsAnEmptyBatch()
    {
        Assert.ThrowsAsync<ValueException>(() => _service.Convert(new IPRequest { From = "IPv4", To = "Integer" }));
    }

    [TestCase("IPv4", "IPv4")]
    [TestCase("IPv6", "Integer")]
    [TestCase("Integer", "Hex")]
    public void RejectsUnsupportedDirections(string from, string to)
    {
        Assert.ThrowsAsync<FromToException>(() => _service.Convert(
            new IPRequest { From = from, To = to, Values = ["0"] }));
    }
}
}
