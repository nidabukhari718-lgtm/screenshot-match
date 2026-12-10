import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { monthlyPayment } from "@/lib/calculators";
import { formatValue } from "@/lib/format";

const input = "tnum min-h-12 w-full min-w-0 rounded-xl border border-on-navy/25 bg-navy/60 px-3 font-mono text-base text-on-navy";

export function QuickMortgage() {
  const [v, setV] = useState({ price: "400000", down: "20", rate: "6.5", term: "30" });
  const n = (s: string, fallback: number) => {
    const x = Number(s.replace(/[$,%\s]/g, ""));
    return s.trim() !== "" && Number.isFinite(x) && x >= 0 ? x : fallback;
  };
  const price = n(v.price, 0);
  const down = Math.min(100, n(v.down, 0));
  const rate = Math.min(25, n(v.rate, 0));
  const term = n(v.term, 30);
  const payment = monthlyPayment(price * (1 - down / 100), rate, term);
  const set = (key: keyof typeof v) => (e: { target: { value: string } }) => setV((p) => ({ ...p, [key]: e.target.value }));

  return (
    <div className="glass rounded-3xl p-5 sm:p-6">
      <p className="font-display text-lg font-semibold">Quick mortgage payment</p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <label className="col-span-2 grid gap-1 text-sm text-on-navy-muted">
          Home price ($)
          <input inputMode="decimal" value={v.price} onChange={set("price")} className={input} />
        </label>
        <label className="grid gap-1 text-sm text-on-navy-muted">
          Down payment (%)
          <input inputMode="decimal" value={v.down} onChange={set("down")} className={input} />
        </label>
        <label className="grid gap-1 text-sm text-on-navy-muted">
          Rate (%)
          <input inputMode="decimal" value={v.rate} onChange={set("rate")} className={input} />
        </label>
        <label className="col-span-2 grid gap-1 text-sm text-on-navy-muted">
          Term
          <select value={v.term} onChange={set("term")} className={input}>
            <option value="30">30 years</option>
            <option value="20">20 years</option>
            <option value="15">15 years</option>
            <option value="10">10 years</option>
          </select>
        </label>
      </div>
      <div className="mt-5 rounded-2xl bg-navy/70 p-4" aria-live="polite">
        <p className="text-sm text-on-navy-muted">Principal & interest per month</p>
        <p data-testid="quick-result" className="tnum font-mono text-4xl font-semibold text-gold">
          {formatValue(payment, "money")}
        </p>
      </div>
      <Link
        to="/calculators/$slug"
        params={{ slug: "mortgage-payment" }}
        search={{ v: `price:${price},downPct:${down},rate:${rate},term:${term}` }}
        className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-aqua underline-offset-4 hover:underline"
      >
        Add taxes, insurance and a full schedule <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </div>
  );
}
