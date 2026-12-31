import { BaseRequest } from "./BaseRequest";

export class IPRequest extends BaseRequest {
  public values: string[] = [];

  public override Initialize(data: string[]) {
    this.values = data;
  }
}
