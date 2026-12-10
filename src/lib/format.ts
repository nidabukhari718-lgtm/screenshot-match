export type Fmt = "money" | "money2" | "percent" | "number" | "years" | "months";

const usd0 = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});
const usd2 = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const num = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

export function formatValue(value: number, fmt: Fmt): string {
  if (!Number.isFinite(value)) return "—";
  switch (fmt) {
    case "money":
      return usd0.format(Math.round(value));
    case "money2":
      return usd2.format(value);
    case "percent":
      return `${num.format(value)}%`;
    case "years":
      return `${num.format(value)} yr`;
    case "months": {
      const m = Math.round(value);
      const y = Math.floor(m / 12);
      const rest = m % 12;
      if (y === 0) return `${rest} mo`;
      return rest === 0 ? `${y} yr` : `${y} yr ${rest} mo`;
    }
    default:
      return num.format(value);
  }
}

export function compactMoney(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";
  if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(abs >= 10_000_000 ? 0 : 1)}M`;
  if (abs >= 1_000) return `${sign}$${Math.round(abs / 1_000)}k`;
  return `${sign}$${Math.round(abs)}`;
}
