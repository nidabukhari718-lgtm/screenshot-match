import {
  Banknote, BarChart3, Building2, Calculator as CalcIcon, ClipboardCheck, FileSignature, HandCoins,
  Home, KeyRound, Landmark, LineChart, Megaphone, PenLine, PiggyBank, Receipt, RefreshCw, Ruler,
  Scale, Search, ShieldCheck, Tag, TrendingUp, UserCheck, Wallet, Percent, type LucideIcon,
} from "lucide-react";
import { CALCULATORS, type CategoryId, type Persona } from "./calculators";
import heroImg from "@/assets/hero.jpg.asset.json";
import cutawayImg from "@/assets/cutaway.jpg.asset.json";
import buyingImg from "@/assets/guide-buying.jpg.asset.json";
import rentalImg from "@/assets/guide-rental.jpg.asset.json";
import mortgageImg from "@/assets/guide-mortgage.jpg.asset.json";

export const SITE = {
  name: "CrazyEstateTools",
  domain: "crazyestatetools.com",
  tagline: "Smart Calculators for Smarter Real Estate Decisions",
  updated: "December 10, 2026",
  team: "CrazyEstateTools Editorial Team",
};

export const IMAGES = {
  hero: heroImg.url,
  cutaway: cutawayImg.url,
  buying: buyingImg.url,
  rental: rentalImg.url,
  mortgage: mortgageImg.url,
};

export interface Category {
  id: CategoryId;
  name: string;
  blurb: string;
  icon: LucideIcon;
}

export const CATEGORIES: Category[] = [
  { id: "mortgage", name: "Mortgage & Payments", blurb: "Monthly payments, amortization and payoff planning.", icon: Landmark },
  { id: "affordability", name: "Affordability", blurb: "How much home your income and debts support.", icon: Wallet },
  { id: "buying", name: "Buying", blurb: "Down payments, price checks and cash to close.", icon: KeyRound },
  { id: "selling", name: "Selling", blurb: "Net proceeds, commissions and selling costs.", icon: Tag },
  { id: "rental", name: "Rental & Landlord", blurb: "Cash flow, yield and landlord math.", icon: Building2 },
  { id: "investment", name: "Investment", blurb: "Cap rate, cash-on-cash return and ROI.", icon: TrendingUp },
  { id: "tax-insurance", name: "Property Tax & Insurance", blurb: "State-by-state tax and carrying costs.", icon: ShieldCheck },
  { id: "closing-costs", name: "Closing Costs", blurb: "Itemized fees for buyers and sellers.", icon: Receipt },
  { id: "refinance", name: "Refinance", blurb: "Break-even points and lifetime savings.", icon: RefreshCw },
  { id: "rent-vs-buy", name: "Rent vs Buy", blurb: "The true cost of each path over time.", icon: Scale },
];

export function getCategory(id: string): Category | undefined {
  return CATEGORIES.find((c) => c.id === id);
}

const TOOL_ICONS: Record<string, LucideIcon> = {
  "mortgage-payment": Home,
  "extra-payment": PiggyBank,
  "home-affordability": Wallet,
  "debt-to-income": Percent,
  "down-payment": HandCoins,
  "price-per-square-foot": Ruler,
  "seller-net-proceeds": Banknote,
  "real-estate-commission": FileSignature,
  "rental-cash-flow": LineChart,
  "rental-yield": BarChart3,
  "cap-rate": TrendingUp,
  "cash-on-cash-return": HandCoins,
  "property-tax": Landmark,
  "buyer-closing-costs": Receipt,
  "refinance-break-even": RefreshCw,
  "rent-vs-buy": Scale,
};

export function toolIcon(slug: string): LucideIcon {
  return TOOL_ICONS[slug] ?? CalcIcon;
}

