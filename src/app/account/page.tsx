import { AccountAuthContent } from "@/components/account-auth-content";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function AccountPage() {
  return (
    <div className="bg-[linear-gradient(180deg,var(--dream-mist)_0%,#fff6fb_45%,#ffffff_100%)]">
      <SiteHeader ctaHref="/shop" ctaLabel="Shop" />
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 pb-16 sm:px-8 lg:px-12">
        <section className="rounded-[2rem] border border-white/70 bg-white/70 p-7 shadow-[0_18px_44px_rgba(103,90,130,0.16)] sm:p-10">
          <p className="text-xs font-semibold tracking-[0.16em] text-[var(--dream-muted)] uppercase">
            Account
          </p>
          <h1 className="mt-2 font-display text-4xl text-[var(--dream-ink)] sm:text-5xl">
            DreamWave account access
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--dream-muted)] sm:text-base">
            Create an account or sign in to save your details and return to your
            DreamWave favorites faster.
          </p>
        </section>

        <AccountAuthContent />
      </main>
      <SiteFooter />
    </div>
  );
}
