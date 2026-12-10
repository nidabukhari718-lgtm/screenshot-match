import { compactMoney, formatValue } from "@/lib/format";
import type { Schedule } from "@/lib/calculators";

const COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)", "var(--chart-6)"];
export const chartColor = (i: number) => COLORS[i % COLORS.length] ?? "var(--chart-1)";

/** Lightweight SVG charts: no chart library, so tool pages stay fast and render on the server. */
export function Donut({ items, title }: { items: { label: string; value: number }[]; title: string }) {
  const total = items.reduce((s, i) => s + i.value, 0);
  const r = 70;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className="grid items-center gap-6 sm:grid-cols-[180px_minmax(0,1fr)]">
      <svg viewBox="0 0 180 180" role="img" aria-label={title} className="mx-auto w-44">
        <circle cx="90" cy="90" r={r} fill="none" stroke="var(--secondary)" strokeWidth="22" />
        {total > 0 &&
          items.map((item, i) => {
            const len = (item.value / total) * c;
            const el = (
              <circle
                key={item.label}
                cx="90"
                cy="90"
                r={r}
                fill="none"
                stroke={chartColor(i)}
                strokeWidth="22"
                strokeDasharray={`${len} ${c - len}`}
                strokeDashoffset={-offset}
                transform="rotate(-90 90 90)"
              />
            );
            offset += len;
            return el;
          })}
        <text x="90" y="86" textAnchor="middle" className="fill-muted-foreground text-[11px]">
          Total
        </text>
        <text x="90" y="106" textAnchor="middle" className="fill-foreground font-mono text-[17px] font-semibold">
          {compactMoney(total)}
        </text>
      </svg>
      <ul className="min-w-0 space-y-2 text-sm">
        {items.map((item, i) => (
          <li key={item.label} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2">
            <span className="size-3 rounded-full" style={{ backgroundColor: chartColor(i) }} aria-hidden="true" />
            <span className="truncate text-muted-foreground">{item.label}</span>
            <span className="tnum font-mono font-medium">{formatValue(item.value, "money")}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function LineChart({ schedule }: { schedule: Schedule }) {
  const W = 640;
  const H = 260;
  const pad = { l: 58, r: 14, t: 14, b: 30 };
  const rows = schedule.rows;
  const xs = rows.map((r) => r[schedule.xKey] ?? 0);
  const all = rows.flatMap((r) => schedule.chart.map((s) => r[s.key] ?? 0));
  const yMax = Math.max(1, ...all);
  const yMin = Math.min(0, ...all);
  const xMin = Math.min(...xs);
  const xMax = Math.max(...xs);
  const px = (x: number) => pad.l + (xMax === xMin ? 0.5 : (x - xMin) / (xMax - xMin)) * (W - pad.l - pad.r);
  const py = (y: number) => pad.t + (1 - (y - yMin) / (yMax - yMin)) * (H - pad.t - pad.b);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => yMin + t * (yMax - yMin));
  const xTicks = [xMin, Math.round((xMin + xMax) / 2), xMax].filter((v, i, a) => a.indexOf(v) === i);
  if (rows.length === 0) return null;
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={schedule.chartTitle} className="w-full">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={py(t)} y2={py(t)} stroke="var(--border)" strokeWidth="1" />
            <text x={pad.l - 8} y={py(t) + 4} textAnchor="end" className="fill-muted-foreground font-mono text-[11px]">
              {compactMoney(t)}
            </text>
          </g>
        ))}
        {xTicks.map((x) => (
          <text key={x} x={px(x)} y={H - 8} textAnchor="middle" className="fill-muted-foreground font-mono text-[11px]">
            Yr {x}
          </text>
        ))}
        {schedule.chart.map((s, i) => {
          const d = rows.map((r, n) => `${n === 0 ? "M" : "L"}${px(r[schedule.xKey] ?? 0).toFixed(1)},${py(r[s.key] ?? 0).toFixed(1)}`).join(" ");
          return <path key={s.key} d={d} fill="none" stroke={chartColor(i)} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />;
        })}
      </svg>
      <figcaption className="mt-2 flex flex-wrap gap-4 text-sm text-muted-foreground">
        {schedule.chart.map((s, i) => (
          <span key={s.key} className="flex items-center gap-2">
            <span className="h-1 w-5 rounded-full" style={{ backgroundColor: chartColor(i) }} aria-hidden="true" />
            {s.label}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
