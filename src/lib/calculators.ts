import type { Fmt } from "./format";

// Pure calculator definitions: no React, no icons, so the math is unit-testable.
// Adding a calculator = one entry here; the tool page template renders it automatically.

export type CategoryId =
  | "mortgage"
  | "affordability"
  | "buying"
  | "selling"
  | "rental"
  | "investment"
  | "tax-insurance"
  | "closing-costs"
  | "refinance"
  | "rent-vs-buy";

export type Persona = "buyer" | "seller" | "landlord" | "investor";
export type FieldKind = "money" | "percent" | "years" | "number";

export interface Field {
  key: string;
  label: string;
  kind: FieldKind;
  def: number;
  min: number;
  max: number;
  step: number;
  tip?: string;
  /** Default follows the visitor's selected state property tax rate. */
  stateTax?: boolean;
}

export interface Line {
  label: string;
  value: number;
  fmt: Fmt;
  tone?: "positive" | "negative";
}

export interface Schedule {
  xKey: string;
  columns: { key: string; label: string; fmt: Fmt }[];
  rows: Record<string, number>[];
  chart: { key: string; label: string }[];
  chartTitle: string;
}

export interface CalcResult {
  primary: Line;
  summary: Line[];
  breakdown?: { label: string; value: number }[];
  breakdownTitle?: string;
  schedule?: Schedule;
  note?: string;
}

export type Values = Record<string, number>;

export interface Calculator {
  slug: string;
  name: string;
  short: string;
  category: CategoryId;
  personas: Persona[];
  popular?: boolean;
  fields: Field[];
  compute: (v: Values) => CalcResult;
  formula: string;
  how: string;
  assumptions: string[];
  faqs: { q: string; a: string }[];
}

const g = (v: Values, key: string): number => v[key] ?? 0;

/** Monthly principal & interest payment. */
export function monthlyPayment(principal: number, annualRatePct: number, years: number): number {
  const n = Math.round(years * 12);
  if (principal <= 0 || n <= 0) return 0;
  const r = annualRatePct / 1200;
  if (r === 0) return principal / n;
  return (principal * r) / (1 - Math.pow(1 + r, -n));
}

export interface AmortYear {
  year: number;
  principal: number;
  interest: number;
  balance: number;
}

export function amortize(principal: number, annualRatePct: number, years: number, extra = 0) {
  const base = monthlyPayment(principal, annualRatePct, years);
  const r = annualRatePct / 1200;
  const rows: AmortYear[] = [];
  let balance = principal;
  let totalInterest = 0;
  let months = 0;
  let yp = 0;
  let yi = 0;
  const maxMonths = Math.round(years * 12);
  while (balance > 0.005 && months < maxMonths) {
    const interest = balance * r;
    const princ = Math.min(balance, base + extra - interest);
    if (princ <= 0) break;
    balance -= princ;
    totalInterest += interest;
    yp += princ;
    yi += interest;
    months += 1;
    if (months % 12 === 0 || balance <= 0.005 || months === maxMonths) {
      rows.push({
        year: Math.ceil(months / 12),
        principal: yp,
        interest: yi,
        balance: Math.max(0, balance),
      });
      yp = 0;
      yi = 0;
    }
  }
  return { payment: base, rows, totalInterest, months };
}

function balanceAfter(principal: number, annualRatePct: number, years: number, afterYears: number) {
  const rows = amortize(principal, annualRatePct, years).rows;
  if (afterYears <= 0) return principal;
  const row = rows[Math.min(afterYears, rows.length) - 1];
  return afterYears > rows.length ? 0 : (row?.balance ?? 0);
}

const money = (key: string, label: string, def: number, max: number, step: number, tip?: string): Field =>
  tip ? { key, label, kind: "money", def, min: 0, max, step, tip } : { key, label, kind: "money", def, min: 0, max, step };
const pct = (key: string, label: string, def: number, max: number, step: number, tip?: string): Field =>
  tip ? { key, label, kind: "percent", def, min: 0, max, step, tip } : { key, label, kind: "percent", def, min: 0, max, step };
const yrs = (key: string, label: string, def: number, max = 40): Field => ({
  key,
  label,
  kind: "years",
  def,
  min: 1,
  max,
  step: 1,
});
const taxField: Field = {
  key: "taxRate",
  label: "Property tax rate",
  kind: "percent",
  def: 0.99,
  min: 0,
  max: 4,
  step: 0.01,
  tip: "Yearly property tax as a percent of home value. Pick your state in the header to load a typical rate.",
  stateTax: true,
};

