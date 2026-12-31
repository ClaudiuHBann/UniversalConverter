import { ErrorResponse } from "./ErrorResponse";
import { BaseResponse, EResponse } from "./BaseResponse";
import { CommonResponse } from "./CommonResponse";
import { CurrencyResponse } from "./CurrencyResponse";
import { IPResponse } from "./IPResponse";
import { FromToResponse } from "./FromToResponse";
import { LinkZipResponse } from "./LinkZipResponse";
import { RadixResponse } from "./RadixResponse";
import { TemperatureResponse } from "./TemperatureResponse";
import { RankResponse } from "./RankResponse";
import {
  JoinLikeInput,
  Whitespace,
  WhitespaceOrComma,
} from "../../utilities/ArrayExtensions";
import { ToStringEResponse } from "../../utilities/EnumsExtensions";

export function ToOutput(response: BaseResponse, input: string) {
  switch (response.type) {
    case EResponse.Currency:
      return JoinLikeInput(
        (response as CurrencyResponse).money,
        input,
        WhitespaceOrComma
      );

    case EResponse.IP:
      return JoinLikeInput(
        (response as IPResponse).values,
        input,
        WhitespaceOrComma
      );

    case EResponse.LinkZip:
      return JoinLikeInput(
        (response as LinkZipResponse).urls,
        input,
        Whitespace
      );

    case EResponse.Radix:
      return JoinLikeInput(
        (response as RadixResponse).numbers,
        input,
        WhitespaceOrComma
      );

    case EResponse.Temperature:
      return JoinLikeInput(
        (response as TemperatureResponse).temperatures,
        input,
        WhitespaceOrComma
      );

    default:
      throw new Error(
        `Method 'ToOutput' doesn't allow the type '${ToStringEResponse(
          response.type
        )}' !`
      );
  }
}

export function CreateResponse(type: EResponse, data: any) {
  let response: BaseResponse;
  switch (type) {
    case EResponse.Common:
      response = new CommonResponse();
      break;

    case EResponse.Rank:
      response = new RankResponse();
      break;

    case EResponse.Currency:
      response = new CurrencyResponse();
      break;

    case EResponse.Error:
      response = new ErrorResponse();
      break;

    case EResponse.FromTo:
      response = new FromToResponse();
      break;

    case EResponse.IP:
      response = new IPResponse();
      break;

    case EResponse.LinkZip:
      response = new LinkZipResponse();
      break;

    case EResponse.Radix:
      response = new RadixResponse();
      break;

    case EResponse.Temperature:
      response = new TemperatureResponse();
      break;

    default:
      throw new Error(
        `Method 'CreateResponse' doesn't allow the type '${ToStringEResponse(
          type
        )}' !`
      );
  }

  response.Initialize(data);
  return response;
}
