import { Link } from "@tanstack/react-router";
import { CALCULATORS } from "@/lib/calculators";
import { CATEGORIES, GUIDES, SERVICES } from "@/lib/site-data";
import { TOP_STATES, findState } from "@/lib/us-states";
import { NewsletterForm } from "./forms";
import { Logo } from "./Header";

const link = "inline-flex min-h-9 items-center text-sm text-on-navy-muted underline-offset-4 hover:text-on-navy hover:underline";

export function Footer() {
  return (
    <footer className="zone-dark no-print border-t-2 border-aqua/70">
      <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-center">
          <div>
            <Logo />
            <p className="mt-3 max-w-md text-sm text-on-navy-muted">
              Free real estate calculators, guides and services for US home buyers, sellers, landlords and investors.
            </p>
          </div>
          <div className="card-dark rounded-3xl p-5">
            <p className="font-display font-semibold">Get new tools and guides by email</p>
            <div className="mt-3">
              <NewsletterForm source="footer" dark />
            </div>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-8 md:grid-cols-5">
          <nav aria-label="Tools">
            <p className="mb-2 font-display font-semibold">Tools</p>
            <ul>
              {CATEGORIES.slice(0, 7).map((c) => (
                <li key={c.id}>
                  <Link to="/tools/$category" params={{ category: c.id }} className={link}>
                    {c.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/tools" className={link}>
                  All {CALCULATORS.length} tools
                </Link>
              </li>
            </ul>
          </nav>
          <nav aria-label="Guides">
            <p className="mb-2 font-display font-semibold">Guides</p>
            <ul>
              {GUIDES.slice(0, 5).map((x) => (
                <li key={x.slug}>
                  <Link to="/guides/$slug" params={{ slug: x.slug }} className={link}>
                    {x.title.split(":")[0]}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/guides" className={link}>
                  All guides
                </Link>
              </li>
            </ul>
          </nav>
          <nav aria-label="Services">
            <p className="mb-2 font-display font-semibold">Services</p>
            <ul>
              {SERVICES.filter((s) => !s.partner).map((s) => (
                <li key={s.slug}>
                  <Link to="/services/$slug" params={{ slug: s.slug }} className={link}>
                    {s.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Company">
            <p className="mb-2 font-display font-semibold">Company</p>
            <ul>
              <li><Link to="/about" className={link}>About</Link></li>
              <li><Link to="/rates" className={link}>Mortgage rates</Link></li>
              <li><Link to="/services/$slug" params={{ slug: "write-for-us" }} className={link}>Write for us</Link></li>
              <li><Link to="/services/$slug" params={{ slug: "advertise" }} className={link}>Advertise</Link></li>
              <li><Link to="/legal/$slug" params={{ slug: "methodology" }} className={link}>Methodology</Link></li>
            </ul>
          </nav>
          <nav aria-label="Legal">
            <p className="mb-2 font-display font-semibold">Legal</p>
            <ul>
              <li><Link to="/legal/$slug" params={{ slug: "privacy" }} className={link}>Privacy policy</Link></li>
              <li><Link to="/legal/$slug" params={{ slug: "terms" }} className={link}>Terms of use</Link></li>
              <li><Link to="/legal/$slug" params={{ slug: "disclaimer" }} className={link}>Disclaimer</Link></li>
              <li><Link to="/legal/$slug" params={{ slug: "affiliate-disclosure" }} className={link}>Affiliate disclosure</Link></li>
              <li>
                <button type="button" className={link} onClick={() => window.dispatchEvent(new Event("open-cookie-settings"))}>
                  Cookie settings
                </button>
              </li>
            </ul>
          </nav>
        </div>

        <nav aria-label="Property tax by state" className="mt-10 border-t border-on-navy/10 pt-6">
          <p className="mb-2 text-sm font-semibold">Property tax by state</p>
          <ul className="flex flex-wrap gap-x-5">
            {TOP_STATES.map((code) => (
              <li key={code}>
                <Link to="/calculators/$slug" params={{ slug: "property-tax" }} search={{ state: code }} className={link}>
                  {findState(code)?.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-8 space-y-3 border-t border-on-navy/10 pt-6 text-xs text-on-navy-muted">
          <p>
            <strong className="text-on-navy">Disclaimer:</strong> CrazyEstateTools provides calculators and educational content for general information only. Nothing on this site is financial, legal or tax advice. Results are estimates.
          </p>
          <p>
            <strong className="text-on-navy">Affiliate disclosure:</strong> We may earn a commission when you use partner links. Paid placements are labeled Advertisement or Sponsored.
          </p>
          <p>© 2026 CrazyEstateTools. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
