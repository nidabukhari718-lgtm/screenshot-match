import { describe, expect, it } from "vitest";
import { CALCULATORS, defaultValues, getCalculator, monthlyPayment, amortize } from "@/lib/calculators";

describe("mortgage math", () => {
  it("computes the standard fixed-rate payment", () => {
    // $320,000 at 6.5% for 30 years is a well-known $2,022.62 per month.
    expect(monthlyPayment(320000, 6.5, 30)).toBeCloseTo(2022.62, 2);
  });

  it("pays the loan down to zero by the end of the term", () => {
    const am = amortize(320000, 6.5, 30);
    expect(am.rows).toHaveLength(30);
    expect(am.rows.at(-1)?.balance).toBeCloseTo(0, 0);
    expect(am.totalInterest).toBeCloseTo(2022.62 * 360 - 320000, -2);
  });

  it("adds tax and insurance on top of principal and interest", () => {
    const calc = getCalculator("mortgage-payment")!;
    const r = calc.compute({ price: 400000, downPct: 20, rate: 6.5, term: 30, taxRate: 1.2, insurance: 1800, hoa: 0 });
    expect(r.primary.value).toBeCloseTo(2022.62 + 400 + 150, 1);
  });
});

describe("investment math", () => {
  it("cap rate is NOI over price", () => {
    const r = getCalculator("cap-rate")!.compute({ price: 500000, income: 60000, vacancy: 0, expenses: 20000 });
    expect(r.primary.value).toBeCloseTo(8, 6);
  });

  it("seller net proceeds subtracts payoff, commission, closing and repairs", () => {
    const r = getCalculator("seller-net-proceeds")!.compute({ price: 400000, payoff: 200000, commission: 5, closing: 1, repairs: 1000 });
    expect(r.primary.value).toBe(400000 - 200000 - 20000 - 4000 - 1000);
  });
});

describe("every calculator", () => {
  it.each(CALCULATORS.map((c) => [c.slug, c] as const))("%s returns a finite result for its defaults", (_slug, calc) => {
    const r = calc.compute(defaultValues(calc));
    expect(Number.isFinite(r.primary.value)).toBe(true);
    for (const line of r.summary) expect(Number.isFinite(line.value)).toBe(true);
  });
});
