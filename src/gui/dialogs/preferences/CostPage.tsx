/**
 * SlicyWeb
 * Cost Page
 *
 * Page "Costs" of the Preferences window (lot 114, decision 123 of Noam,
 * Q7 A): the Costs section of the Printer tab of Phase 12 (ADR-037;
 * answers of Noam to lot 107, Q7 to Q11 A), moved as it was:
 * - Currency: the list of CURRENCIES; the prices typed before are not
 *   converted when it changes (a line says it);
 * - Electricity price, per kWh, in the currency;
 * - Average power of the selected printer, in W (one value per printer);
 * - Price per kg of the selected filament, in the currency (a filament of
 *   the user: its own field; a shipped filament: kept in the
 *   preferences).
 * An empty field means "not given". A value is kept when the field is
 * left (Tab, a click elsewhere) or with Enter; Escape gives the saved
 * value back; a value refused shows its error under the field and is not
 * kept (SettingField).
 *
 * The values go through CostSettingsService. No business logic.
 *
 * Based on:
 * - GUI_SPEC.md (Preferences Window, Cost Section, Localization Support)
 * - USER_SETTINGS_SPEC.md (2.5.0: Cost Settings)
 * - DECISIONS.md (ADR-037, ADR-039)
 */

import {
  COST_LIMITS,
  CURRENCIES,
  type Currency,
} from "../../../constants/CostConstants";
import { currencySymbol, formatQuantity } from "../../../i18n/NumberFormatter";
import {
  CostSettingsService,
  parseCostField,
} from "../../../services/CostSettingsService";
import { useCostSettingsStore } from "../../../state/costSettingsStore";
import { useFilamentStore } from "../../../state/filamentStore";
import { usePrinterStore } from "../../../state/printerStore";
import { useTranslation } from "../../hooks/useTranslation";
import { SELECT_CLASS } from "../../sidebar/profileRows";

import SettingField from "./SettingField";

export const CURRENCY_SELECTOR_ID = "cost-currency";

export default function CostPage(): JSX.Element {
  const { t, language } = useTranslation();
  const settings = useCostSettingsStore((state) => state.settings);
  const printer = usePrinterStore((state) => state.selectedPrinter);
  const filament = useFilamentStore((state) => state.selectedFilament);
  // The price changes with the list of the filaments of the user
  useFilamentStore((state) => state.userFilamentIds);

  const symbol = currencySymbol(settings.currency, language);
  const filamentPrice = filament
    ? CostSettingsService.pricePerKgOf(filament, settings)
    : null;
  const errorValues = {
    limit: formatQuantity(COST_LIMITS.MAX_POWER_W, "W", language),
  };

  return (
    <div className="space-y-3" data-cost-section="">
      <label className="block space-y-1">
        <span className="font-medium text-foreground">
          {t("cost.currency")}
        </span>
        <select
          id={CURRENCY_SELECTOR_ID}
          value={settings.currency}
          onChange={(event) => {
            void CostSettingsService.setCurrency(
              event.target.value as Currency,
            );
          }}
          className={SELECT_CLASS}
        >
          {CURRENCIES.map((currency) => (
            <option key={currency} value={currency}>
              {t(`cost.currencyName.${currency}`)}
            </option>
          ))}
        </select>
      </label>
      <p className="text-muted-foreground">{t("cost.notConverted")}</p>

      <SettingField
        id="cost-electricity-price"
        label={t("cost.electricityPrice")}
        unit={`${symbol}/kWh`}
        value={settings.electricityPrice}
        parse={(text) => parseCostField(text, "price")}
        placeholder={t("cost.notGiven")}
        onCommit={(value) => CostSettingsService.setElectricityPrice(value)}
      />

      {printer ? (
        <SettingField
          key={printer.id}
          id="cost-printer-power"
          label={t("cost.printerPower")}
          unit="W"
          value={settings.printerPower[printer.id] ?? null}
          parse={(text) => parseCostField(text, "power")}
          placeholder={t("cost.notGiven")}
          errorValues={errorValues}
          onCommit={(value) =>
            CostSettingsService.setPrinterPower(printer.id, value)
          }
        />
      ) : (
        <p>{t("cost.noPrinter")}</p>
      )}

      {filament ? (
        <SettingField
          key={filament.id}
          id="cost-filament-price"
          label={t("cost.filamentPrice")}
          unit={`${symbol}/kg`}
          value={filamentPrice}
          parse={(text) => parseCostField(text, "price")}
          placeholder={t("cost.notGiven")}
          onCommit={(value) =>
            CostSettingsService.setFilamentPrice(filament, value)
          }
        />
      ) : (
        <p>{t("cost.noFilament")}</p>
      )}
    </div>
  );
}
