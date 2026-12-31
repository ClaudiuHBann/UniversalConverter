using System.Buffers.Binary;
using System.Globalization;
using System.Net;
using System.Net.Sockets;

using API.Entities;

using Shared.Exceptions;
using Shared.Requests;
using Shared.Responses;

namespace API.Services
{
public class IPService
(UCContext context) : BaseService<IPRequest, IPResponse>(context)
{
    private const string IPv4 = "IPv4";
    private const string Integer = "Integer";

    public override bool IsConverter() => true;

    public override string GetServiceName() => "IP";

    public override Task<FromToResponse> FromTo() => Task.FromResult(new FromToResponse {
        FromTo = [IPv4, Integer], DefaultFrom = IPv4, DefaultFromValue = "192.0.2.1",
        DefaultTo = Integer, DefaultToValue = "3221225985"
    });

    protected override Task<IPResponse> ConvertInternal(IPRequest request)
    {
        if (request.Values.Count == 0)
        {
            throw new ValueException("Enter at least one value.");
        }

        var values = new List<string>(request.Values.Count);
        foreach (var value in request.Values)
        {
            var position = values.Count + 1;
            values.Add(request.From == IPv4 ? ToInteger(value, position) : ToIPv4(value, position));
        }

        return Task.FromResult(new IPResponse { Values = values });
    }

    private static string ToInteger(string value, int position)
    {
        // TryParse also accepts shorthand, hexadecimal and octal forms. Require dotted decimal.
        if (!IPAddress.TryParse(value, out var address) || address.AddressFamily != AddressFamily.InterNetwork ||
            address.ToString() != value)
        {
            throw new ValueException($"Value {position} must be an IPv4 address like 192.0.2.1.");
        }

        return BinaryPrimitives.ReadUInt32BigEndian(address.GetAddressBytes()).ToString(CultureInfo.InvariantCulture);
    }

    private static string ToIPv4(string value, int position)
    {
        if (!uint.TryParse(value, NumberStyles.None, CultureInfo.InvariantCulture, out var number) ||
            !value.All(char.IsAsciiDigit))
        {
            throw new ValueException($"Value {position} must be a decimal integer from 0 to 4294967295.");
        }

        Span<byte> bytes = stackalloc byte[4];
        BinaryPrimitives.WriteUInt32BigEndian(bytes, number);
        return new IPAddress(bytes).ToString();
    }
}
}
