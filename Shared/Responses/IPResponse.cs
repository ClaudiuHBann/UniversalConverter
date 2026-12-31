namespace Shared.Responses
{
public class IPResponse
() : BaseResponse(EType.IP)
{
    public required List<string> Values { get; init; }
}
}