export const PERSONAS: { id: Persona; label: string; line: string }[] = [
  { id: "buyer", label: "Buyer", line: "Plan your budget, payment and cash to close." },
  { id: "seller", label: "Seller", line: "Know what you will walk away with." },
  { id: "landlord", label: "Landlord", line: "Check cash flow and carrying costs." },
  { id: "investor", label: "Investor", line: "Screen deals with cap rate and ROI." },
];

export const TOOL_COUNT = CALCULATORS.length;

/* ---------- Guides ---------- */

export interface GuideSection {
  id: string;
  heading: string;
  paragraphs: string[];
  table?: { head: string[]; rows: string[][] };
  stateNote?: string;
}

export interface Guide {
  slug: string;
  title: string;
  excerpt: string;
  category: CategoryId;
  readMinutes: number;
  image: string;
  calculator: string;
  takeaways: string[];
  sections: GuideSection[];
  sponsored?: boolean;
  contributor?: string;
}

// Long-form content: once guides grow past a few dozen, move them to the database
// (see AGENTS.md) instead of adding to this file.
export const GUIDES: Guide[] = [
  {
    slug: "how-much-house-can-i-afford",
    title: "How Much House Can I Afford? A Step-by-Step Guide",
    excerpt: "Turn your income, debts and savings into a realistic home price range.",
    category: "affordability",
    readMinutes: 6,
    image: IMAGES.buying,
    calculator: "home-affordability",
    takeaways: [
      "Lenders focus on your debt-to-income ratio, not just your salary.",
      "Taxes and insurance can change your budget as much as the interest rate.",
      "A larger down payment raises the price you can afford and may remove PMI.",
    ],
    sections: [
      { id: "start-with-dti", heading: "Start with your debt-to-income ratio", paragraphs: ["Your debt-to-income ratio (DTI) compares your monthly debt payments with your gross monthly income. It is the first number most lenders look at when deciding how large a loan to approve.", "Add up car loans, student loans, credit card minimums and the housing payment you expect, then divide by your pre-tax monthly income."], table: { head: ["DTI", "What it usually means"], rows: [["Under 36%", "Comfortable for most conventional loans"], ["36% to 43%", "Often approved with solid credit"], ["Over 43%", "Harder to qualify; fewer loan options"]] } },
      { id: "full-payment", heading: "Budget for the full payment, not just the loan", paragraphs: ["Principal and interest are only part of the monthly cost. Property taxes, homeowners insurance, HOA dues and mortgage insurance all sit on top.", "Two homes at the same price can have very different monthly costs depending on the tax rate where they are located."], stateNote: "Property tax rates vary widely between states and even between neighboring counties. Choose your state in the header so the calculators load a typical rate." },
      { id: "down-payment", heading: "Decide on a down payment", paragraphs: ["A bigger down payment lowers your loan, your monthly payment and the interest you pay over time. At 20% down, conventional loans usually drop private mortgage insurance.", "Keep some savings aside. Closing costs, moving and first-year repairs arrive at the same time as the down payment."] },
      { id: "stress-test", heading: "Stress-test your number", paragraphs: ["Before you shop at the top of your range, try the payment with a slightly higher rate or a higher tax bill. If the budget still works, you have a cushion.", "Affordability is personal. The right number leaves room for savings and the life you want outside the house."] },
    ],
  },
  {
    slug: "mortgage-payment-breakdown-piti",
    title: "PITI Explained: What Is Really in Your Mortgage Payment",
    excerpt: "Principal, interest, taxes and insurance, and how each one moves over time.",
    category: "mortgage",
    readMinutes: 5,
    image: IMAGES.mortgage,
    calculator: "mortgage-payment",
    takeaways: [
      "PITI stands for principal, interest, taxes and insurance.",
      "Early payments are mostly interest; later ones are mostly principal.",
      "Taxes and insurance can rise even when your rate is fixed.",
    ],
    sections: [
      { id: "four-parts", heading: "The four parts of PITI", paragraphs: ["Principal pays down what you borrowed. Interest is the lender's charge for the loan. Taxes are your local property taxes, and insurance covers the home against damage.", "Many lenders collect taxes and insurance monthly in an escrow account and pay the bills for you."], table: { head: ["Part", "Goes to", "Changes over time?"], rows: [["Principal", "Your loan balance", "Grows each month"], ["Interest", "Your lender", "Shrinks each month"], ["Taxes", "Local government", "Can rise with assessments"], ["Insurance", "Your insurer", "Can rise at renewal"]] } },
      { id: "amortization", heading: "How amortization shifts the mix", paragraphs: ["With a fixed-rate loan the principal-and-interest payment never changes, but the split inside it does. Interest is charged on the remaining balance, so as the balance falls, more of each payment goes to principal.", "An amortization schedule shows this year by year and is the easiest way to see how fast equity builds."] },
      { id: "extras", heading: "Extras that may be added", paragraphs: ["Put down less than 20% on a conventional loan and you will usually pay private mortgage insurance until you reach enough equity. Condos and planned communities add HOA dues.", "Neither is part of PITI in the strict sense, but both belong in your monthly budget."], stateNote: "Homeowners insurance costs depend heavily on your state and local weather risk. Get a real quote early, especially in coastal and wildfire-prone areas." },
      { id: "lower-it", heading: "Ways to lower the payment", paragraphs: ["A larger down payment, a lower rate, a longer term or a less expensive home all reduce the payment. Each choice has a trade-off: a longer term, for example, costs more interest overall.", "Extra principal payments do not lower the monthly amount, but they shorten the loan and cut total interest."] },
    ],
  },
  {
    slug: "closing-costs-explained",
    title: "Closing Costs Explained for First-Time Buyers",
    excerpt: "What the fees are, who charges them and how to estimate your cash to close.",
    category: "closing-costs",
    readMinutes: 5,
    image: IMAGES.buying,
    calculator: "buyer-closing-costs",
    takeaways: [
      "Buyer closing costs often run 2% to 5% of the purchase price.",
      "Your Loan Estimate lists every fee within days of applying.",
      "Some fees are negotiable and sellers can sometimes contribute.",
    ],
    sections: [
      { id: "what-they-are", heading: "What closing costs are", paragraphs: ["Closing costs are the fees paid to complete a home purchase and its loan. They are separate from your down payment and are due on closing day.", "They cover the lender's work, title and escrow services, government recording and items paid in advance."] },
      { id: "main-categories", heading: "The main categories", paragraphs: ["Most fees fall into a few groups. Knowing the groups makes a Loan Estimate much easier to read."], table: { head: ["Category", "Examples"], rows: [["Lender fees", "Origination, underwriting, points"], ["Third-party services", "Appraisal, inspection, credit report"], ["Title & escrow", "Title search, title insurance, settlement"], ["Prepaids", "Property tax, insurance, daily interest"], ["Government fees", "Recording, transfer taxes"]] } },
      { id: "by-state", heading: "Why costs differ by location", paragraphs: ["Transfer taxes, title insurance pricing and attorney requirements are set at the state or county level. The same loan can cost noticeably more to close in one state than another."], stateNote: "Some states require an attorney at closing and some charge transfer taxes to the buyer. Ask your lender or agent what is customary where you are buying." },
      { id: "reduce", heading: "How to reduce them", paragraphs: ["Compare Loan Estimates from more than one lender, ask which fees can be waived and shop for the services you are allowed to choose yourself.", "In a slower market, sellers may agree to a credit toward your costs as part of the offer."] },
    ],
  },
  {
    slug: "cap-rate-vs-cash-on-cash-return",
    title: "Cap Rate vs Cash-on-Cash Return: Which Should Investors Use?",
    excerpt: "Two core rental metrics, what each one tells you and when they disagree.",
    category: "investment",
    readMinutes: 6,
    image: IMAGES.rental,
    calculator: "cap-rate",
    takeaways: [
      "Cap rate measures the property; cash-on-cash measures your deal.",
      "Cap rate ignores financing, so it is best for comparing properties.",
      "Leverage can raise or lower cash-on-cash return depending on the loan.",
    ],
    sections: [
      { id: "cap-rate", heading: "What cap rate measures", paragraphs: ["Cap rate is net operating income divided by the purchase price. Because it leaves out the mortgage, it shows how the property performs on its own.", "That makes it useful for comparing two buildings, or one building against the going rate in its neighborhood."] },
      { id: "coc", heading: "What cash-on-cash return measures", paragraphs: ["Cash-on-cash return divides the yearly cash flow after the mortgage by the cash you put in: down payment, closing costs and any rehab.", "It answers a more personal question: what is my money earning each year in this deal?"], table: { head: ["", "Cap rate", "Cash-on-cash"], rows: [["Includes mortgage?", "No", "Yes"], ["Based on", "Purchase price", "Cash invested"], ["Best for", "Comparing properties", "Comparing financing options"]] } },
      { id: "disagree", heading: "When the two disagree", paragraphs: ["If the loan's interest rate is below the cap rate, borrowing lifts your cash-on-cash return above the cap rate. If the rate is higher, leverage drags it down.", "A deal can show a healthy cap rate and still produce thin cash flow once the mortgage is paid."] },
      { id: "use-both", heading: "Use both, plus a cash flow check", paragraphs: ["Start with cap rate to screen properties, then run cash-on-cash return with your real loan terms. Finish with a monthly cash flow estimate that includes vacancy and repairs.", "No single ratio captures appreciation, loan paydown or risk, so treat each as one view of the deal."], stateNote: "Property taxes and insurance are large operating expenses and differ by state, which is one reason typical cap rates vary from market to market." },
    ],
  },
  {
    slug: "rent-vs-buy-how-to-decide",
    title: "Rent vs Buy: How to Decide with Real Numbers",
    excerpt: "Look past the monthly payment and compare the full cost of each choice.",
    category: "rent-vs-buy",
    readMinutes: 5,
    image: IMAGES.rental,
    calculator: "rent-vs-buy",
    takeaways: [
      "How long you plan to stay is usually the deciding factor.",
      "Buying has large upfront and selling costs that renting avoids.",
      "Count what your down payment could earn if you kept renting.",
    ],
    sections: [
      { id: "beyond-payment", heading: "Compare more than rent and the mortgage", paragraphs: ["A mortgage payment that matches your rent does not mean the costs are equal. Owners also pay taxes, insurance, maintenance and closing costs, and they build equity renters do not.", "Renters keep their down payment free to invest and avoid the cost of selling later."] },
      { id: "time", heading: "Why time matters most", paragraphs: ["Buying and selling a home together can cost close to a tenth of its price. Over a short stay there is not enough time for equity and appreciation to cover that.", "The longer you stay, the more those one-time costs are spread out and the more buying tends to win."], table: { head: ["Planned stay", "What often happens"], rows: [["1 to 3 years", "Renting usually costs less"], ["4 to 7 years", "Close call; depends on the market"], ["8+ years", "Buying usually pulls ahead"]] } },
      { id: "assumptions", heading: "Check your assumptions", paragraphs: ["Small changes in appreciation, rent increases or investment returns move the answer a lot. Run a cautious case and an optimistic one rather than trusting a single forecast."], stateNote: "High property tax states raise the yearly cost of owning. Load your state's rate before you compare." },
      { id: "non-financial", heading: "The non-financial side", paragraphs: ["Stability, freedom to renovate and school districts matter to owners. Flexibility and fewer responsibilities matter to renters.", "The numbers set the boundaries; your plans decide within them."] },
    ],
  },
  {
    slug: "property-taxes-by-state",
    title: "Property Taxes by State: What Homeowners Should Expect",
    excerpt: "How effective property tax rates differ across the US and what that means for your payment.",
    category: "tax-insurance",
    readMinutes: 4,
    image: IMAGES.mortgage,
    calculator: "property-tax",
    takeaways: [
      "Effective rates range from well under 0.5% to over 2% of home value.",
      "A low rate on an expensive home can still mean a large bill.",
      "Exemptions can lower your taxable value if you qualify.",
    ],
    sections: [
      { id: "effective-rate", heading: "What an effective tax rate is", paragraphs: ["The effective rate is the yearly tax bill divided by the home's market value. It lets you compare places that use different assessment methods.", "Your actual bill depends on your county, city and school district, so treat statewide figures as a starting point."] },
      { id: "range", heading: "The range across states", paragraphs: ["The figures below are approximate statewide effective rates used as defaults in our calculators."], table: { head: ["State", "Approx. effective rate", "Tax on a $400,000 home"], rows: [["New Jersey", "2.23%", "$8,920"], ["Illinois", "2.08%", "$8,320"], ["Texas", "1.58%", "$6,320"], ["Florida", "0.82%", "$3,280"], ["California", "0.71%", "$2,840"], ["Hawaii", "0.27%", "$1,080"]] } },
      { id: "exemptions", heading: "Exemptions and assessment limits", paragraphs: ["Many states offer homestead exemptions for a primary residence, and some limit how fast an assessment can rise each year. Seniors, veterans and people with disabilities may qualify for more."], stateNote: "Rules and deadlines for exemptions are set locally. Check your county assessor's website after you buy." },
      { id: "in-payment", heading: "How taxes show up in your payment", paragraphs: ["If your lender uses an escrow account, one-twelfth of the yearly tax is added to each mortgage payment. When the tax bill changes, the lender adjusts your payment at the next escrow review."] },
    ],
  },
];

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((x) => x.slug === slug);
}

