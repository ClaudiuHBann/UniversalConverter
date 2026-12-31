import { IPRequest } from "../../models/requests/IPRequest";
import { IPResponse } from "../../models/responses/IPResponse";
import { BaseUCService } from "./BaseUCService";

export class IPUCService extends BaseUCService<IPRequest, IPResponse> {
  public constructor() {
    super();
  }

  protected override GetControllerName() {
    return "IP";
  }
}
