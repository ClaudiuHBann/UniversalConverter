using Shared.Requests;
using Shared.Responses;
using Shared.Exceptions;

using API.Entities;

namespace API.Services
{
public class RadixService
(UCContext context) : BaseService<RadixRequest, RadixResponse>(context)
{
    private const string Bases = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

    private static readonly List<string> _numberBaseFromMax =
        Enumerable.Range(2, Bases.Length - 1)
            .Select(from => ToBase(ulong.MaxValue.ToString(), 10, (ulong)from, false))
            .ToList();

    private static readonly List<string> _fromTo =
        Enumerable.Range(2, Bases.Length - 1).Select(number => number.ToString()).ToList();

    private const string _defaultFrom = "2";
    private const string _defaultFromValue = "10010";

    private const string _defaultTo = "10";
    private const string _defaultToValue = "18";

    public override bool IsConverter() => true;

    public override string GetServiceName() => "Radix";

    public override async Task<FromToResponse> FromTo() => await Task.FromResult(
        new FromToResponse() { FromTo = _fromTo, DefaultFrom = _defaultFrom, DefaultFromValue = _defaultFromValue,
                               DefaultTo = _defaultTo, DefaultToValue = _defaultToValue });

    protected override async Task ConvertValidate(RadixRequest request)
    {
        await base.ConvertValidate(request);

        var maxBaseIndex = ulong.Parse(request.From);
        var bases = Bases[..(int)maxBaseIndex];
        foreach (var number in request.Numbers)
        {
            var digits = TrimPrefix(number, maxBaseIndex);
            var point = digits.IndexOf('.');
            if ((point >= 0 && (point == 0 || point == digits.Length - 1 || point != digits.LastIndexOf('.'))) ||
                digits.Any(c => c != '.' && !bases.Contains(char.ToUpperInvariant(c))))
            {
                throw new ValueException(
                    $"The value converted from {request.From} to {request.To} contains invalid characters!");
            }
        }
    }

    protected override async Task<RadixResponse> ConvertInternal(RadixRequest request)
    {
        var from = ulong.Parse(request.From);
        var to = ulong.Parse(request.To);

        RadixResponse response =
            new() { Numbers = request.Numbers.Select(number => ToBase(number, from, to)).ToList() };
        return await Task.FromResult(response);
    }

    private static string TrimPrefix(string number, ulong from)
    {
        if (from == 16 && number.StartsWith("0x", StringComparison.OrdinalIgnoreCase))
        {
            number = number[2..];
        }
        else if (from == 2 && number.StartsWith("0b", StringComparison.OrdinalIgnoreCase))
        {
            number = number[2..];
        }

        return number;
    }

    private static bool WillOverflow(string number, ulong from)
    {
        var numberBaseFromMax = _numberBaseFromMax[(int)from - 2];
        if (number.Length > numberBaseFromMax.Length)
        {
            return true;
        }
        else if (number.Length < numberBaseFromMax.Length)
        {
            return false;
        }
        else
        {
            return string.CompareOrdinal(number, numberBaseFromMax) > 0;
        }
    }

    private static string ToBase(string number, ulong from, ulong to, bool checkForOverflow = true)
    {
        var parts = TrimPrefix(number.ToUpperInvariant(), from).Split('.');
        var whole = ConvertWhole(parts[0].TrimStart('0'), from, to, checkForOverflow);
        if (parts.Length == 1)
        {
            return whole;
        }

        // Multiply the fractional digits in the source base. Each carry is one target digit.
        // Stop after 64 places for fractions that repeat in the target base.
        var digits = parts[1].TrimEnd('0').Select(c => Bases.IndexOf(c)).ToArray();
        var fraction = new System.Text.StringBuilder();
        while (fraction.Length < 64 && digits.Any(digit => digit != 0))
        {
            var carry = 0;
            for (int i = digits.Length - 1; i >= 0; i--)
            {
                var value = digits[i] * (int)to + carry;
                digits[i] = value % (int)from;
                carry = value / (int)from;
            }
            fraction.Append(Bases[carry]);
        }

        return fraction.Length == 0 ? whole : $"{whole}.{fraction}";
    }

    private static string ConvertWhole(string number, ulong from, ulong to, bool checkForOverflow)
    {
        if (number.Length == 0)
        {
            return "0";
        }

        if (checkForOverflow && WillOverflow(number, from))
        {
            throw new ValueException($"{number} is too big!");
        }

        ulong numberBase10 = 0;
        if (from != 10)
        {
            for (int i = number.Length - 1; i >= 0; i--)
            {
                if (number[i] == '0')
                {
                    continue;
                }

                numberBase10 += (ulong)Bases.IndexOf(number[i]) * (ulong)Math.Pow(from, number.Length - i - 1);
            }
        }
        else
        {
            numberBase10 = ulong.Parse(number);
        }

        string numberBaseN = "";
        while (numberBase10 != 0)
        {
            numberBaseN = Bases[(int)(numberBase10 % to)] + numberBaseN;
            numberBase10 /= to;
        }

        return numberBaseN;
    }
}
}
