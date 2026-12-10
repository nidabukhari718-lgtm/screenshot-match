import { Download, Info, Mail, Printer, RotateCcw, Share2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { decodeValues, defaultValues, encodeValues, type Calculator, type Field, type Line, type Values } from "@/lib/calculators";
import { formatValue } from "@/lib/format";
import { useUsState } from "@/lib/state-context";
import { findState } from "@/lib/us-states";
import { cn } from "@/lib/utils";
import { DataTable } from "./ui";
import { Donut, LineChart } from "./charts";

type Raw = Record<string, string>;

function toRaw(values: Values): Raw {
  const out: Raw = {};
  for (const [k, v] of Object.entries(values)) out[k] = String(v);
  return out;
}

function parseField(field: Field, raw: string | undefined) {
  const text = (raw ?? "").replace(/[$,%\s]/g, "");
  const n = Number(text);
  const valid = text !== "" && Number.isFinite(n) && n >= field.min && n <= field.max;
  const value = Number.isFinite(n) && text !== "" ? Math.min(field.max, Math.max(field.min, n)) : field.def;
  return { valid, value };
}

const unit = (f: Field) => (f.kind === "money" ? { prefix: "$" } : f.kind === "percent" ? { suffix: "%" } : f.kind === "years" ? { suffix: "yr" } : {});

function toneClass(line: Line) {
  return line.tone === "positive" ? "text-positive-strong" : line.tone === "negative" ? "text-negative" : "";
}

const TABS = ["Summary", "Breakdown", "Amortization Schedule"] as const;
type Tab = (typeof TABS)[number];

export function CalculatorTool({ calc, encoded, stateCode }: { calc: Calculator; encoded?: string | undefined; stateCode?: string | undefined }) {
  const { taxRate, state } = useUsState();
  const urlState = findState(stateCode);
  const fromUrl = useMemo(() => decodeValues(calc, encoded), [calc, encoded]);
  const initial = useMemo(() => ({ ...defaultValues(calc, urlState?.taxRate), ...fromUrl }), [calc, urlState, fromUrl]);
  const [raw, setRaw] = useState<Raw>(() => toRaw(initial));
  const [tab, setTab] = useState<Tab>("Summary");
  const touched = useRef(new Set<string>());
  const resultRef = useRef<HTMLDivElement>(null);

  // Follow the visitor's saved state for the tax rate unless the link or the visitor set one.
  useEffect(() => {
    if (urlState) return;
    setRaw((prev) => {
      const next = { ...prev };
      for (const f of calc.fields) {
        if (f.stateTax && !touched.current.has(f.key) && fromUrl[f.key] === undefined) next[f.key] = String(taxRate);
      }
      return next;
    });
  }, [taxRate, calc, urlState, fromUrl]);

  const parsed = calc.fields.map((f) => ({ field: f, ...parseField(f, raw[f.key]) }));
  const values: Values = {};
  for (const p of parsed) values[p.field.key] = p.value;
  const result = calc.compute(values);
  const hasBreakdown = (result.breakdown?.length ?? 0) > 0;
  const tabs = TABS.filter((t) => (t === "Breakdown" ? hasBreakdown : t === "Amortization Schedule" ? !!result.schedule : true));
  const activeTab = tabs.includes(tab) ? tab : "Summary";
  const primaryText = formatValue(result.primary.value, result.primary.fmt);
  const stateName = urlState?.name ?? state?.name;

  const setField = (key: string, value: string) => {
    touched.current.add(key);
    setRaw((prev) => ({ ...prev, [key]: value }));
  };

  const shareUrl = () => `${window.location.origin}/calculators/${calc.slug}?v=${encodeURIComponent(encodeValues(values))}`;
  const summaryText = () =>
    [`${calc.name}`, `${result.primary.label}: ${primaryText}`, ...result.summary.map((l) => `${l.label}: ${formatValue(l.value, l.fmt)}`), "", shareUrl()].join("\n");

  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: calc.name, url: shareUrl() });
      else {
        await navigator.clipboard.writeText(shareUrl());
        toast.success("Link with your numbers copied");
      }
    } catch {
      /* cancelled */
    }
  };

  const save = () => {
    const lines: string[][] = [
      ["Input", "Value"],
      ...parsed.map((p) => [p.field.label, String(p.value)]),
      [],
      ["Result", "Value"],
      [result.primary.label, primaryText],
      ...result.summary.map((l) => [l.label, formatValue(l.value, l.fmt)]),
    ];
    if (result.schedule) {
      lines.push([], result.schedule.columns.map((c) => c.label));
      for (const row of result.schedule.rows) lines.push(result.schedule.columns.map((c) => String(Math.round((row[c.key] ?? 0) * 100) / 100)));
    }
    const csv = lines.map((l) => l.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${calc.slug}-results.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast.success("Results saved to your downloads");
  };

  const reset = () => {
    touched.current.clear();
    setRaw(toRaw(defaultValues(calc, urlState?.taxRate ?? taxRate)));
  };

  return (
    <div className="pb-24 lg:pb-0">
      <div className="glow-card grid gap-0 overflow-hidden rounded-3xl bg-card lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {/* Inputs */}
        <form
          className="p-5 sm:p-8"
          onSubmit={(e) => {
            e.preventDefault();
            resultRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
          }}
          noValidate
        >
          <h2 className="text-xl font-semibold">Your numbers</h2>
          {stateName && calc.fields.some((f) => f.stateTax) && (
            <p className="mt-1 text-sm text-muted-foreground">Using a typical property tax rate for {stateName}.</p>
          )}
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            {parsed.map(({ field: f, valid, value }) => {
              const u = unit(f);
              const id = `${calc.slug}-${f.key}`;
              return (
                <div key={f.key} className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <label htmlFor={id} className="text-sm font-medium">
                      {f.label}
                    </label>
                    {f.tip && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button type="button" className="inline-flex size-6 items-center justify-center rounded-full text-muted-foreground" aria-label={`About ${f.label}`}>
                            <Info className="size-4" aria-hidden="true" />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent className="max-w-60">{f.tip}</TooltipContent>
                      </Tooltip>
                    )}
                  </div>
                  <div className={cn("mt-1.5 flex min-h-12 items-center rounded-xl border bg-card focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/30", valid ? "border-input" : "border-negative")}>
                    {u.prefix && <span className="pl-3 text-muted-foreground">{u.prefix}</span>}
                    <input
                      id={id}
                      inputMode="decimal"
                      value={raw[f.key] ?? ""}
                      onChange={(e) => setField(f.key, e.target.value)}
                      aria-invalid={!valid}
                      aria-describedby={valid ? undefined : `${id}-err`}
                      className="tnum min-h-12 w-full min-w-0 bg-transparent px-3 font-mono text-base outline-hidden"
                    />
                    {u.suffix && <span className="pr-3 text-muted-foreground">{u.suffix}</span>}
                  </div>
                  <input
                    type="range"
                    min={f.min}
                    max={f.max}
                    step={f.step}
                    value={value}
                    onChange={(e) => setField(f.key, e.target.value)}
                    aria-label={`${f.label} slider`}
                    className="mt-2 h-6 w-full cursor-pointer accent-link"
                  />
                  {!valid && (
                    <p id={`${id}-err`} role="alert" className="mt-1 text-sm text-negative">
                      Please enter a number from {formatValue(f.min, "number")} to {formatValue(f.max, "number")}.
                    </p>
                  )}
                </div>
              );
            })}
          </div>
          <div className="no-print mt-6 flex flex-wrap gap-3">
            <Button type="submit" variant="gold" size="pill">
              Calculate
            </Button>
            <Button type="button" variant="soft" size="pill" onClick={reset}>
              <RotateCcw aria-hidden="true" /> Reset
            </Button>
          </div>
        </form>

        {/* Results */}
        <div className="border-t bg-background p-5 sm:p-8 lg:border-l lg:border-t-0">
          <div ref={resultRef} className="zone-dark rounded-3xl p-6" aria-live="polite">
            <p className="text-sm text-on-navy-muted">{result.primary.label}</p>
            <p data-testid="primary-result" className="tnum mt-1 font-mono text-4xl font-semibold text-gold sm:text-5xl">
              {primaryText}
            </p>
            <dl className="mt-5 grid gap-x-6 gap-y-3 border-t border-on-navy/15 pt-4 text-sm sm:grid-cols-2">
              {result.summary.slice(0, 4).map((l) => (
                <div key={l.label} className="min-w-0">
                  <dt className="text-on-navy-muted">{l.label}</dt>
                  <dd className="tnum font-mono text-base font-medium">{formatValue(l.value, l.fmt)}</dd>
                </div>
              ))}
            </dl>
          </div>
          {result.note && <p className="mt-3 rounded-xl bg-gold-tint px-4 py-3 text-sm">{result.note}</p>}
          {hasBreakdown && result.breakdown && (
            <div className="card-light mt-5 rounded-3xl p-5">
              <h3 className="mb-4 text-base font-semibold">{result.breakdownTitle ?? "Breakdown"}</h3>
              <Donut items={result.breakdown} title={result.breakdownTitle ?? "Breakdown"} />
            </div>
          )}
          {result.schedule && (
            <div className="card-light mt-5 rounded-3xl p-5">
              <h3 className="mb-3 text-base font-semibold">{result.schedule.chartTitle}</h3>
              <LineChart schedule={result.schedule} />
            </div>
          )}
          <div className="no-print mt-5 flex flex-wrap gap-2">
            <Button type="button" variant="soft" size="pillSm" onClick={share}>
              <Share2 aria-hidden="true" /> Share
            </Button>
            <Button type="button" variant="soft" size="pillSm" onClick={() => window.print()}>
              <Printer aria-hidden="true" /> Print
            </Button>
            <Button type="button" variant="soft" size="pillSm" onClick={save}>
              <Download aria-hidden="true" /> Save results
            </Button>
            <Button
              type="button"
              variant="soft"
              size="pillSm"
              onClick={() => {
                window.location.href = `mailto:?subject=${encodeURIComponent(`${calc.name} results`)}&body=${encodeURIComponent(summaryText())}`;
              }}
            >
              <Mail aria-hidden="true" /> Email
            </Button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-8">
        <div role="tablist" aria-label="Result details" className="flex gap-2 overflow-x-auto pb-2">
          {tabs.map((t) => (
            <button
              key={t}
              role="tab"
              type="button"
              id={`tab-${t}`}
              aria-selected={activeTab === t}
              aria-controls="result-panel"
              onClick={() => setTab(t)}
              className={cn(
                "min-h-12 shrink-0 rounded-full px-5 text-sm font-semibold",
                activeTab === t ? "bg-navy text-on-navy" : "border border-input bg-card text-foreground hover:bg-secondary",
              )}
            >
              {t === "Amortization Schedule" && !result.schedule?.columns.some((c) => c.key === "principal") ? "Year-by-Year Schedule" : t}
            </button>
          ))}
        </div>
        <div role="tabpanel" id="result-panel" aria-labelledby={`tab-${activeTab}`} className="mt-3">
          {activeTab === "Summary" && (
            <div className="card-light rounded-3xl p-2 sm:p-4">
              <dl className="divide-y">
                <div className="flex items-center justify-between gap-4 bg-gold-tint px-4 py-3 font-semibold first:rounded-t-2xl">
                  <dt>{result.primary.label}</dt>
                  <dd className="tnum font-mono">{primaryText}</dd>
                </div>
                {result.summary.map((l) => (
                  <div key={l.label} className="flex items-center justify-between gap-4 px-4 py-3">
                    <dt className="text-muted-foreground">{l.label}</dt>
                    <dd className={cn("tnum font-mono font-medium", toneClass(l))}>{formatValue(l.value, l.fmt)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
          {activeTab === "Breakdown" && result.breakdown && (
            <DataTable
              head={["Item", "Amount", "Share"]}
              totalLast
              rows={(() => {
                const total = result.breakdown.reduce((s, b) => s + b.value, 0);
                return [
                  ...result.breakdown.map((b) => [b.label, formatValue(b.value, "money2"), formatValue(total > 0 ? (b.value / total) * 100 : 0, "percent")]),
                  ["Total", formatValue(total, "money2"), "100%"],
                ];
              })()}
            />
          )}
          {activeTab === "Amortization Schedule" && result.schedule && (
            <div className="max-h-[32rem] overflow-y-auto rounded-2xl">
              <DataTable
                head={result.schedule.columns.map((c) => c.label)}
                rows={result.schedule.rows.map((row) => result.schedule!.columns.map((c) => formatValue(row[c.key] ?? 0, c.fmt)))}
              />
            </div>
          )}
        </div>
      </div>

      {/* Mobile sticky result bar */}
      <div className="zone-dark no-print fixed inset-x-0 bottom-0 z-40 border-t border-aqua/30 px-4 py-3 lg:hidden">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <div className="min-w-0">
            <p className="truncate text-xs text-on-navy-muted">{result.primary.label}</p>
            <p className="tnum truncate font-mono text-xl font-semibold text-gold">{primaryText}</p>
          </div>
          <Button type="button" variant="aqua" size="pillSm" onClick={share}>
            <Share2 aria-hidden="true" /> Share
          </Button>
        </div>
      </div>
    </div>
  );
}
