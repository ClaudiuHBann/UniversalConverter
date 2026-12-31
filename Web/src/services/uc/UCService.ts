import { IService } from "../IService";
import { CommonUCService } from "./CommonUCService";
import { CurrencyUCService } from "./CurrencyUCService";
import { IPUCService } from "./IPUCService";
import { LinkZipUCService } from "./LinkZipUCService";
import { RadixUCService } from "./RadixUCService";
import { RankUCService } from "./RankUCService";
import { TemperatureUCService } from "./TemperatureUCService";

export class UCService implements IService {
  radix = new RadixUCService();
  currency = new CurrencyUCService();
  ip = new IPUCService();
  temperature = new TemperatureUCService();
  linkZip = new LinkZipUCService();
  common = new CommonUCService();
  rank = new RankUCService();
}