/* ---------- Services ---------- */

export interface Service {
  slug: string;
  name: string;
  short: string;
  icon: LucideIcon;
  intro: string;
  included: string[];
  steps: { title: string; text: string }[];
  formLabel: string;
  messageHint: string;
  faqs: { q: string; a: string }[];
  partner?: boolean;
}

export const SERVICES: Service[] = [
  {
    slug: "find-an-agent",
    name: "Find a Real Estate Agent",
    short: "Get introduced to a local agent for buying or selling.",
    icon: UserCheck,
    intro: "Tell us where you are buying or selling and what matters to you, and we will pass your request to a local real estate agent.",
    included: ["Introduction to a local agent", "Works for buyers and sellers", "Your calculator results can be attached to the request"],
    steps: [
      { title: "Share your plans", text: "Tell us your state, timeline and price range." },
      { title: "We review your request", text: "We look at your details and find a suitable match." },
      { title: "Get connected", text: "You hear back by email with next steps." },
    ],
    formLabel: "Request an agent match",
    messageHint: "City or ZIP, buying or selling, price range and timeline",
    faqs: [
      { q: "Do I have to sign anything?", a: "No. Sending a request does not commit you to working with any agent." },
      { q: "Does CrazyEstateTools earn money from this?", a: "We may receive a referral fee from partners. See our affiliate disclosure for details." },
    ],
  },
  {
    slug: "lender-matching",
    name: "Lender Matching",
    short: "Compare mortgage options with a lender for your state.",
    icon: Landmark,
    intro: "Share your loan goal and we will pass your request to a mortgage lender that serves your state.",
    included: ["Purchase and refinance requests", "Fixed and adjustable rate options", "Bring your numbers from our mortgage calculators"],
    steps: [
      { title: "Describe your loan", text: "Purchase or refinance, price, down payment and state." },
      { title: "We review your request", text: "We look for a lender that fits your situation." },
      { title: "Compare offers", text: "Review the Loan Estimate you receive before deciding." },
    ],
    formLabel: "Request a lender match",
    messageHint: "Purchase or refinance, home price, down payment, credit range",
    faqs: [
      { q: "Is this a loan application?", a: "No. It is a request to be contacted. Any application happens directly with the lender." },
      { q: "Will this affect my credit score?", a: "Sending this form does not involve a credit check." },
    ],
  },
  {
    slug: "home-inspector-matching",
    name: "Home Inspector Matching",
    short: "Find an inspector before you remove contingencies.",
    icon: ClipboardCheck,
    intro: "Under contract or about to be? Send us the property location and we will pass your request to a home inspector.",
    included: ["General home inspections", "Requests for specialty inspections", "Works for buyers and pre-listing sellers"],
    steps: [
      { title: "Send the property details", text: "Location, home type and your deadline." },
      { title: "We review your request", text: "We look for an inspector who covers the area." },
      { title: "Schedule directly", text: "You arrange the appointment with the inspector." },
    ],
    formLabel: "Request an inspector",
    messageHint: "Property city or ZIP, home type and inspection deadline",
    faqs: [{ q: "What does an inspection cover?", a: "A general inspection reviews the visible structure and major systems. Ask the inspector for their exact scope." }],
  },
  {
    slug: "property-analysis",
    name: "Property Analysis Request",
    short: "A written cash flow and return review for a specific property.",
    icon: Search,
    intro: "Send us a listing and your financing plan. We will prepare a written analysis using the same methods as our calculators.",
    included: ["Cash flow, cap rate and cash-on-cash return", "Assumptions listed line by line", "Suggested scenarios to test"],
    steps: [
      { title: "Send the listing", text: "Address or link, price and expected rent." },
      { title: "We prepare a quote", text: "We confirm scope and price before starting." },
      { title: "Receive your analysis", text: "A clear written summary you can share." },
    ],
    formLabel: "Request a quote",
    messageHint: "Listing link or address, expected rent and financing plan",
    faqs: [{ q: "Is this an appraisal or investment advice?", a: "No. It is an educational analysis based on the numbers you provide, not an appraisal or financial advice." }],
  },
  {
    slug: "advertise",
    name: "Advertise With Us",
    short: "Reach US buyers, sellers, landlords and investors.",
    icon: Megaphone,
    intro: "Place your brand next to the calculators and guides people use when they are making real estate decisions.",
    included: ["Clearly labeled ad placements", "Sponsored tool and guide placements", "Affiliate partnerships for lenders, insurers and agents"],
    steps: [
      { title: "Tell us your goal", text: "Audience, budget range and timing." },
      { title: "We send options", text: "Available placements with a quote." },
      { title: "Go live", text: "Your placement runs with a clear label." },
    ],
    formLabel: "Request advertising details",
    messageHint: "Company, product, target audience and timing",
    faqs: [{ q: "Are ads labeled?", a: "Yes. Every paid placement is marked Advertisement or Sponsored." }],
    partner: true,
  },
  {
    slug: "write-for-us",
    name: "Write for Us",
    short: "Pitch a guest post on US real estate and home finance.",
    icon: PenLine,
    intro: "We publish guest articles from real estate, mortgage and property investment writers. Send a short pitch and we will reply with our guidelines.",
    included: ["Author box with your name and bio", "Clear Sponsored label on paid posts", "Each article linked to a related calculator"],
    steps: [
      { title: "Send your pitch", text: "Topic, outline and a link to past work." },
      { title: "Editorial review", text: "We check fit, accuracy and originality." },
      { title: "Publish", text: "Your article goes live with your author box." },
    ],
    formLabel: "Send your pitch",
    messageHint: "Proposed title, short outline and links to writing samples",
    faqs: [
      { q: "What topics do you accept?", a: "Home buying and selling, mortgages, rentals, investing, property taxes and insurance for a US audience." },
      { q: "Do you accept AI-written or copied content?", a: "Submissions must be original and accurate. We review every article before it is published." },
    ],
    partner: true,
  },
];