export const CALCULATORS: Calculator[] = [
  {
    slug: "mortgage-payment",
    name: "Mortgage Payment Calculator",
    short: "Monthly payment with principal, interest, taxes, insurance and PMI.",
    category: "mortgage",
    personas: ["buyer", "investor"],
    popular: true,
    fields: [
      money("price", "Home price", 400000, 3000000, 5000),
      pct("downPct", "Down payment", 20, 100, 0.5, "Percent of the home price paid up front."),
      pct("rate", "Interest rate", 6.5, 15, 0.05),
      yrs("term", "Loan term", 30),
      taxField,
      money("insurance", "Home insurance (per year)", 1800, 20000, 50),
      money("hoa", "HOA dues (per month)", 0, 2000, 10),
    ],
    compute: (v) => {
      const price = g(v, "price");
      const down = (price * g(v, "downPct")) / 100;
      const loan = Math.max(0, price - down);
      const am = amortize(loan, g(v, "rate"), g(v, "term"));
      const tax = (price * g(v, "taxRate")) / 1200;
      const ins = g(v, "insurance") / 12;
      const hoa = g(v, "hoa");
      const pmi = g(v, "downPct") < 20 ? (loan * 0.005) / 12 : 0;
      const total = am.payment + tax + ins + hoa + pmi;
      const breakdown = [
        { label: "Principal & interest", value: am.payment },
        { label: "Property tax", value: tax },
        { label: "Home insurance", value: ins },
        { label: "HOA dues", value: hoa },
        { label: "PMI", value: pmi },
      ].filter((b) => b.value > 0);
      return {
        primary: { label: "Estimated monthly payment", value: total, fmt: "money" },
        breakdown,
        breakdownTitle: "Monthly payment breakdown",
        summary: [
          { label: "Loan amount", value: loan, fmt: "money" },
          { label: "Down payment", value: down, fmt: "money" },
          { label: "Principal & interest", value: am.payment, fmt: "money2" },
          { label: "Total interest paid", value: am.totalInterest, fmt: "money" },
          { label: "Total of loan payments", value: loan + am.totalInterest, fmt: "money" },
        ],
        schedule: {
          xKey: "year",
          chartTitle: "Loan balance over time",
          chart: [{ key: "balance", label: "Remaining balance" }],
          columns: [
            { key: "year", label: "Year", fmt: "number" },
            { key: "principal", label: "Principal", fmt: "money" },
            { key: "interest", label: "Interest", fmt: "money" },
            { key: "balance", label: "Balance", fmt: "money" },
          ],
          rows: am.rows.map((r) => ({ ...r })),
        },
        ...(pmi > 0
          ? { note: "PMI is estimated at 0.5% of the loan per year because the down payment is under 20%." }
          : {}),
      };
    },
    formula: "M = P × r ÷ (1 − (1 + r)^−n)",
    how: "P is the loan amount (price minus down payment), r is the monthly interest rate (annual rate ÷ 12) and n is the number of monthly payments. Property tax, insurance, HOA dues and PMI are added on top to show the full monthly housing cost.",
    assumptions: [
      "Fixed interest rate for the whole term.",
      "Property tax is a flat percent of the purchase price and does not grow.",
      "PMI of 0.5% of the loan per year applies when the down payment is under 20%.",
    ],
    faqs: [
      { q: "What is included in a mortgage payment?", a: "Most payments include principal, interest, property taxes and homeowners insurance (PITI). You may also pay HOA dues and private mortgage insurance." },
      { q: "How does the down payment change my payment?", a: "A larger down payment lowers the loan amount, which lowers principal and interest, and at 20% or more it usually removes PMI." },
    ],
  },
  {
    slug: "extra-payment",
    name: "Extra Mortgage Payment Calculator",
    short: "See how much interest and time extra monthly payments save.",
    category: "mortgage",
    personas: ["buyer"],
    fields: [
      money("balance", "Loan balance", 300000, 3000000, 5000),
      pct("rate", "Interest rate", 6.5, 15, 0.05),
      yrs("term", "Years remaining", 30),
      money("extra", "Extra payment (per month)", 200, 5000, 25),
    ],
    compute: (v) => {
      const base = amortize(g(v, "balance"), g(v, "rate"), g(v, "term"));
      const fast = amortize(g(v, "balance"), g(v, "rate"), g(v, "term"), g(v, "extra"));
      const rows = base.rows.map((r, i) => ({
        year: r.year,
        baseline: r.balance,
        withExtra: fast.rows[i]?.balance ?? 0,
      }));
      return {
        primary: { label: "Interest saved", value: base.totalInterest - fast.totalInterest, fmt: "money", tone: "positive" },
        summary: [
          { label: "Time saved", value: base.months - fast.months, fmt: "months", tone: "positive" },
          { label: "New payoff time", value: fast.months, fmt: "months" },
          { label: "Regular payment", value: base.payment, fmt: "money2" },
          { label: "Payment with extra", value: base.payment + g(v, "extra"), fmt: "money2" },
          { label: "Interest without extra", value: base.totalInterest, fmt: "money" },
          { label: "Interest with extra", value: fast.totalInterest, fmt: "money" },
        ],
        schedule: {
          xKey: "year",
          chartTitle: "Balance with and without extra payments",
          chart: [
            { key: "baseline", label: "Regular payments" },
            { key: "withExtra", label: "With extra payments" },
          ],
          columns: [
            { key: "year", label: "Year", fmt: "number" },
            { key: "baseline", label: "Regular balance", fmt: "money" },
            { key: "withExtra", label: "Balance with extra", fmt: "money" },
          ],
          rows,
        },
      };
    },
    formula: "Interest saved = interest(regular schedule) − interest(schedule with extra)",
    how: "Both payoff schedules are built month by month. Every extra dollar goes straight to principal, so less interest accrues the next month and the loan ends sooner.",
    assumptions: ["The extra amount is paid every month from now on.", "No prepayment penalty.", "Fixed interest rate."],
    faqs: [
      { q: "Is it better to pay extra monthly or yearly?", a: "Monthly extra payments reduce the balance sooner, so they save slightly more interest than one equal lump sum at year end." },
    ],
  },
  {
    slug: "home-affordability",
    name: "Home Affordability Calculator",
    short: "Estimate the home price your income and debts can support.",
    category: "affordability",
    personas: ["buyer"],
    popular: true,
    fields: [
      money("income", "Household income (per year)", 95000, 1000000, 1000),
      money("debts", "Monthly debt payments", 500, 10000, 25, "Car loans, student loans, credit card minimums."),
      money("down", "Down payment saved", 40000, 1000000, 1000),
      pct("rate", "Interest rate", 6.5, 15, 0.05),
      yrs("term", "Loan term", 30),
      pct("dti", "Max debt-to-income ratio", 36, 50, 1, "Share of gross income lenders allow for all debts, housing included."),
      taxField,
      money("insurance", "Home insurance (per year)", 1800, 20000, 50),
    ],
    compute: (v) => {
      const housing = Math.max(0, ((g(v, "income") / 12) * g(v, "dti")) / 100 - g(v, "debts"));
      const k = monthlyPayment(1, g(v, "rate"), g(v, "term"));
      const t = g(v, "taxRate") / 1200;
      const ins = g(v, "insurance") / 12;
      const down = g(v, "down");
      const loan = k + t > 0 ? Math.max(0, (housing - ins - down * t) / (k + t)) : 0;
      const price = loan > 0 ? loan + down : 0;
      const pi = loan * k;
      const tax = price * t;
      return {
        primary: { label: "Home price you can afford", value: price, fmt: "money" },
        breakdown: [
          { label: "Principal & interest", value: pi },
          { label: "Property tax", value: tax },
          { label: "Home insurance", value: loan > 0 ? ins : 0 },
        ].filter((b) => b.value > 0),
        breakdownTitle: "Monthly housing budget",
        summary: [
          { label: "Max monthly housing payment", value: housing, fmt: "money" },
          { label: "Loan amount", value: loan, fmt: "money" },
          { label: "Down payment share", value: price > 0 ? (down / price) * 100 : 0, fmt: "percent" },
          { label: "Principal & interest", value: pi, fmt: "money2" },
        ],
        ...(loan <= 0 ? { note: "Your current debts use up the whole budget at this ratio. Try lowering debts or raising the ratio." } : {}),
      };
    },
    formula: "Housing budget = income ÷ 12 × DTI − monthly debts",
    how: "The housing budget is what is left of your allowed debt-to-income share after existing debts. The calculator then finds the largest loan whose principal, interest, tax and insurance fit inside that budget and adds your down payment.",
    assumptions: ["Gross (pre-tax) income.", "No PMI or HOA dues.", "Lenders may use different ratios than the one entered."],
    faqs: [
      { q: "What debt-to-income ratio do lenders use?", a: "Many conventional lenders look for a total ratio around 36% and may go to 43% or higher with strong credit. Use the ratio your lender quotes." },
    ],
  },
  {
    slug: "debt-to-income",
    name: "Debt-to-Income (DTI) Calculator",
    short: "Check your front-end and back-end DTI before you apply.",
    category: "affordability",
    personas: ["buyer"],
    fields: [
      money("income", "Gross income (per month)", 7500, 100000, 100),
      money("housing", "Housing payment", 2100, 20000, 25),
      money("car", "Car loans", 450, 5000, 25),
      money("student", "Student loans", 250, 5000, 25),
      money("cards", "Credit card minimums", 150, 5000, 25),
      money("other", "Other debts", 0, 5000, 25),
    ],
    compute: (v) => {
      const income = g(v, "income");
      const other = g(v, "car") + g(v, "student") + g(v, "cards") + g(v, "other");
      const debts = g(v, "housing") + other;
      const back = income > 0 ? (debts / income) * 100 : 0;
      const front = income > 0 ? (g(v, "housing") / income) * 100 : 0;
      return {
        primary: { label: "Back-end DTI", value: back, fmt: "percent", ...(back > 43 ? { tone: "negative" as const } : {}) },
        breakdown: [
          { label: "Housing", value: g(v, "housing") },
          { label: "Car loans", value: g(v, "car") },
          { label: "Student loans", value: g(v, "student") },
          { label: "Credit cards", value: g(v, "cards") },
          { label: "Other", value: g(v, "other") },
        ].filter((b) => b.value > 0),
        breakdownTitle: "Monthly debts",
        summary: [
          { label: "Front-end DTI (housing only)", value: front, fmt: "percent" },
          { label: "Total monthly debts", value: debts, fmt: "money" },
          { label: "Income left after debts", value: income - debts, fmt: "money" },
          { label: "Room before 36%", value: income * 0.36 - debts, fmt: "money", tone: income * 0.36 - debts >= 0 ? "positive" : "negative" },
          { label: "Room before 43%", value: income * 0.43 - debts, fmt: "money", tone: income * 0.43 - debts >= 0 ? "positive" : "negative" },
        ],
      };
    },
    formula: "DTI = total monthly debt payments ÷ gross monthly income × 100",
    how: "Front-end DTI counts only the housing payment. Back-end DTI adds every other recurring debt payment. Both are divided by gross monthly income.",
    assumptions: ["Uses gross income before taxes.", "Utilities, groceries and other living costs are not debts."],
    faqs: [{ q: "What is a good DTI?", a: "Lower is better. Many lenders prefer 36% or less and often cap conventional loans near 43%." }],
  },
  {
    slug: "down-payment",
    name: "Down Payment Calculator",
    short: "Cash needed to close and how long it takes to save it.",
    category: "buying",
    personas: ["buyer"],
    popular: true,
    fields: [
      money("price", "Home price", 400000, 3000000, 5000),
      pct("downPct", "Down payment", 10, 100, 0.5),
      pct("closingPct", "Closing costs", 3, 8, 0.1, "Typically 2% to 5% of the price for buyers."),
      money("saved", "Already saved", 15000, 1000000, 500),
      money("monthly", "Monthly savings", 1500, 20000, 50),
    ],
    compute: (v) => {
      const down = (g(v, "price") * g(v, "downPct")) / 100;
      const closing = (g(v, "price") * g(v, "closingPct")) / 100;
      const need = down + closing;
      const gap = Math.max(0, need - g(v, "saved"));
      const months = g(v, "monthly") > 0 ? Math.ceil(gap / g(v, "monthly")) : 0;
      return {
        primary: { label: "Cash needed to close", value: need, fmt: "money" },
        breakdown: [
          { label: "Down payment", value: down },
          { label: "Closing costs", value: closing },
        ].filter((b) => b.value > 0),
        breakdownTitle: "Where the cash goes",
        summary: [
          { label: "Down payment", value: down, fmt: "money" },
          { label: "Estimated closing costs", value: closing, fmt: "money" },
          { label: "Loan amount", value: g(v, "price") - down, fmt: "money" },
          { label: "Still to save", value: gap, fmt: "money" },
          { label: "Time to reach goal", value: months, fmt: "months" },
        ],
        ...(gap > 0 && g(v, "monthly") <= 0 ? { note: "Add a monthly savings amount to see how long the goal takes." } : {}),
      };
    },
    formula: "Cash to close = price × down % + price × closing cost %",
    how: "The down payment and estimated closing costs are added together, your current savings are subtracted, and the gap is divided by your monthly savings.",
    assumptions: ["Savings earn no interest.", "Closing costs are a flat percent of the price."],
    faqs: [{ q: "Do I need 20% down?", a: "No. Many loans allow less, but under 20% a conventional loan usually adds private mortgage insurance." }],
  },
  {
    slug: "price-per-square-foot",
    name: "Price per Square Foot Calculator",
    short: "Compare a listing against nearby homes on a per-square-foot basis.",
    category: "buying",
    personas: ["buyer", "seller", "investor"],
    fields: [
      money("price", "Listing price", 425000, 5000000, 5000),
      { key: "sqft", label: "Living area (sq ft)", kind: "number", def: 2100, min: 100, max: 20000, step: 10 },
      money("comp", "Comparable price per sq ft", 195, 3000, 1, "Average of similar recently sold homes nearby."),
    ],
    compute: (v) => {
      const ppsf = g(v, "sqft") > 0 ? g(v, "price") / g(v, "sqft") : 0;
      const compValue = g(v, "comp") * g(v, "sqft");
      const diff = g(v, "price") - compValue;
      return {
        primary: { label: "Price per square foot", value: ppsf, fmt: "money2" },
        summary: [
          { label: "Value at comparable rate", value: compValue, fmt: "money" },
          { label: diff > 0 ? "Listing is above comparables by" : "Listing is below comparables by", value: Math.abs(diff), fmt: "money", tone: diff > 0 ? "negative" : "positive" },
          { label: "Difference per sq ft", value: Math.abs(ppsf - g(v, "comp")), fmt: "money2" },
        ],
      };
    },
    formula: "Price per sq ft = price ÷ living area",
    how: "Divide the price by the finished living area, then multiply the comparable rate by the same area to see what the home would cost at neighborhood pricing.",
    assumptions: ["Living area excludes garages and unfinished space.", "Comparables are similar in age, condition and location."],
    faqs: [{ q: "Is price per square foot enough to value a home?", a: "It is a quick screen, not an appraisal. Lot size, condition, layout and location can justify big differences." }],
  },
  {
    slug: "seller-net-proceeds",
    name: "Seller Net Proceeds Calculator",
    short: "What you walk away with after payoff, commission and closing costs.",
    category: "selling",
    personas: ["seller"],
    popular: true,
    fields: [
      money("price", "Sale price", 450000, 5000000, 5000),
      money("payoff", "Mortgage payoff", 240000, 5000000, 5000),
      pct("commission", "Agent commission", 5.5, 10, 0.1),
      pct("closing", "Seller closing costs", 1.5, 6, 0.1, "Title, escrow, transfer taxes and similar fees."),
      money("repairs", "Repairs & concessions", 4000, 200000, 500),
    ],
    compute: (v) => {
      const commission = (g(v, "price") * g(v, "commission")) / 100;
      const closing = (g(v, "price") * g(v, "closing")) / 100;
      const net = g(v, "price") - g(v, "payoff") - commission - closing - g(v, "repairs");
      return {
        primary: { label: "Estimated net proceeds", value: net, fmt: "money", tone: net >= 0 ? "positive" : "negative" },
        breakdown: [
          { label: "Net to you", value: Math.max(0, net) },
          { label: "Mortgage payoff", value: g(v, "payoff") },
          { label: "Commission", value: commission },
          { label: "Closing costs", value: closing },
          { label: "Repairs & concessions", value: g(v, "repairs") },
        ].filter((b) => b.value > 0),
        breakdownTitle: "Where the sale price goes",
        summary: [
          { label: "Agent commission", value: commission, fmt: "money" },
          { label: "Seller closing costs", value: closing, fmt: "money" },
          { label: "Total selling costs", value: commission + closing + g(v, "repairs"), fmt: "money" },
          { label: "Share of price you keep", value: g(v, "price") > 0 ? (net / g(v, "price")) * 100 : 0, fmt: "percent" },
        ],
      };
    },
    formula: "Net = sale price − mortgage payoff − commission − closing costs − repairs",
    how: "Commission and closing costs are calculated as a percent of the sale price, then every cost is subtracted from the price along with your remaining loan balance.",
    assumptions: ["No capital gains tax is included.", "Payoff equals your current loan balance plus any payoff fees."],
    faqs: [{ q: "Are selling costs negotiable?", a: "Commission rates and who pays certain fees are often negotiable. Ask for a written estimate before you list." }],
  },
  {
    slug: "real-estate-commission",
    name: "Real Estate Commission Calculator",
    short: "Total commission and how it splits between agents.",
    category: "selling",
    personas: ["seller"],
    fields: [
      money("price", "Sale price", 450000, 5000000, 5000),
      pct("rate", "Total commission rate", 5.5, 10, 0.1),
      pct("listShare", "Listing side share", 50, 100, 1, "Share of the total commission kept by the listing brokerage."),
    ],
    compute: (v) => {
      const total = (g(v, "price") * g(v, "rate")) / 100;
      const listing = (total * g(v, "listShare")) / 100;
      return {
        primary: { label: "Total commission", value: total, fmt: "money" },
        breakdown: [
          { label: "Listing side", value: listing },
          { label: "Buyer side", value: total - listing },
        ].filter((b) => b.value > 0),
        breakdownTitle: "Commission split",
        summary: [
          { label: "Listing side", value: listing, fmt: "money" },
          { label: "Buyer side", value: total - listing, fmt: "money" },
          { label: "Cost of each 1%", value: g(v, "price") / 100, fmt: "money" },
          { label: "Price after commission", value: g(v, "price") - total, fmt: "money" },
        ],
      };
    },
    formula: "Commission = sale price × commission rate",
    how: "The total commission is the sale price times the agreed rate. It is then divided between the listing and buyer sides using the share you enter.",
    assumptions: ["Commission is a flat percent of the final sale price."],
    faqs: [{ q: "Who pays the commission?", a: "It depends on your agreements. Sellers and buyers can each negotiate their own agent's fee." }],
  },
  {
    slug: "rental-cash-flow",
    name: "Rental Cash Flow Calculator",
    short: "Monthly cash flow after vacancy, expenses and the mortgage.",
    category: "rental",
    personas: ["landlord", "investor"],
    popular: true,
    fields: [
      money("rent", "Monthly rent", 2400, 30000, 25),
      pct("vacancy", "Vacancy", 5, 50, 0.5),
      money("mortgage", "Mortgage payment (P&I)", 1450, 20000, 25),
      money("taxes", "Property tax (per month)", 300, 5000, 10),
      money("insurance", "Insurance (per month)", 110, 2000, 5),
      pct("maintenance", "Maintenance (of rent)", 8, 30, 0.5),
      pct("management", "Management (of rent)", 8, 20, 0.5),
      money("hoa", "HOA & other (per month)", 0, 2000, 10),
    ],
    compute: (v) => {
      const rent = g(v, "rent");
      const income = rent * (1 - g(v, "vacancy") / 100);
      const maint = (rent * g(v, "maintenance")) / 100;
      const mgmt = (rent * g(v, "management")) / 100;
      const opex = g(v, "taxes") + g(v, "insurance") + maint + mgmt + g(v, "hoa");
      const flow = income - opex - g(v, "mortgage");
      return {
        primary: { label: "Monthly cash flow", value: flow, fmt: "money", tone: flow >= 0 ? "positive" : "negative" },
        breakdown: [
          { label: "Mortgage", value: g(v, "mortgage") },
          { label: "Property tax", value: g(v, "taxes") },
          { label: "Insurance", value: g(v, "insurance") },
          { label: "Maintenance", value: maint },
          { label: "Management", value: mgmt },
          { label: "HOA & other", value: g(v, "hoa") },
        ].filter((b) => b.value > 0),
        breakdownTitle: "Monthly costs",
        summary: [
          { label: "Annual cash flow", value: flow * 12, fmt: "money", tone: flow >= 0 ? "positive" : "negative" },
          { label: "Net operating income (per year)", value: (income - opex) * 12, fmt: "money" },
          { label: "Rent after vacancy", value: income, fmt: "money" },
          { label: "Operating expense ratio", value: income > 0 ? (opex / income) * 100 : 0, fmt: "percent" },
        ],
      };
    },
    formula: "Cash flow = rent × (1 − vacancy) − operating expenses − mortgage",
    how: "Rent is reduced for expected vacancy, then taxes, insurance, maintenance, management and other costs are subtracted to get net operating income. The mortgage payment is subtracted last.",
    assumptions: ["Maintenance and management are a percent of full rent.", "No income tax or depreciation effects."],
    faqs: [{ q: "What is a good cash flow per unit?", a: "It depends on your market and goals. Many investors want positive cash flow after setting aside reserves for repairs and vacancy." }],
  },
  {
    slug: "rental-yield",
    name: "Rental Yield Calculator",
    short: "Gross and net yield for a rental property.",
    category: "rental",
    personas: ["landlord", "investor"],
    fields: [
      money("price", "Property price", 320000, 5000000, 5000),
      money("rent", "Monthly rent", 2400, 30000, 25),
      money("expenses", "Yearly expenses", 7200, 200000, 100),
    ],
    compute: (v) => {
      const annual = g(v, "rent") * 12;
      const price = g(v, "price");
      return {
        primary: { label: "Gross rental yield", value: price > 0 ? (annual / price) * 100 : 0, fmt: "percent" },
        summary: [
          { label: "Net rental yield", value: price > 0 ? ((annual - g(v, "expenses")) / price) * 100 : 0, fmt: "percent" },
          { label: "Annual rent", value: annual, fmt: "money" },
          { label: "Rent as share of price (1% rule)", value: price > 0 ? (g(v, "rent") / price) * 100 : 0, fmt: "percent" },
        ],
      };
    },
    formula: "Gross yield = annual rent ÷ price × 100",
    how: "Gross yield compares a full year of rent with the price. Net yield subtracts yearly expenses first.",
    assumptions: ["Full occupancy for the year.", "Financing costs are not included."],
    faqs: [{ q: "What is the 1% rule?", a: "A quick screen: monthly rent of about 1% of the price. It ignores taxes, insurance and repairs, so treat it as a first filter only." }],
  },
  {
    slug: "cap-rate",
    name: "Cap Rate Calculator",
    short: "Capitalization rate from income, vacancy and operating expenses.",
    category: "investment",
    personas: ["investor", "landlord"],
    popular: true,
    fields: [
      money("price", "Property price", 500000, 20000000, 5000),
      money("income", "Gross income (per year)", 54000, 5000000, 500),
      pct("vacancy", "Vacancy", 5, 50, 0.5),
      money("expenses", "Operating expenses (per year)", 16000, 2000000, 500),
    ],
    compute: (v) => {
      const egi = g(v, "income") * (1 - g(v, "vacancy") / 100);
      const noi = egi - g(v, "expenses");
      const cap = g(v, "price") > 0 ? (noi / g(v, "price")) * 100 : 0;
      return {
        primary: { label: "Cap rate", value: cap, fmt: "percent" },
        summary: [
          { label: "Net operating income", value: noi, fmt: "money" },
          { label: "Effective gross income", value: egi, fmt: "money" },
          { label: "Value at a 5% cap rate", value: noi / 0.05, fmt: "money" },
          { label: "Value at a 7% cap rate", value: noi / 0.07, fmt: "money" },
        ],
      };
    },
    formula: "Cap rate = net operating income ÷ price × 100",
    how: "Net operating income is yearly income after vacancy and operating expenses, before any mortgage. Dividing it by the price shows the unleveraged return.",
    assumptions: ["Mortgage payments are excluded.", "Operating expenses exclude capital improvements."],
    faqs: [{ q: "Is a higher cap rate better?", a: "A higher cap rate means more income per dollar of price, but it often comes with more risk or a weaker location." }],
  },
  {
    slug: "cash-on-cash-return",
    name: "Cash-on-Cash Return (ROI) Calculator",
    short: "Yearly cash return on the cash you actually invest.",
    category: "investment",
    personas: ["investor"],
    fields: [
      money("price", "Purchase price", 350000, 20000000, 5000),
      pct("downPct", "Down payment", 25, 100, 0.5),
      money("upfront", "Closing & rehab costs", 15000, 1000000, 500),
      pct("rate", "Interest rate", 7, 15, 0.05),
      yrs("term", "Loan term", 30),
      money("rent", "Monthly rent", 2900, 100000, 25),
      money("opex", "Monthly operating expenses", 900, 50000, 25),
    ],
    compute: (v) => {
      const down = (g(v, "price") * g(v, "downPct")) / 100;
      const invested = down + g(v, "upfront");
      const debt = monthlyPayment(g(v, "price") - down, g(v, "rate"), g(v, "term")) * 12;
      const noi = (g(v, "rent") - g(v, "opex")) * 12;
      const flow = noi - debt;
      return {
        primary: { label: "Cash-on-cash return", value: invested > 0 ? (flow / invested) * 100 : 0, fmt: "percent", tone: flow >= 0 ? "positive" : "negative" },
        summary: [
          { label: "Cash invested", value: invested, fmt: "money" },
          { label: "Annual cash flow", value: flow, fmt: "money", tone: flow >= 0 ? "positive" : "negative" },
          { label: "Annual debt service", value: debt, fmt: "money" },
          { label: "Net operating income", value: noi, fmt: "money" },
          { label: "Cap rate", value: g(v, "price") > 0 ? (noi / g(v, "price")) * 100 : 0, fmt: "percent" },
        ],
      };
    },
    formula: "Cash-on-cash = annual pre-tax cash flow ÷ total cash invested × 100",
    how: "Annual cash flow is net operating income minus a year of mortgage payments. Cash invested is the down payment plus closing and rehab costs.",
    assumptions: ["Pre-tax figures.", "Appreciation and loan paydown are not counted."],
    faqs: [{ q: "How is this different from cap rate?", a: "Cap rate ignores financing. Cash-on-cash measures the return on your own cash after the mortgage is paid." }],
  },
  {
    slug: "property-tax",
    name: "Property Tax Calculator",
    short: "Yearly and monthly property tax using your state's typical rate.",
    category: "tax-insurance",
    personas: ["buyer", "landlord", "investor"],
    popular: true,
    fields: [
      money("value", "Home value", 400000, 5000000, 5000),
      taxField,
      money("exemption", "Exemptions", 0, 500000, 1000, "Homestead or other exemptions taken off the taxable value."),
    ],
    compute: (v) => {
      const taxable = Math.max(0, g(v, "value") - g(v, "exemption"));
      const annual = (taxable * g(v, "taxRate")) / 100;
      return {
        primary: { label: "Estimated yearly property tax", value: annual, fmt: "money" },
        summary: [
          { label: "Monthly cost", value: annual / 12, fmt: "money2" },
          { label: "Taxable value", value: taxable, fmt: "money" },
          { label: "Total over 10 years", value: annual * 10, fmt: "money" },
        ],
      };
    },
    formula: "Property tax = (home value − exemptions) × tax rate",
    how: "Exemptions are subtracted from the home value to get the taxable value, which is multiplied by the yearly tax rate.",
    assumptions: ["Uses an effective statewide rate; county and city rates differ.", "Assessed value equals market value."],
    faqs: [{ q: "Why does my bill differ from the estimate?", a: "Local rates, assessment ratios and exemptions vary by county and city. Check your assessor's website for exact figures." }],
  },
  {
    slug: "buyer-closing-costs",
    name: "Closing Costs Calculator",
    short: "Itemized buyer closing costs and total cash to close.",
    category: "closing-costs",
    personas: ["buyer"],
    popular: true,
    fields: [
      money("price", "Home price", 400000, 5000000, 5000),
      pct("downPct", "Down payment", 20, 100, 0.5),
      pct("origination", "Lender fees (of loan)", 1, 4, 0.05),
      pct("title", "Title & escrow (of price)", 0.5, 3, 0.05),
      money("inspections", "Appraisal & inspection", 1000, 10000, 50),
      money("prepaids", "Prepaid tax & insurance", 3500, 50000, 100),
      money("recording", "Recording & other fees", 300, 10000, 25),
    ],
    compute: (v) => {
      const down = (g(v, "price") * g(v, "downPct")) / 100;
      const lender = ((g(v, "price") - down) * g(v, "origination")) / 100;
      const title = (g(v, "price") * g(v, "title")) / 100;
      const total = lender + title + g(v, "inspections") + g(v, "prepaids") + g(v, "recording");
      return {
        primary: { label: "Estimated closing costs", value: total, fmt: "money" },
        breakdown: [
          { label: "Lender fees", value: lender },
          { label: "Title & escrow", value: title },
          { label: "Appraisal & inspection", value: g(v, "inspections") },
          { label: "Prepaids", value: g(v, "prepaids") },
          { label: "Recording & other", value: g(v, "recording") },
        ].filter((b) => b.value > 0),
        breakdownTitle: "Closing cost breakdown",
        summary: [
          { label: "Share of home price", value: g(v, "price") > 0 ? (total / g(v, "price")) * 100 : 0, fmt: "percent" },
          { label: "Down payment", value: down, fmt: "money" },
          { label: "Total cash to close", value: total + down, fmt: "money" },
        ],
      };
    },
    formula: "Closing costs = lender fees + title & escrow + appraisal & inspection + prepaids + recording",
    how: "Lender fees are a percent of the loan, title and escrow a percent of the price, and the remaining items are flat amounts you enter.",
    assumptions: ["Fees vary by lender, state and county.", "Seller credits are not included."],
    faqs: [{ q: "How much are closing costs for buyers?", a: "Often 2% to 5% of the price. Your lender's Loan Estimate lists the exact items." }],
  },
  {
    slug: "refinance-break-even",
    name: "Refinance Break-Even Calculator",
    short: "How many months until a refinance pays for itself.",
    category: "refinance",
    personas: ["buyer", "landlord"],
    fields: [
      money("balance", "Loan balance", 300000, 5000000, 5000),
      pct("currentRate", "Current rate", 7.25, 15, 0.05),
      yrs("remaining", "Years remaining", 27),
      pct("newRate", "New rate", 6.25, 15, 0.05),
      yrs("newTerm", "New loan term", 30),
      money("costs", "Refinance closing costs", 6000, 100000, 100),
    ],
    compute: (v) => {
      const cur = amortize(g(v, "balance"), g(v, "currentRate"), g(v, "remaining"));
      const neu = amortize(g(v, "balance"), g(v, "newRate"), g(v, "newTerm"));
      const saving = cur.payment - neu.payment;
      const months = saving > 0 ? Math.ceil(g(v, "costs") / saving) : 0;
      const interestDiff = cur.totalInterest - neu.totalInterest - g(v, "costs");
      return {
        primary: { label: "Break-even point", value: months, fmt: "months" },
        summary: [
          { label: "Current payment (P&I)", value: cur.payment, fmt: "money2" },
          { label: "New payment (P&I)", value: neu.payment, fmt: "money2" },
          { label: "Monthly savings", value: saving, fmt: "money2", tone: saving > 0 ? "positive" : "negative" },
          { label: "Lifetime savings after costs", value: interestDiff, fmt: "money", tone: interestDiff >= 0 ? "positive" : "negative" },
        ],
        ...(saving <= 0 ? { note: "The new payment is not lower than your current one, so there is no break-even point." } : {}),
      };
    },
    formula: "Break-even months = closing costs ÷ monthly payment savings",
    how: "Both loans are amortized to find each monthly payment. Closing costs divided by the monthly saving gives the months needed to recover the cost.",
    assumptions: ["Closing costs are paid in cash, not rolled into the loan.", "You keep the new loan at least until break-even."],
    faqs: [{ q: "When is refinancing worth it?", a: "Generally when you expect to keep the home longer than the break-even point and the lifetime savings stay positive." }],
  },
  {
    slug: "rent-vs-buy",
    name: "Rent vs Buy Calculator",
    short: "Compare the true cost of renting and buying over time.",
    category: "rent-vs-buy",
    personas: ["buyer"],
    popular: true,
    fields: [
      money("price", "Home price", 400000, 5000000, 5000),
      pct("downPct", "Down payment", 20, 100, 0.5),
      pct("rate", "Interest rate", 6.5, 15, 0.05),
      taxField,
      pct("upkeep", "Insurance & upkeep (of value)", 1.5, 5, 0.1),
      pct("appreciation", "Home appreciation", 3, 10, 0.1),
      money("rent", "Monthly rent", 2200, 30000, 25),
      pct("rentGrowth", "Rent increase", 3, 10, 0.1),
      pct("invest", "Investment return", 5, 12, 0.1, "What your down payment could earn if you rent instead."),
      { key: "years", label: "Years you plan to stay", kind: "years", def: 7, min: 1, max: 30, step: 1 },
    ],
    compute: (v) => {
      const price = g(v, "price");
      const down = (price * g(v, "downPct")) / 100;
      const loan = price - down;
      const closing = price * 0.03;
      const pay = monthlyPayment(loan, g(v, "rate"), 30) * 12;
      const years = Math.max(1, Math.round(g(v, "years")));
      let buyOut = down + closing;
      let rentOut = 0;
      let value = price;
      let rent = g(v, "rent") * 12;
      let breakEven = 0;
      const rows: Record<string, number>[] = [];
      for (let y = 1; y <= years; y++) {
        buyOut += pay + (value * (g(v, "taxRate") + g(v, "upkeep"))) / 100;
        value *= 1 + g(v, "appreciation") / 100;
        rentOut += rent;
        rent *= 1 + g(v, "rentGrowth") / 100;
        const equity = value * 0.94 - balanceAfter(loan, g(v, "rate"), 30, y);
        const buyNet = buyOut - equity;
        const rentNet = rentOut - (down + closing) * (Math.pow(1 + g(v, "invest") / 100, y) - 1);
        if (breakEven === 0 && buyNet <= rentNet) breakEven = y;
        rows.push({ year: y, buy: buyNet, rent: rentNet });
      }
      const last = rows[rows.length - 1];
      const buyNet = last?.["buy"] ?? 0;
      const rentNet = last?.["rent"] ?? 0;
      const diff = rentNet - buyNet;
      return {
        primary: {
          label: diff >= 0 ? `Buying is cheaper after ${years} yr by` : `Renting is cheaper after ${years} yr by`,
          value: Math.abs(diff),
          fmt: "money",
        },
        summary: [
          { label: "Net cost of buying", value: buyNet, fmt: "money" },
          { label: "Net cost of renting", value: rentNet, fmt: "money" },
          ...(breakEven > 0 ? [{ label: "Buying pulls ahead in year", value: breakEven, fmt: "number" as const }] : []),
          { label: "Home value at the end", value: value, fmt: "money" },
        ],
        schedule: {
          xKey: "year",
          chartTitle: "Net cost over time",
          chart: [
            { key: "buy", label: "Buying" },
            { key: "rent", label: "Renting" },
          ],
          columns: [
            { key: "year", label: "Year", fmt: "number" },
            { key: "buy", label: "Net cost of buying", fmt: "money" },
            { key: "rent", label: "Net cost of renting", fmt: "money" },
          ],
          rows,
        },
        ...(breakEven === 0 ? { note: "Buying does not pull ahead within the years you plan to stay." } : {}),
      };
    },
    formula: "Net cost of buying = cash paid out − (home value − selling costs − loan balance)",
    how: "Buying adds up the down payment, closing costs, loan payments, taxes and upkeep, then subtracts the equity you would keep after selling. Renting adds up rent and subtracts what the down payment could have earned if invested.",
    assumptions: ["30-year fixed loan.", "Buyer closing costs of 3% and selling costs of 6%.", "Income tax effects are not included."],
    faqs: [{ q: "How long should I stay for buying to make sense?", a: "It depends on prices, rents and rates. Buying has large upfront and selling costs, so short stays usually favor renting." }],
  },
];

export function getCalculator(slug: string): Calculator | undefined {
  return CALCULATORS.find((c) => c.slug === slug);
}

export function defaultValues(calc: Calculator, stateTaxRate?: number): Values {
  const out: Values = {};
  for (const f of calc.fields) {
    out[f.key] = f.stateTax && stateTaxRate !== undefined ? stateTaxRate : f.def;
  }
  return out;
}

/** "price:400000,downPct:20" <-> values, for shareable links. */
export function encodeValues(values: Values): string {
  return Object.entries(values)
    .map(([k, val]) => `${k}:${val}`)
    .join(",");
}

export function decodeValues(calc: Calculator, encoded: string | undefined): Values {
  const out: Values = {};
  if (!encoded) return out;
  for (const part of encoded.split(",")) {
    const [key, raw] = part.split(":");
    const field = calc.fields.find((f) => f.key === key);
    const n = Number(raw);
    if (field && key && Number.isFinite(n)) out[key] = Math.min(field.max, Math.max(field.min, n));
  }
  return out;
}
