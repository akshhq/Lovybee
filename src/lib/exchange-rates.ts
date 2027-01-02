// Display-only central-bank reference rates. Never use for checkout or stock.
export const currencies = ["INR", "USD", "EUR", "GBP", "AED", "CAD", "AUD"] as const;
export type Currency = typeof currencies[number];
export type ReferenceRate = { rate: number; date: string };
export type Rates = Partial<Record<Currency, ReferenceRate>>;
export function isCurrency(value: string): value is Currency {
  return (currencies as readonly string[]).includes(value);
}
export const ratesUrl = "https://api.frankfurter.dev/v2/rates?base=INR&quotes=USD,EUR,GBP,AED,CAD,AUD";
export function parseRates(value: unknown, now = Date.now()): Rates {
  if (!Array.isArray(value) || value.length > 30) throw Error("Invalid exchange rates");
  const rates: Rates = {};
  for (const item of value as unknown[]) {
    if (!item || typeof item !== "object") continue;
    const row=item as Record<string,unknown>;
    if (row.base !== "INR" || typeof row.quote !== "string"
      || !isCurrency(row.quote) || row.quote === "INR" || typeof row.rate !== "number"
      || !Number.isFinite(row.rate) || row.rate <= 0 || row.rate > 1000
      || typeof row.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(row.date)) continue;
    const timestamp = Date.parse(row.date + "T00:00:00Z");
    if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString().slice(0,10) !== row.date
      || timestamp > now+86400000 || now-timestamp > 10*86400000) continue;
    if (rates[row.quote] && rates[row.quote]!.date >= row.date) continue;
    rates[row.quote] = {rate:row.rate,date:row.date};
  }
  if (!Object.keys(rates).length) throw Error("Exchange rates unavailable");
  return rates;
}
export function formatEstimate(paise:number,currency:Currency,reference?:ReferenceRate):string|null {
  if (currency === "INR" || !reference || !Number.isSafeInteger(paise) || paise < 0
    || !Number.isFinite(reference.rate) || reference.rate <= 0) return null;
  return new Intl.NumberFormat("en-IN",{style:"currency",currency,currencyDisplay:"code"}).format(paise/100*reference.rate);
}