export function getService(slug: string): Service | undefined {
  return SERVICES.find((s) => s.slug === slug);
}

/* ---------- Sample rates (illustrative only, replace with a real data source) ---------- */

export const RATES_AS_OF = "December 10, 2026";
export const RATES: { product: string; rate: number; apr: number; change: number }[] = [
  { product: "30-year fixed", rate: 6.42, apr: 6.51, change: -0.04 },
  { product: "15-year fixed", rate: 5.71, apr: 5.84, change: -0.02 },
  { product: "5/1 ARM", rate: 6.05, apr: 6.78, change: 0.03 },
  { product: "30-year FHA", rate: 6.1, apr: 6.92, change: -0.01 },
  { product: "30-year VA", rate: 5.98, apr: 6.18, change: 0 },
  { product: "30-year jumbo", rate: 6.63, apr: 6.7, change: 0.02 },
];

export const HOME_FAQS = [
  { q: "Are the calculators free?", a: "Yes. Every calculator is free to use and none of them need an account." },
  { q: "How accurate are the results?", a: "The math follows standard formulas shown on each tool page. Results are estimates based on the numbers you enter and are not financial or legal advice." },
  { q: "Why do you ask for my state?", a: "Property taxes vary widely by state. Choosing a state loads a typical rate, which you can always change." },
  { q: "How does CrazyEstateTools make money?", a: "Through clearly labeled advertising, affiliate partnerships and sponsored guest posts. These never change how a calculator works." },
  { q: "Can I share or print my results?", a: "Yes. Every calculator has share, print, save and email options, and shared links reopen with your numbers filled in." },
];

