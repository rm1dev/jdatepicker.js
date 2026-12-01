const formatters = {
  fa: new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 20 }),
  en: new Intl.NumberFormat("en-US", { maximumFractionDigits: 20 }),
};

function validColor(value) {
  if (typeof value !== "string") return undefined;
  const color = value.trim();
  return color && globalThis.CSS?.supports("color", color) ? color : undefined;
}

function findPrice(prices, key) {
  if (typeof prices === "function") return prices(key);
  if (prices instanceof Map) return prices.get(key);
  if (prices && Object.hasOwn(prices, key)) return prices[key];
}

export function getDayPrice(prices, key, language, fallbackColor) {
  const entry = findPrice(prices, key);
  const value = typeof entry === "number" ? entry : entry?.price;
  if (!Number.isFinite(value)) return null;

  const formatter = language === "fa" ? formatters.fa : formatters.en;
  return {
    text: formatter.format(value),
    color: validColor(entry?.color) ?? validColor(fallbackColor),
  };
}
