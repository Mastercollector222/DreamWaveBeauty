import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function ContactPage() {
  return (
    <div className="bg-[linear-gradient(180deg,var(--dream-mist)_0%,#fff6fb_45%,#ffffff_100%)]">
      <SiteHeader ctaHref="/shop" ctaLabel="Shop All" />
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 pb-16 sm:px-8 lg:px-12">
        <section className="rounded-[2rem] border border-white/70 bg-white/70 p-7 shadow-[0_18px_44px_rgba(103,90,130,0.16)] sm:p-10">
          <p className="text-xs font-semibold tracking-[0.16em] text-[var(--dream-muted)] uppercase">
            Contact
          </p>
          <h1 className="mt-2 font-display text-4xl text-[var(--dream-ink)] sm:text-5xl">
            We would love to hear from you
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--dream-muted)] sm:text-base">
            Questions about sizing, custom orders, shipping, or product care?
            Send us a message and we will get back to you as soon as possible.
          </p>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          <form className="rounded-[2rem] border border-white/70 bg-white/75 p-6 shadow-[0_12px_28px_rgba(96,80,120,0.12)] sm:p-8">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-2 text-sm text-[var(--dream-ink)]">
                First name
                <input
                  type="text"
                  className="rounded-xl border border-[var(--dream-lilac)]/50 bg-white px-4 py-2.5 outline-none ring-[var(--dream-lilac)]/50 focus:ring-2"
                />
              </label>
              <label className="flex flex-col gap-2 text-sm text-[var(--dream-ink)]">
                Last name
                <input
                  type="text"
                  className="rounded-xl border border-[var(--dream-lilac)]/50 bg-white px-4 py-2.5 outline-none ring-[var(--dream-lilac)]/50 focus:ring-2"
                />
              </label>
            </div>
            <label className="mt-4 flex flex-col gap-2 text-sm text-[var(--dream-ink)]">
              Email
              <input
                type="email"
                className="rounded-xl border border-[var(--dream-lilac)]/50 bg-white px-4 py-2.5 outline-none ring-[var(--dream-lilac)]/50 focus:ring-2"
              />
            </label>
            <label className="mt-4 flex flex-col gap-2 text-sm text-[var(--dream-ink)]">
              Message
              <textarea
                rows={5}
                className="rounded-xl border border-[var(--dream-lilac)]/50 bg-white px-4 py-2.5 outline-none ring-[var(--dream-lilac)]/50 focus:ring-2"
              />
            </label>
            <button className="mt-5 rounded-full bg-[var(--dream-ink)] px-6 py-3 text-sm font-medium text-white">
              Send Message
            </button>
          </form>

          <aside className="rounded-[2rem] border border-[var(--dream-lilac)]/40 bg-[linear-gradient(140deg,#fff8fc_0%,#f1f9f9_100%)] p-6 sm:p-8">
            <h2 className="font-display text-3xl text-[var(--dream-ink)]">Support</h2>
            <p className="mt-3 text-sm leading-7 text-[var(--dream-muted)]">
              Email us at <span className="font-semibold">hello@dreamwavebeauty.com</span> for order support and general inquiries.
            </p>
            <p className="mt-4 text-sm leading-7 text-[var(--dream-muted)]">
              Business hours: Monday to Friday, 9:00 AM - 5:00 PM CST.
            </p>
            <Link
              href="/shop"
              className="mt-5 inline-block rounded-full border border-[var(--dream-lilac)] px-5 py-2 text-xs font-semibold tracking-[0.12em] text-[var(--dream-ink)] uppercase"
            >
              Continue Shopping
            </Link>
          </aside>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