export const LEGAL_PAGES: Record<string, { title: string; body: string[] }> = {
  disclaimer: {
    title: "Disclaimer",
    body: [
      "CrazyEstateTools provides calculators and educational content for general information only. Nothing on this site is financial, legal, tax or investment advice.",
      "Calculator results are estimates based on the figures you enter and on simplified assumptions listed on each tool page. Actual loan terms, taxes, fees and returns will differ.",
      "Before making a decision, speak with a licensed professional such as a loan officer, real estate attorney, tax advisor or real estate agent.",
    ],
  },
  "affiliate-disclosure": {
    title: "Affiliate Disclosure",
    body: [
      "Some links and partner cards on this site are affiliate links. If you click one and take an action, we may earn a commission at no extra cost to you.",
      "Paid placements are labeled Advertisement or Sponsored. Compensation does not change calculator formulas or results.",
    ],
  },
  methodology: {
    title: "Methodology",
    body: [
      "Every calculator shows its formula, assumptions and a worked example on its own page so you can check the math yourself.",
      "Mortgage calculations use standard fixed-rate amortization with monthly compounding. State property tax defaults are approximate effective rates and can be overridden in any tool.",
      "Each page shows the date it was last reviewed.",
    ],
  },
  privacy: {
    title: "Privacy Policy",
    body: [
      "This page is a starting template and should be reviewed before launch.",
      "Calculator inputs are processed in your browser. Shared links contain the numbers you entered so the page can reopen with them.",
      "When you submit a form, we store the details you provide, such as your name, email and message, so we can respond to your request. Newsletter signups store your email address.",
      "We measure visits to understand how the site is used. Where consent is required, optional measurement only runs after you agree, and you can change your choice at any time from Cookie settings in the footer.",
    ],
  },
  terms: {
    title: "Terms of Use",
    body: [
      "This page is a starting template and should be reviewed before launch.",
      "By using CrazyEstateTools you agree to use the calculators and content for lawful, personal or business information purposes and not to rely on them as professional advice.",
      "Content is provided as is, without warranties of accuracy or fitness for a particular purpose.",
    ],
  },
  about: {
    title: "About CrazyEstateTools",
    body: [
      "CrazyEstateTools is a tool-first real estate hub for US home buyers, sellers, landlords and investors.",
      "Calculators are the main product. Guides explain the concepts behind them, and services connect you with professionals when you are ready.",
      "The site is supported by clearly labeled advertising, affiliate partnerships and sponsored guest posts.",
    ],
  },
};
