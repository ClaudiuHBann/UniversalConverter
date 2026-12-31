using Shared.Requests;
using Shared.Responses;

namespace Shared.Services.UC
{
public class IPUCService : BaseUCService<IPRequest, IPResponse>
{
    protected override string GetControllerName() => "IP";
}
}
