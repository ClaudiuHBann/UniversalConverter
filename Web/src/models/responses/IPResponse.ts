import { BaseResponse, EResponse } from "./BaseResponse";

export class IPResponse extends BaseResponse {
  public values: string[] = [];

  public constructor() {
    super(EResponse.IP);
  }

  public override Initialize(data: { values: string[] }) {
    this.values = data.values;
  }
}
